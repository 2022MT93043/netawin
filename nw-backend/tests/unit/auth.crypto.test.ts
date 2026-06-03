import {
  generateOtp,
  hashValue,
  generateTokenFamily,
  timingSafeCompare,
  verifyRazorpaySignature,
  generateUniqueSlug,
  slugify,
} from '../../src/utils/crypto';

describe('crypto utils', () => {
  describe('generateOtp', () => {
    it('returns a 6-digit numeric string', () => {
      const otp = generateOtp();
      expect(otp).toMatch(/^\d{6}$/);
    });

    it('is in range 100000–999999', () => {
      const n = parseInt(generateOtp());
      expect(n).toBeGreaterThanOrEqual(100000);
      expect(n).toBeLessThanOrEqual(999999);
    });
  });

  describe('hashValue', () => {
    it('produces a consistent SHA-256 hex string', () => {
      const hash = hashValue('test');
      expect(hash).toHaveLength(64);
      expect(hashValue('test')).toBe(hash); // deterministic
    });

    it('produces different hashes for different inputs', () => {
      expect(hashValue('abc')).not.toBe(hashValue('xyz'));
    });
  });

  describe('generateTokenFamily', () => {
    it('returns a valid UUID v4', () => {
      const id = generateTokenFamily();
      expect(id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });

    it('generates unique values', () => {
      expect(generateTokenFamily()).not.toBe(generateTokenFamily());
    });
  });

  describe('timingSafeCompare', () => {
    it('returns true for equal strings', () => {
      expect(timingSafeCompare('hello', 'hello')).toBe(true);
    });

    it('returns false for different strings of same length', () => {
      expect(timingSafeCompare('hello', 'world')).toBe(false);
    });

    it('returns false for different lengths', () => {
      expect(timingSafeCompare('hi', 'hello')).toBe(false);
    });
  });

  describe('verifyRazorpaySignature', () => {
    it('returns true for a valid signature', () => {
      const secret  = 'test_secret_key';
      const orderId = 'order_test123';
      const payId   = 'pay_test456';

      const crypto  = require('node:crypto');
      const sig     = crypto.createHmac('sha256', secret).update(`${orderId}|${payId}`).digest('hex');

      expect(verifyRazorpaySignature(orderId, payId, sig, secret)).toBe(true);
    });

    it('returns false for a tampered signature', () => {
      expect(verifyRazorpaySignature('order_1', 'pay_1', 'bad_sig', 'secret')).toBe(false);
    });
  });

  describe('slugify', () => {
    it('lowercases and replaces spaces with hyphens', () => {
      expect(slugify('Lucknow West')).toBe('lucknow-west');
    });

    it('strips special characters', () => {
      expect(slugify('Ramesh Kumar (BJP)')).toBe('ramesh-kumar-bjp');
    });
  });

  describe('generateUniqueSlug', () => {
    it('returns a lowercase hyphenated string with suffix', () => {
      const slug = generateUniqueSlug('Ramesh Kumar', 'Lucknow West');
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      expect(slug.length).toBeGreaterThan(5);
    });

    it('generates unique slugs on each call', () => {
      const s1 = generateUniqueSlug('Same Name', 'Same Place');
      const s2 = generateUniqueSlug('Same Name', 'Same Place');
      expect(s1).not.toBe(s2);
    });
  });
});
