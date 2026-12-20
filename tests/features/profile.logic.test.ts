import { describe, it, expect } from 'vitest';
import {
  getDefaultProfileSettings,
  validateProfileSettings,
  canDeleteAccount,
  getAccountDeletionWarning,
  maskEmailForDisplay,
  getRoleBadge,
  formatProfileDisplayName,
  getThemeOptions,
  getNotificationOptions,
} from '../../src/features/profile/logic';
import type { Profile, ThemeMode, NotificationMode } from '../../src/types';

describe('profile logic', () => {
  const mockProfile: Profile = {
    id: 'user-1',
    maskedEmail: 'j***@example.com',
    displayName: 'John Doe',
    role: 'user',
    blocked: false,
    blockReason: null,
    defaultCity: 'Lahore',
    theme: 'system',
    notificationMode: 'in_app',
    createdAt: '2026-12-01T00:00:00Z',
  };

  describe('getDefaultProfileSettings', () => {
    it('returns default settings', () => {
      const settings = getDefaultProfileSettings();
      expect(settings.theme).toBe('system');
      expect(settings.notificationMode).toBe('in_app');
      expect(settings.defaultCity).toBeNull();
    });
  });

  describe('validateProfileSettings', () => {
    it('returns no errors for valid settings', () => {
      const errors = validateProfileSettings({ theme: 'dark', notificationMode: 'push' });
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it('returns error for invalid theme', () => {
      const errors = validateProfileSettings({ theme: 'invalid' as ThemeMode });
      expect(errors.theme).toBe('Invalid theme');
    });

    it('returns error for invalid notification mode', () => {
      const errors = validateProfileSettings({ notificationMode: 'invalid' as NotificationMode });
      expect(errors.notificationMode).toBe('Invalid notification mode');
    });
  });

  describe('canDeleteAccount', () => {
    it('returns true for all roles', () => {
      expect(canDeleteAccount('user')).toBe(true);
      expect(canDeleteAccount('reviewer')).toBe(true);
      expect(canDeleteAccount('admin')).toBe(true);
    });
  });

  describe('getAccountDeletionWarning', () => {
    it('returns base warning for user', () => {
      const warning = getAccountDeletionWarning('user');
      expect(warning).toContain('permanently delete your account');
      expect(warning).toContain('saved events');
      expect(warning).toContain('reminders');
      expect(warning).toContain('submissions');
    });

    it('includes review history note for reviewer', () => {
      const warning = getAccountDeletionWarning('reviewer');
      expect(warning).toContain('review history will be anonymized');
    });

    it('includes review history note for admin', () => {
      const warning = getAccountDeletionWarning('admin');
      expect(warning).toContain('review history will be anonymized');
    });
  });

  describe('maskEmailForDisplay', () => {
    it('masks email correctly', () => {
      expect(maskEmailForDisplay('user@example.com')).toBe('u**r@example.com');
      expect(maskEmailForDisplay('john.doe@domain.org')).toBe('j******e@domain.org');
      expect(maskEmailForDisplay('ab@test.com')).toBe('ab***@test.com');
    });
  });

  describe('getRoleBadge', () => {
    it('returns correct badge for each role', () => {
      expect(getRoleBadge('admin')).toEqual({ label: 'Administrator', color: 'danger' });
      expect(getRoleBadge('reviewer')).toEqual({ label: 'Reviewer', color: 'warning' });
      expect(getRoleBadge('user')).toEqual({ label: 'User', color: 'primary' });
    });
  });

  describe('formatProfileDisplayName', () => {
    it('returns display name when available', () => {
      expect(formatProfileDisplayName(mockProfile)).toBe('John Doe');
    });

    it('returns Anonymous when no display name', () => {
      const profile = { ...mockProfile, displayName: null };
      expect(formatProfileDisplayName(profile)).toBe('Anonymous');
    });
  });

  describe('getThemeOptions', () => {
    it('returns all theme options', () => {
      const options = getThemeOptions();
      expect(options).toHaveLength(3);
      expect(options.map(o => o.value)).toEqual(['light', 'dark', 'system']);
    });
  });

  describe('getNotificationOptions', () => {
    it('returns all notification options', () => {
      const options = getNotificationOptions();
      expect(options).toHaveLength(3);
      expect(options.map(o => o.value)).toEqual(['off', 'in_app', 'push']);
    });
  });
});