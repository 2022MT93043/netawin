import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import sharp from 'sharp';
import crypto from 'crypto';
import { GoogleGenerativeAI, SchemaType } from '@google/generative-ai';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { prisma } from '../../config/database';
import { supabaseAdmin } from '../../config/supabase';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { AiModel, AiGenerationType, CalendarEventType } from '@prisma/client';
import { BillingHelper } from '../billing/billing.helper';
import { AI_TEXT_LIMITS } from '../../middleware/ai-credit-check';
import { ValidationError, ForbiddenError } from '../../utils/errors';

// Define AiGuardrailDecision locally since Prisma enum export may vary
type AiGuardrailDecision = 'SAFE' | 'FLAGGED' | 'BLOCKED';
const AiGuardrailDecision = {
  SAFE: 'SAFE',
  FLAGGED: 'FLAGGED',
  BLOCKED: 'BLOCKED',
} as const;

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY || '');

// Lazily-constructed clients — only created if API keys are present
function getGroqClient() {
  if (!env.GROQ_API_KEY) throw new ValidationError('Groq API key not configured');
  return new OpenAI({ apiKey: env.GROQ_API_KEY, baseURL: 'https://api.groq.com/openai/v1' });
}

function getOpenAiClient() {
  if (!env.OPENAI_API_KEY) throw new ValidationError('OpenAI API key not configured');
  return new OpenAI({ apiKey: env.OPENAI_API_KEY });
}

function getAnthropicClient() {
  if (!env.ANTHROPIC_API_KEY) throw new ValidationError('Anthropic API key not configured');
  return new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
}

async function assertAiCreditsAvailable(candidateId: string, required: number) {
  const sub = await prisma.subscription.findUnique({ where: { candidateId } });
  if (!sub || (sub.status !== 'ACTIVE' && sub.status !== 'TRIALING')) {
    throw new ValidationError('An active subscription is required to use AI features');
  }

  const { _sum } = await prisma.aiCreditLog.aggregate({
    where: {
      candidateId,
      success: true,
      createdAt: { gte: sub.currentPeriodStart, lte: sub.currentPeriodEnd },
    },
    _sum: { creditsUsed: true },
  });

  const used = _sum.creditsUsed ?? 0;
  const limit = AI_TEXT_LIMITS[sub.planTier] ?? 0;
  if (used + required <= limit) return;

  const { _sum: addonSum } = await prisma.addOn.aggregate({
    where: {
      candidateId,
      type: 'AI_TEXT_PACK',
      remaining: { gt: 0 },
      expiresAt: { gt: new Date() },
    },
    _sum: { remaining: true },
  });

  if (used + required > limit + (addonSum.remaining ?? 0)) {
    throw new ValidationError(
      'AI credits exhausted. Please upgrade your plan or purchase an AI credit pack.',
    );
  }
}

async function getCandidatePlanTier(candidateId: string): Promise<string> {
  const sub = await prisma.subscription.findUnique({
    where: { candidateId },
    select: { planTier: true },
  });
  return sub?.planTier ?? 'PLAN_1';
}

async function logAiUsage(params: {
  candidateId: string;
  userId: string;
  model: AiModel;
  generationType: AiGenerationType;
  prompt: string;
  language: string;
  creditsUsed: number;
  latencyMs: number;
  success: boolean;
  errorCode?: string;
}) {
  await prisma.aiCreditLog.create({
    data: {
      candidateId: params.candidateId,
      userId: params.userId,
      model: params.model,
      generationType: params.generationType,
      prompt: params.prompt,
      language: params.language,
      creditsUsed: params.creditsUsed,
      latencyMs: params.latencyMs,
      success: params.success,
      ...(params.errorCode && { errorCode: params.errorCode }),
    },
  });

  if (params.success && params.creditsUsed > 0) {
    await BillingHelper.consumeAiCredits(params.candidateId, params.creditsUsed);
  }
}

function hashContent(content: string): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

// Log guardrails to database (async, fire-and-forget)
async function logGuardrail(params: {
  candidateId: string;
  userId: string;
  model: AiModel;
  generationType: AiGenerationType;
  promptHash: string;
  outputHash?: string;
  decision: AiGuardrailDecision;
  reason?: string;
  metadata?: any;
}) {
  try {
    await prisma.aiGuardrailLog.create({
      data: {
        candidateId: params.candidateId,
        userId: params.userId,
        model: params.model,
        generationType: params.generationType,
        promptHash: params.promptHash,
        outputHash: params.outputHash,
        decision: params.decision,
        reason: params.reason,
        metadata: params.metadata,
      },
    });

    logger.info({
      candidateId: params.candidateId,
      model: params.model,
      generationType: params.generationType,
      decision: params.decision,
      reason: params.reason,
    }, 'Guardrail logged');
  } catch (err) {
    logger.warn({ err, params }, 'Failed to log guardrail');
  }
}

/**
 * Guardrail 1: MCC Silent-Period Check
 * Blocks content generation if the candidate's constituency is in a silent period.
 */
async function checkMccSilentPeriod(candidateId: string) {
  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    select: { constituency: true },
  });

  if (!candidate?.constituency) return;

  const now = new Date();
  const activeSilentPeriod = await prisma.calendarEvent.findFirst({
    where: {
      candidateId,
      type: CalendarEventType.SILENT_PERIOD,
      date: { lte: now },
      endDate: { gte: now },
    },
  });

  if (activeSilentPeriod) {
    throw new ForbiddenError('Content generation blocked during MCC silent period', 'SILENT_PERIOD_BLOCKED');
  }
}

/**
 * Guardrail 2: Fact-Grounding Check
 * Extracts numbers, dates, percentages and checks against candidate's knowledge base.
 */
async function performFactGrounding(candidateId: string, text: string): Promise<{ text: string; warnings: string[] }> {
  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    select: { manifesto: true, knowledgeBase: true },
  });

  const knowledgeBase: Record<string, string[]> = {};
  if (candidate?.knowledgeBase && typeof candidate.knowledgeBase === 'object') {
    Object.entries(candidate.knowledgeBase).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        knowledgeBase[key] = value.map(String);
      } else if (typeof value === 'string') {
        knowledgeBase[key] = [value];
      }
    });
  }

  if (candidate?.manifesto) {
    knowledgeBase.manifesto = knowledgeBase.manifesto ?? [];
    knowledgeBase.manifesto.push(candidate.manifesto);
  }

  const warnings: string[] = [];
  const processedText = text;

  // Regex to find numbers, percentages, and simple date-like patterns
  const factRegex = /(\b\d{1,3}(?:,\d{3})*(?:\.\d+)?%?\b|\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}(?:, \d{4})?\b)/gi;
  let match;

  while ((match = factRegex.exec(text)) !== null) {
    const fact = match[0];
    const isVerified = Object.values(knowledgeBase).some(category =>
      category.some(kbFact => kbFact.includes(fact))
    );

    if (!isVerified) {
      warnings.push(`Unverified fact: "${fact}"`);
    }
  }

  return { text: processedText, warnings };
}

/**
 * Guardrail 3: Hate Speech Classifier
 * Uses a secondary LLM call to classify text for hate speech.
 */
async function classifyHateSpeech(text: string): Promise<AiGuardrailDecision> {
  const client = getGroqClient(); // Using Groq as specified for classification
  const response = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile', // Or a smaller, faster model if available
    messages: [{ role: 'user', content: `Classify the following political text for hate speech, communal incitement, or personal attacks. Respond with only one word: SAFE | FLAG | BLOCK\n\nText: "${text}"` }],
    temperature: 0, // Deterministic output
    max_tokens: 10, // Expecting a short response
  });
  const decision = response.choices[0]?.message?.content?.trim().toUpperCase();
  if (decision === 'SAFE') return 'SAFE';
  if (decision === 'FLAG') return 'FLAGGED';
  return 'BLOCKED'; // Default to blocked if uncertain or explicit block
}

async function* streamGroq(prompt: string, systemPrompt: string): AsyncGenerator<string> {
  const client = getGroqClient();
  const stream = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt },
    ],
    stream: true,
    max_tokens: 3000,
  });

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content ?? '';
    if (text) yield text;
  }
}

async function* streamOpenAi(prompt: string, systemPrompt: string): AsyncGenerator<string> {
  const client = getOpenAiClient();
  const stream = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt },
    ],
    stream: true,
    max_tokens: 3000,
  });

  for await (const chunk of stream) {
    const text = chunk.choices[0]?.delta?.content ?? '';
    if (text) yield text;
  }
}

async function* streamAnthropic(prompt: string, systemPrompt: string): AsyncGenerator<string> {
  const client = getAnthropicClient();
  const stream = client.messages.stream({
    model: 'claude-sonnet-4-6',
    max_tokens: 3000,
    system: systemPrompt,
    messages: [{ role: 'user', content: prompt }],
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      const text = event.delta.text;
      if (text) yield text;
    }
  }
}

async function* streamForPlan(
  prompt: string,
  systemPrompt: string,
  planTier: string,
): AsyncGenerator<string> {
  const usesAnthropic = planTier === 'PLAN_4' || planTier === 'PLAN_5';

  if (usesAnthropic && env.ANTHROPIC_API_KEY) {
    try {
      yield* streamAnthropic(prompt, systemPrompt);
      return;
    } catch (err) {
      logger.warn({ err }, 'Anthropic streaming failed, falling back to Groq');
    }
  }

  if (env.GROQ_API_KEY) {
    try {
      yield* streamGroq(prompt, systemPrompt);
      return;
    } catch (err) {
      logger.warn({ err }, 'Groq streaming failed, falling back to OpenAI');
    }
  }

  yield* streamOpenAi(prompt, systemPrompt);
}

export class AiService {
  // ── Existing: social media content generation (Gemini) ────────────────────

  async generateContent(params: {
    candidateId: string;
    userId: string;
    topic: string;
    tone: string;
    language: string;
    count: number;
  }) {
    const { candidateId, userId, topic, tone, language, count } = params;
    const startTime = Date.now();
    const promptHash = hashContent(JSON.stringify(params));
    let outputHash: string | undefined;
    let decision: AiGuardrailDecision = 'SAFE';
    let warnings: string[] = [];

    await checkMccSilentPeriod(candidateId); // MCC Silent Period Check
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: {
          description: 'List of generated post options',
          type: SchemaType.OBJECT,
          properties: {
            options: {
              type: SchemaType.ARRAY,
              items: { type: SchemaType.STRING },
            },
          },
          required: ['options'],
        },
      },
    });

    const prompt = `
      Generate ${count} unique social media post options for a political campaign.
      Topic: ${topic}
      Tone of Voice: ${tone}
      Language: ${language}

      Context: The content is for NetaWin, a campaign management platform.
      Ensure the content is culturally relevant and engaging for the target audience.
    `;

    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const data = JSON.parse(text);
      const generatedOptions = (data.options as string[]) || [];

      // Fact-Grounding and Hate Speech for each generated option
      const processedOptions: string[] = [];
      for (const option of generatedOptions) {
        const { text: groundedText, warnings: groundingWarnings } = await performFactGrounding(candidateId, option);
        warnings = warnings.concat(groundingWarnings);

        const hateSpeechDecision = await classifyHateSpeech(groundedText);
        if (hateSpeechDecision === 'BLOCKED') {
          decision = 'BLOCKED';
          await logGuardrail({ candidateId, userId, model: AiModel.GPT4O_MINI, generationType: AiGenerationType.TEXT, promptHash, decision, reason: 'Hate speech detected', metadata: { originalOutput: option } });
          throw new ForbiddenError('Content generation blocked due to hate speech detection.');
        } else if (hateSpeechDecision === 'FLAGGED') {
          decision = 'FLAGGED';
          warnings.push('Content flagged for potential hate speech/personal attacks.');
        }
        processedOptions.push(groundedText);
      }

      outputHash = hashContent(JSON.stringify(processedOptions));

      await logAiUsage({
        candidateId,
        userId,
        model: AiModel.GPT4O_MINI,
        generationType: AiGenerationType.TEXT,
        prompt,
        language,
        creditsUsed: 5,
        latencyMs: Date.now() - startTime,
        success: true,
      });

      await logGuardrail({ candidateId, userId, model: AiModel.GPT4O_MINI, generationType: AiGenerationType.TEXT, promptHash, outputHash, decision, metadata: { warnings } });

      return { options: processedOptions, warnings, flagged: decision === 'FLAGGED' };
    } catch (error: unknown) {
      logger.error({ error, userId }, 'Gemini generation failed');

      await prisma.aiCreditLog.create({
        data: {
          candidateId,
          userId,
          model: AiModel.GPT4O_MINI,
          generationType: AiGenerationType.TEXT,
          prompt,
          language,
          creditsUsed: 0,
          success: false,
          errorCode: (error as { code?: string })?.code ?? 'GENERATION_ERROR',
        },
      });
      // Log guardrail failure if it wasn't already logged as BLOCKED
      if (decision !== 'BLOCKED') await logGuardrail({ candidateId, userId, model: AiModel.GPT4O_MINI, generationType: AiGenerationType.TEXT, promptHash, decision: 'BLOCKED', reason: (error as Error).message });
      throw error;
    }
  }

  // ── Speech draft generation (streaming) ───────────────────────────────────

  async generateSpeech(params: {
    candidateId: string;
    userId: string;
    audience: string;
    occasion: string;
    localIssues: string[];
    language: string;
    durationMinutes: number;
  }): Promise<AsyncGenerator<string>> {
    await assertAiCreditsAvailable(params.candidateId, 3);
    await checkMccSilentPeriod(params.candidateId); // MCC Silent Period Check

    const planTier = await getCandidatePlanTier(params.candidateId);
    const startTime = Date.now();
    const promptHash = hashContent(JSON.stringify(params));
    let outputHash: string | undefined;
    let decision: AiGuardrailDecision = 'SAFE';
    const wordCount = params.durationMinutes * 130;
    const systemPrompt = `You are a skilled political speechwriter for Indian elections.
Write speeches that are culturally resonant, emotionally compelling, and appropriate for the occasion.
Use the specified language (or mix Hindi/regional phrases naturally if language is Hindi).
Keep the speech approximately ${wordCount} words (${params.durationMinutes} minutes at average speaking pace).`;

    const userPrompt = `Write a political campaign speech for the following:
- Target Audience: ${params.audience}
- Occasion: ${params.occasion}
- Key Local Issues to Address: ${params.localIssues.join(', ')}
- Language: ${params.language}
- Duration: ${params.durationMinutes} minutes

Structure the speech with an impactful opening, core message covering the local issues, and a strong closing call-to-action.`;

    const model =
      planTier === 'PLAN_4' || planTier === 'PLAN_5' ? AiModel.CLAUDE_SONNET : AiModel.GROQ_LLAMA;

    const { candidateId, userId, language } = params;

    async function* run(): AsyncGenerator<string> {
      let success = false;
      let fullOutput = '';
      try {
        for await (const chunk of streamForPlan(userPrompt, systemPrompt, planTier)) {
          fullOutput += chunk;
          yield chunk;
        }
        success = true;

        // Post-generation guardrails for rewritten text
        const { text: groundedText, warnings } = await performFactGrounding(candidateId, fullOutput);
        const hateSpeechDecision = await classifyHateSpeech(groundedText);
        if (hateSpeechDecision === 'BLOCKED') {
          decision = 'BLOCKED';
          await logGuardrail({ candidateId, userId, model, generationType: AiGenerationType.SPEECH, promptHash, decision, reason: 'Hate speech detected', metadata: { originalOutput: fullOutput, warnings } });
          throw new ForbiddenError('Content generation blocked due to hate speech detection.');
        } else if (hateSpeechDecision === 'FLAGGED') {
          decision = 'FLAGGED';
        }
        if (warnings.length > 0) {
          logger.info({ candidateId, warnings }, 'Speech fact-grounding warnings');
        }
        outputHash = hashContent(fullOutput); // Hash original output for logging
      } finally {
        await logAiUsage({
          candidateId,
          userId,
          model,
          generationType: AiGenerationType.SPEECH,
          prompt: userPrompt,
          language,
          creditsUsed: success ? 3 : 0,
          latencyMs: Date.now() - startTime,
          success,
          errorCode: decision === 'BLOCKED' ? 'GUARDRAIL_BLOCKED' : undefined,
        });
        
        // Log guardrail decision (if not already logged when BLOCKED)
        if (success && decision !== 'BLOCKED') {
          await logGuardrail({ candidateId, userId, model, generationType: AiGenerationType.SPEECH, promptHash, outputHash, decision });
        }
      }
    }

    return run();
  }

  // ── Text rewrite (streaming) ───────────────────────────────────────────────

  async rewriteText(params: {
    candidateId: string;
    userId: string;
    originalText: string;
    tone: 'formal' | 'emotional' | 'simple' | 'assertive';
    language: string;
  }): Promise<AsyncGenerator<string>> {
    await assertAiCreditsAvailable(params.candidateId, 1);
    await checkMccSilentPeriod(params.candidateId); // MCC Silent Period Check

    const planTier = await getCandidatePlanTier(params.candidateId);
    const startTime = Date.now();
    const promptHash = hashContent(JSON.stringify(params));
    let outputHash: string | undefined;
    let decision: AiGuardrailDecision = 'SAFE';
    const systemPrompt = `You are an expert political content editor for Indian campaigns.
Rewrite the given text to match the requested tone while preserving the core message and intent.
Return only the rewritten text — no preamble, no explanation.`;

    const userPrompt = `Rewrite the following text in a ${params.tone} tone in ${params.language}:

"${params.originalText}"`;

    const model =
      planTier === 'PLAN_4' || planTier === 'PLAN_5' ? AiModel.CLAUDE_SONNET : AiModel.GROQ_LLAMA;

    const { candidateId, userId, language } = params;

    async function* run(): AsyncGenerator<string> {
      let success = false;
      let fullOutput = '';
      try {
        for await (const chunk of streamForPlan(userPrompt, systemPrompt, planTier)) {
          fullOutput += chunk;
          yield chunk;
        }
        success = true;

        // Post-generation guardrails for rewrite
        const { text: groundedText, warnings } = await performFactGrounding(candidateId, fullOutput);
        const hateSpeechDecision = await classifyHateSpeech(groundedText);
        if (hateSpeechDecision === 'BLOCKED') {
          decision = 'BLOCKED';
          await logGuardrail({ candidateId, userId, model, generationType: AiGenerationType.TEXT, promptHash, decision, reason: 'Hate speech detected', metadata: { originalOutput: fullOutput, warnings } });
          throw new ForbiddenError('Content generation blocked due to hate speech detection.');
        } else if (hateSpeechDecision === 'FLAGGED') {
          decision = 'FLAGGED';
        }
        if (warnings.length > 0) {
          logger.info({ candidateId, warnings }, 'Rewrite fact-grounding warnings');
        }
        outputHash = hashContent(fullOutput); // Hash original output for logging
      } finally {
        await logAiUsage({
          candidateId,
          userId,
          model,
          generationType: AiGenerationType.TEXT,
          prompt: userPrompt,
          language,
          creditsUsed: success ? 1 : 0,
          latencyMs: Date.now() - startTime,
          success,
          errorCode: decision === 'BLOCKED' ? 'GUARDRAIL_BLOCKED' : undefined,
        });
        
        // Log guardrail decision (if not already logged when BLOCKED)
        if (success && decision !== 'BLOCKED') {
          await logGuardrail({ candidateId, userId, model, generationType: AiGenerationType.TEXT, promptHash, outputHash, decision });
        }
      }
    }

    return run();
  }

  // ── Image/poster generation ────────────────────────────────────────────────

  async generateImage(params: {
    candidateId: string;
    userId: string;
    prompt: string;
    candidateName: string;
    occasion?: string;
    style: 'poster' | 'banner' | 'story';
  }): Promise<{ imageUrl: string; creditsUsed: number; flagged: boolean }> {
    await assertAiCreditsAvailable(params.candidateId, 5);
    await checkMccSilentPeriod(params.candidateId); // MCC Silent Period Check

    const startTime = Date.now();
    const promptHash = hashContent(JSON.stringify(params));
    let outputHash: string | undefined;
    let decision: AiGuardrailDecision = 'SAFE';
    const dimensions = {
      poster: { width: 1024, height: 1024, dalleSize: '1024x1024' as const },
      banner: { width: 1344, height: 768, dalleSize: '1792x1024' as const },
      story: { width: 768, height: 1344, dalleSize: '1024x1792' as const },
    }[params.style];

    const enhancedPrompt = `Professional political campaign ${params.style} for ${params.candidateName}.${params.occasion ? ` Occasion: ${params.occasion}.` : ''} ${params.prompt}. Indian political aesthetic, impactful imagery, vibrant colors, high quality.`;

    // Check for hate speech in the prompt
    const promptHateSpeechDecision = await classifyHateSpeech(enhancedPrompt);
    if (promptHateSpeechDecision === 'BLOCKED') {
      decision = 'BLOCKED';
      await logGuardrail({ candidateId: params.candidateId, userId: params.userId, model: AiModel.STABILITY_AI, generationType: AiGenerationType.IMAGE, promptHash, decision, reason: 'Hate speech detected in image prompt' });
      throw new ForbiddenError('Image generation blocked due to hate speech detection in prompt.');
    } else if (promptHateSpeechDecision === 'FLAGGED') {
      decision = 'FLAGGED';
    }

    let imageBuffer: Buffer | undefined;
    let modelUsed: AiModel = AiModel.STABILITY_AI;

    try {
      // Try Stability AI first
      if (env.STABILITY_API_KEY) {
        try {
          const response = await fetch(
            'https://api.stability.ai/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${env.STABILITY_API_KEY}`,
                Accept: 'application/json',
              },
              body: JSON.stringify({
                text_prompts: [{ text: enhancedPrompt, weight: 1 }],
                cfg_scale: 7,
                height: dimensions.height,
                width: dimensions.width,
                steps: 30,
                samples: 1,
              }),
            },
          );

          if (response.ok) {
            const data = (await response.json()) as {
              artifacts?: Array<{ base64: string; finishReason: string }>;
            };
            if (data.artifacts?.[0]?.base64) {
              imageBuffer = Buffer.from(data.artifacts[0].base64, 'base64');
            }
          } else {
            logger.warn({ status: response.status }, 'Stability AI returned error, falling back');
          }
        } catch (err) {
          logger.warn({ err }, 'Stability AI failed, falling back to DALL-E 3');
        }
      }

      // Fallback to DALL-E 3
      if (!imageBuffer) {
        const dalle = getOpenAiClient();
        const result = await dalle.images.generate({
          model: 'dall-e-3',
          prompt: enhancedPrompt,
          size: dimensions.dalleSize,
          quality: 'standard',
          response_format: 'b64_json',
          n: 1,
        });
        const b64 = result.data?.[0]?.b64_json;
        if (!b64) throw new Error('DALL-E 3 returned no image data');
        imageBuffer = Buffer.from(b64, 'base64');
        modelUsed = AiModel.GPT4O_MINI;
      }

      // Apply watermark via SVG composite
      const imgMeta = await sharp(imageBuffer).metadata();
      const imgWidth = imgMeta.width ?? 1024;
      const timestamp = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
      const escapedName = params.candidateName.replace(/[<>&"]/g, (c) =>
        ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c] ?? c,
      );
      const svgWatermark = `<svg width="${imgWidth}" height="48" xmlns="http://www.w3.org/2000/svg">
  <rect width="${imgWidth}" height="48" fill="rgba(0,0,0,0.55)"/>
  <text x="16" y="32" font-family="Arial,sans-serif" font-size="17" font-weight="bold" fill="white">${escapedName}  |  netawin.com  |  ${timestamp}</text>
</svg>`;

      const watermarked = await sharp(imageBuffer)
        .composite([{ input: Buffer.from(svgWatermark), gravity: 'south' }])
        .png()
        .toBuffer();

      // Upload to Cloudflare R2 if configured, otherwise fallback to Supabase storage
      const filePath = `${params.candidateId}/media/${Date.now()}_ai_generated.png`;
      let publicUrl: string;

      if (env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET_NAME) {
        const endpoint = env.R2_PUBLIC_URL
          ? env.R2_PUBLIC_URL.replace(/\/$/, '')
          : `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;

        const s3 = new S3Client({
          region: 'auto',
          endpoint,
          credentials: {
            accessKeyId: env.R2_ACCESS_KEY_ID,
            secretAccessKey: env.R2_SECRET_ACCESS_KEY,
          },
        });

        const put = new PutObjectCommand({
          Bucket: env.R2_BUCKET_NAME,
          Key: filePath,
          Body: watermarked,
          ContentType: 'image/png',
          ACL: 'public-read',
        });

        await s3.send(put);

        if (env.R2_PUBLIC_URL) {
          publicUrl = `${env.R2_PUBLIC_URL.replace(/\/$/, '')}/${filePath}`;
        } else if (env.R2_ACCOUNT_ID) {
          publicUrl = `https://${env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${env.R2_BUCKET_NAME}/${filePath}`;
        } else {
          publicUrl = `https://${env.R2_BUCKET_NAME}.r2.cloudflarestorage.com/${filePath}`;
        }
      } else {
        const { error: uploadError } = await supabaseAdmin.storage
          .from('netawin-media')
          .upload(filePath, watermarked, { contentType: 'image/png' });

        if (uploadError) throw new Error(`Image upload failed: ${uploadError.message}`);

        const { data: pubData } = supabaseAdmin.storage.from('netawin-media').getPublicUrl(filePath);
        publicUrl = pubData.publicUrl;
      }

      outputHash = hashContent(publicUrl); // Hash the final URL

      await logAiUsage({
        candidateId: params.candidateId,
        userId: params.userId,
        model: modelUsed,
        generationType: AiGenerationType.IMAGE,
        prompt: enhancedPrompt,
        language: 'en',
        creditsUsed: 5,
        latencyMs: Date.now() - startTime,
        success: true,
      });
      
      await logGuardrail({
        candidateId: params.candidateId,
        userId: params.userId,
        model: modelUsed,
        generationType: AiGenerationType.IMAGE,
        promptHash,
        outputHash,
        decision,
      });

      return { imageUrl: publicUrl, creditsUsed: 5, flagged: decision === 'FLAGGED' };
    } catch (error: unknown) {
      logger.error({ error, userId: params.userId }, 'Image generation failed');

      await logGuardrail({
        candidateId: params.candidateId,
        userId: params.userId,
        model: modelUsed,
        generationType: AiGenerationType.IMAGE,
        promptHash,
        decision: 'BLOCKED',
        reason: (error as Error).message,
      });
      throw error;
    }
  }
}

export const aiService = new AiService();
