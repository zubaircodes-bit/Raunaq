import { describe, it, expect } from 'vitest';
import {
  generateOTP,
  isValidEmail,
  validateSignInRequest,
  validateVerifyCodeRequest,
  hasCodeExpired,
  isCodeValid,
  canAttemptCode,
  getCodeExpiry,
  maskEmail,
  getRoleDisplayName,
  hasPermission,
  canAccessReviewQueue,
  canManageUsers,
  canChangeEventStatus,
} from '../../src/features/auth/logic';

describe('auth logic', () => {
  describe('generateOTP', () => {
    it('generates a 6-digit code', () => {
      const otp = generateOTP();
      expect(otp).toMatch(/^\d{6}$/);
    });

    it('generates different codes on each call', () => {
      const otp1 = generateOTP();
      const otp2 = generateOTP();
      expect(otp1).not.toBe(otp2);
    });
  });

  describe('isValidEmail', () => {
    it('returns true for valid emails', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('test.email@domain.org')).toBe(true);
      expect(isValidEmail('user+tag@example.co.uk')).toBe(true);
    });

    it('returns false for invalid emails', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('missing@domain')).toBe(false);
      expect(isValidEmail('@nodomain.com')).toBe(false);
      expect(isValidEmail('spaces in@email.com')).toBe(false);
    });
  });

  describe('validateSignInRequest', () => {
    it('returns null for valid email', () => {
      expect(validateSignInRequest({ email: 'user@example.com' })).toBeNull();
    });

    it('returns error for missing email', () => {
      expect(validateSignInRequest({ email: '' })).toBe('Email is required');
    });

    it('returns error for invalid email', () => {
      expect(validateSignInRequest({ email: 'invalid' })).toBe('Please enter a valid email address');
    });
  });

  describe('validateVerifyCodeRequest', () => {
    it('returns null for valid request', () => {
      expect(validateVerifyCodeRequest({ email: 'user@example.com', code: '123456' })).toBeNull();
    });

    it('returns error for missing email', () => {
      expect(validateVerifyCodeRequest({ email: '', code: '123456' })).toBe('Email is required');
    });

    it('returns error for invalid email', () => {
      expect(validateVerifyCodeRequest({ email: 'invalid', code: '123456' })).toBe('Please enter a valid email address');
    });

    it('returns error for missing code', () => {
      expect(validateVerifyCodeRequest({ email: 'user@example.com', code: '' })).toBe('Verification code is required');
    });

    it('returns error for wrong code length', () => {
      expect(validateVerifyCodeRequest({ email: 'user@example.com', code: '12345' })).toBe('Code must be 6 digits');
    });

    it('returns error for non-numeric code', () => {
      expect(validateVerifyCodeRequest({ email: 'user@example.com', code: 'abcdef' })).toBe('Code must contain only numbers');
    });
  });

  describe('hasCodeExpired', () => {
    it('returns false for future expiry', () => {
      const futureExpiry = Date.now() + 60000;
      expect(hasCodeExpired(futureExpiry)).toBe(false);
    });

    it('returns true for past expiry', () => {
      const pastExpiry = Date.now() - 60000;
      expect(hasCodeExpired(pastExpiry)).toBe(true);
    });
  });

  describe('isCodeValid', () => {
    it('returns true for matching codes', () => {
      expect(isCodeValid('123456', '123456')).toBe(true);
    });

    it('returns false for non-matching codes', () => {
      expect(isCodeValid('123456', '654321')).toBe(false);
    });
  });

  describe('canAttemptCode', () => {
    it('returns true when under max attempts', () => {
      expect(canAttemptCode(0)).toBe(true);
      expect(canAttemptCode(4)).toBe(true);
    });

    it('returns false when at max attempts', () => {
      expect(canAttemptCode(5)).toBe(false);
      expect(canAttemptCode(10)).toBe(false);
    });
  });

  describe('getCodeExpiry', () => {
    it('returns expiry time in the future', () => {
      const expiry = getCodeExpiry();
      expect(expiry).toBeGreaterThan(Date.now());
      expect(expiry).toBeLessThanOrEqual(Date.now() + 11 * 60 * 1000);
    });
  });

  describe('maskEmail', () => {
    it('masks email correctly', () => {
      expect(maskEmail('user@example.com')).toBe('u**r@example.com');
      expect(maskEmail('john.doe@domain.org')).toBe('j******e@domain.org');
      expect(maskEmail('ab@test.com')).toBe('ab***@test.com');
    });
  });

  describe('getRoleDisplayName', () => {
    it('returns correct display names', () => {
      expect(getRoleDisplayName('user')).toBe('User');
      expect(getRoleDisplayName('reviewer')).toBe('Reviewer');
      expect(getRoleDisplayName('admin')).toBe('Administrator');
    });
  });

  describe('hasPermission', () => {
    it('returns true when user role meets required role', () => {
      expect(hasPermission('admin', 'user')).toBe(true);
      expect(hasPermission('admin', 'reviewer')).toBe(true);
      expect(hasPermission('reviewer', 'user')).toBe(true);
    });

    it('returns false when user role is below required role', () => {
      expect(hasPermission('user', 'reviewer')).toBe(false);
      expect(hasPermission('user', 'admin')).toBe(false);
      expect(hasPermission('reviewer', 'admin')).toBe(false);
    });

    it('returns true when roles match', () => {
      expect(hasPermission('user', 'user')).toBe(true);
      expect(hasPermission('reviewer', 'reviewer')).toBe(true);
      expect(hasPermission('admin', 'admin')).toBe(true);
    });
  });

  describe('canAccessReviewQueue', () => {
    it('returns true for reviewer and admin', () => {
      expect(canAccessReviewQueue('reviewer')).toBe(true);
      expect(canAccessReviewQueue('admin')).toBe(true);
    });

    it('returns false for user', () => {
      expect(canAccessReviewQueue('user')).toBe(false);
    });
  });

  describe('canManageUsers', () => {
    it('returns true for admin', () => {
      expect(canManageUsers('admin')).toBe(true);
    });

    it('returns false for reviewer and user', () => {
      expect(canManageUsers('reviewer')).toBe(false);
      expect(canManageUsers('user')).toBe(false);
    });
  });

  describe('canChangeEventStatus', () => {
    it('returns true for reviewer and admin', () => {
      expect(canChangeEventStatus('reviewer')).toBe(true);
      expect(canChangeEventStatus('admin')).toBe(true);
    });

    it('returns false for user', () => {
      expect(canChangeEventStatus('user')).toBe(false);
    });
  });
});