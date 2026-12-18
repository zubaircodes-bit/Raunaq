import type { UserRole } from '../../types';

export interface AuthState {
  user: {
    id: string;
    email: string;
    role: UserRole;
  } | null;
  session: {
    accessToken: string;
    refreshToken: string;
  } | null;
  isLoading: boolean;
}

export interface SignInRequest {
  email: string;
}

export interface VerifyCodeRequest {
  email: string;
  code: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    role: UserRole;
  };
  session: {
    accessToken: string;
    refreshToken: string;
  };
}

const _AUTH_STORAGE_KEY = '@raunaq:auth';
const _CODE_STORAGE_KEY = '@raunaq:otp_code';
const _CODE_EXPIRY_KEY = '@raunaq:otp_expiry';
const _CODE_ATTEMPTS_KEY = '@raunaq:otp_attempts';

const CODE_LENGTH = 6;
const CODE_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateSignInRequest(request: SignInRequest): string | null {
  if (!request.email) return 'Email is required';
  if (!isValidEmail(request.email)) return 'Please enter a valid email address';
  return null;
}

export function validateVerifyCodeRequest(request: VerifyCodeRequest): string | null {
  if (!request.email) return 'Email is required';
  if (!isValidEmail(request.email)) return 'Please enter a valid email address';
  if (!request.code) return 'Verification code is required';
  if (request.code.length !== CODE_LENGTH) return `Code must be ${CODE_LENGTH} digits`;
  if (!/^\d+$/.test(request.code)) return 'Code must contain only numbers';
  return null;
}

export function hasCodeExpired(expiry: number): boolean {
  return Date.now() > expiry;
}

export function isCodeValid(storedCode: string, providedCode: string): boolean {
  return storedCode === providedCode;
}

export function canAttemptCode(attempts: number): boolean {
  return attempts < MAX_ATTEMPTS;
}

export function getCodeExpiry(): number {
  return Date.now() + CODE_EXPIRY_MINUTES * 60 * 1000;
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `${local}***@${domain}`;
  return `${local[0]}${'*'.repeat(local.length - 2)}${local[local.length - 1]}@${domain}`;
}

export function getRoleDisplayName(role: UserRole): string {
  switch (role) {
    case 'admin':
      return 'Administrator';
    case 'reviewer':
      return 'Reviewer';
    default:
      return 'User';
  }
}

export function hasPermission(userRole: UserRole, requiredRole: UserRole): boolean {
  const roleHierarchy: Record<UserRole, number> = {
    user: 0,
    reviewer: 1,
    admin: 2,
  };
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}

export function canAccessReviewQueue(role: UserRole): boolean {
  return hasPermission(role, 'reviewer');
}

export function canManageUsers(role: UserRole): boolean {
  return hasPermission(role, 'admin');
}

export function canChangeEventStatus(role: UserRole): boolean {
  return hasPermission(role, 'reviewer');
}