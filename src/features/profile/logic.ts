import type { Profile, UserRole, ThemeMode, NotificationMode } from '../../types';

export interface ProfileSettings {
  theme: ThemeMode;
  notificationMode: NotificationMode;
  defaultCity: string | null;
}

export function getDefaultProfileSettings(): ProfileSettings {
  return {
    theme: 'system',
    notificationMode: 'in_app',
    defaultCity: null,
  };
}

export function validateProfileSettings(settings: Partial<ProfileSettings>): Record<string, string> {
  const errors: Record<string, string> = {};

  if (settings.theme && !['light', 'dark', 'system'].includes(settings.theme)) {
    errors.theme = 'Invalid theme';
  }

  if (settings.notificationMode && !['off', 'in_app', 'push'].includes(settings.notificationMode)) {
    errors.notificationMode = 'Invalid notification mode';
  }

  return errors;
}

export function canDeleteAccount(_userRole: UserRole): boolean {
  return true; // Any user can delete their own account
}

export function getAccountDeletionWarning(userRole: UserRole): string {
  const baseWarning = 'This will permanently delete your account, saved events, reminders, and submissions.';
  if (userRole === 'reviewer' || userRole === 'admin') {
    return `${baseWarning} Your review history will be anonymized.`;
  }
  return baseWarning;
}

export function maskEmailForDisplay(email: string): string {
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `${local}***@${domain}`;
  return `${local[0]}${'*'.repeat(local.length - 2)}${local[local.length - 1]}@${domain}`;
}

export function getRoleBadge(role: UserRole): { label: string; color: 'primary' | 'warning' | 'danger' } {
  switch (role) {
    case 'admin':
      return { label: 'Administrator', color: 'danger' };
    case 'reviewer':
      return { label: 'Reviewer', color: 'warning' };
    default:
      return { label: 'User', color: 'primary' };
  }
}

export function formatProfileDisplayName(profile: Profile): string {
  return profile.displayName || 'Anonymous';
}

export function getThemeOptions(): Array<{ value: ThemeMode; label: string }> {
  return [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'Match System' },
  ];
}

export function getNotificationOptions(): Array<{ value: NotificationMode; label: string }> {
  return [
    { value: 'off', label: 'Off' },
    { value: 'in_app', label: 'In-App Only' },
    { value: 'push', label: 'Push Notifications' },
  ];
}