import express, { type Request, type Response, type NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import * as Sentry from '@sentry/node';
import { env } from './config/env';
import { requestLogger, globalRateLimiter, optionalAuth, planRateLimiter, errorHandler, notFoundHandler } from './middleware';
import { metricsMiddleware, metricsHandler } from './middleware/metrics';

// Module routers
import authRouter from './modules/auth/auth.routes';
import campaignRouter from './modules/campaign/campaign.routes';
import contentRouter from './modules/content/content.routes';
import publishingRouter from './modules/publishing/publishing.routes';
import agentVoterRouter from './modules/agent-voter/agent-voter.routes';
import voterRouter from './modules/agent-voter/voter.routes';
import analyticsRouter from './modules/analytics/analytics.routes';
import billingRouter from './modules/billing/billing.routes';
import aiRouter from './modules/ai/ai.routes';
import geoRouter from './modules/geo-opportunity/geo-opportunity.routes';
import consentRouter from './modules/consent/consent.routes';
import pressRouter from './modules/press/press.routes';
import auditRouter from './modules/audit/audit.routes';
import outboundWebhookRouter from './modules/webhooks/outbound.routes';
import adminRouter from './modules/admin/admin.routes';
import notificationRouter from './modules/notification/notification.routes';
import adminBillingRouter from './modules/admin/admin-billing.routes'; // Import the new admin billing routes
import tenancyRouter from './modules/tenancy/tenancy.routes';
import uploadRouter from './modules/upload/upload.routes';
import expenseRouter from './modules/expense/expense.routes';
import webhookRouter from './modules/webhooks/webhook.routes';
import { healthRouter } from './routes/health';
import publicCandidateRouter from './modules/public-candidate/public-candidate.routes';

const app = express();

if (env.SENTRY_DSN) {
  Sentry.init({ dsn: env.SENTRY_DSN });
}

// ── Security headers ──────────────────────────────────────────────────────────
app.use(
  helmet({
    // Content-Security-Policy — restricts what resources the browser may load
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"], // Tailwind injects inline styles
        imgSrc: ["'self'", 'data:', 'blob:', 'https:', env.SUPABASE_URL], // Allow Supabase for images/avatars
        connectSrc: ["'self'", env.SUPABASE_URL, 'https://*.railway.app'], // Allow Supabase and Railway for backend connections
        fontSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'", 'blob:'],
        frameSrc: ["'none'"],
        frameAncestors: ["'none'"], // equivalent to X-Frame-Options: DENY
        formAction: ["'self'"],
        upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null,
      },
    },
    // Strict-Transport-Security — enforces HTTPS for 1 year
    hsts: {
      maxAge: 31_536_000,
      includeSubDomains: true,
      preload: true,
    },
    // Prevent MIME-type sniffing
    noSniff: true,
    // Hide X-Powered-By header
    hidePoweredBy: true,
    // Referrer-Policy — only send origin on cross-origin requests
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    // X-Content-Type-Options is covered by noSniff above
    // crossOriginEmbedderPolicy disabled — not needed for a REST API
    crossOriginEmbedderPolicy: false,
    // Permissions-Policy — restrict access to sensitive browser APIs
    permittedCrossDomainPolicies: false,
  }),
);

// Permissions-Policy header is not yet in helmet's type definitions — set it manually
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self), payment=()');
  next();
});
app.set('trust proxy', 1);

// ── Metrics (Prometheus) — protected by bearer token in production ─────────────
app.use(metricsMiddleware);
app.get('/metrics', (req: Request, res: Response, next: NextFunction) => {
  const token = env.PROMETHEUS_BEARER_TOKEN;
  if (token) {
    const auth = req.headers.authorization;
    if (auth !== `Bearer ${token}`) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
  } else if (env.NODE_ENV === 'production') {
    // No token configured in production — refuse the request entirely
    res.status(403).json({ error: 'Metrics endpoint not enabled' });
    return;
  }
  next();
}, metricsHandler);

// ── CORS ──────────────────────────────────────────────────────────────────────
const allowedOrigins = env.CORS_ORIGINS.split(',').map((o) => o.trim());
app.use(
  cors({
    origin:
      env.NODE_ENV === 'production'
        ? (origin, cb) => {
            if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
            cb(new Error(`CORS policy: origin ${origin} not allowed`));
          }
        : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Request-ID',
      'X-Requested-With',
      'Accept',
      'Origin',
    ],
    exposedHeaders: ['X-Request-ID'],
  }),
);

// ── Body parsing & compression ─────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser()); // Add cookie-parser middleware
app.use(compression());

// ── Logging ───────────────────────────────────────────────────────────────────
app.use(requestLogger);

// ── Rate limiting ─────────────────────────────────────────────────────────────
// globalRateLimiter: IP-based, 60 req/min — skips authenticated (Bearer) requests
// optionalAuth:      attach req.user if a valid bearer token is present
// planRateLimiter:   per-user, per-plan-tier limits — only applies once auth metadata exists
app.use(globalRateLimiter);
app.use(optionalAuth);
app.use(planRateLimiter);

// Idempotency middleware should be applied to specific POST routes within their respective routers:
// - POST /api/v1/billing/subscription/order
// - POST /api/v1/billing/addons/order
// - POST /api/v1/publishing
// Example: router.post('/subscription/order', authenticate, idempotencyKeyMiddleware, orderSubscription);
// ── Health check ──────────────────────────────────────────────────────────────
app.use(healthRouter);

// ── Inbound webhooks (public, no auth, own body parsing per route) ─────────────
app.use('/webhooks', webhookRouter);

// ── API routes ─────────────────────────────────────────────────────────────────
const api = `/api/${env.API_VERSION}`;

app.use(`${api}/auth`, authRouter);
app.use(`${api}/campaigns`, campaignRouter);
app.use(`${api}/content`, contentRouter);
app.use(`${api}/publishing`, publishingRouter);
app.use(`${api}/agents`, agentVoterRouter);
app.use(`${api}/voters`, voterRouter);
app.use(`${api}/analytics`, analyticsRouter);
app.use(`${api}/billing`, billingRouter);
app.use(`${api}/ai`, aiRouter);
app.use(`${api}/geo`, geoRouter);
app.use(`${api}/consent`, consentRouter); // Router now handles public vs private internally
app.use(`${api}/press`, pressRouter);
app.use(`${api}/candidate`, publicCandidateRouter);
app.use(`${api}/audit`, auditRouter);
app.use(`${api}/webhooks/subscriptions`, outboundWebhookRouter);
app.use(`${api}/admin`, adminRouter);
app.use(`${api}/admin/billing`, adminBillingRouter); // Mount the new admin billing routes
// app.use(`${api}/team`, teamRouter); // Mount team management routes (TODO: implement)
app.use(`${api}/notifications`, notificationRouter);
app.use(`${api}/tenancy`, tenancyRouter);
app.use(`${api}/upload`, uploadRouter);
app.use(`${api}/expenses`, expenseRouter);

// ── 404 & error handlers (must be last) ──────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);
if (env.SENTRY_DSN) {
  app.use(Sentry.expressErrorHandler());
}

export default app;
