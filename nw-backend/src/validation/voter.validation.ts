import { z } from 'zod';

/**
 * Validation schema for a single voter row from CSV import.
 * Expects lowercase, trimmed column names with special characters replaced by underscores.
 *
 * Expected CSV columns (case-insensitive):
 * - name (required)
 * - phone (optional)
 * - epicId (optional) - EPIC voter ID
 * - boothNumber (optional)
 * - age (optional)
 * - gender (optional) - M, F, O
 * - supportStatus (optional) - SUPPORTER, OPPOSED, NEUTRAL, UNKNOWN
 * - consentGiven (optional) - true/false
 */
export const validateVoterImportRow = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name is required')
      .max(255, 'Name too long')
      .transform((val) => val.substring(0, 255)),
    
    phone: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || /^[0-9+\-\s()]{7,20}$/.test(val),
        'Invalid phone format',
      )
      .nullable(),
    
    epicid: z
      .string()
      .trim()
      .max(50, 'EPIC ID too long')
      .optional()
      .nullable(),
    
    boothnumber: z
      .string()
      .trim()
      .max(50, 'Booth number too long')
      .optional()
      .nullable(),
    
    age: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || /^\d+$/.test(val),
        'Age must be a number',
      )
      .refine(
        (val) => !val || (parseInt(val, 10) >= 18 && parseInt(val, 10) <= 120),
        'Age must be between 18 and 120',
      )
      .nullable(),
    
    gender: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || ['M', 'F', 'O', 'm', 'f', 'o'].includes(val),
        'Gender must be M, F, or O',
      )
      .nullable(),
    
    supportstatus: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) =>
          !val ||
          ['SUPPORTER', 'OPPOSED', 'NEUTRAL', 'UNKNOWN', 'supporter', 'opposed', 'neutral', 'unknown'].includes(val),
        'Support status must be SUPPORTER, OPPOSED, NEUTRAL, or UNKNOWN',
      )
      .default('UNKNOWN')
      .nullable(),
    
    consentgiven: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || ['true', 'false', '1', '0', 'yes', 'no'].includes(val.toLowerCase()),
        'Consent must be true/false',
      )
      .nullable(),
  })
  .strict();

export type VoterImportRow = z.infer<typeof validateVoterImportRow>;
