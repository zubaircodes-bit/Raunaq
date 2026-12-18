import type { EventFormValues, ValidationErrors } from '../../types';
import { validateStep1, validateStep2, validateStep3, validateStep4, emptyFormValues } from '../../lib/validation';

export interface SubmitStep {
  id: number;
  title: string;
  fields: string[];
  validate: (values: EventFormValues) => ValidationErrors;
}

export const SUBMIT_STEPS: SubmitStep[] = [
  {
    id: 1,
    title: 'Basics',
    fields: ['title', 'category', 'format'],
    validate: validateStep1,
  },
  {
    id: 2,
    title: 'Where & When',
    fields: ['city', 'venueOrUrl', 'startsAt', 'endsAt', 'timeZone', 'format'],
    validate: validateStep2,
  },
  {
    id: 3,
    title: 'Details',
    fields: ['description', 'registrationUrl', 'organizerName'],
    validate: validateStep3,
  },
  {
    id: 4,
    title: 'Contact & Consent',
    fields: ['contact', 'consent'],
    validate: validateStep4,
  },
];

export function getStepById(stepId: number): SubmitStep | undefined {
  return SUBMIT_STEPS.find(s => s.id === stepId);
}

export function getNextStep(currentStep: number): number | null {
  if (currentStep >= SUBMIT_STEPS.length) return null;
  return currentStep + 1;
}

export function getPreviousStep(currentStep: number): number | null {
  if (currentStep <= 1) return null;
  return currentStep - 1;
}

export function validateStep(stepId: number, values: EventFormValues): ValidationErrors {
  const step = getStepById(stepId);
  if (!step) return {};
  return step.validate(values);
}

export function canProceedToStep(stepId: number, values: EventFormValues): boolean {
  const errors = validateStep(stepId, values);
  return Object.keys(errors).length === 0;
}

export function getProgress(currentStep: number): number {
  return (currentStep / SUBMIT_STEPS.length) * 100;
}

export function getTotalSteps(): number {
  return SUBMIT_STEPS.length;
}

const DRAFT_STORAGE_KEY = '@raunaq:draft_submission';
const SUBMISSION_COUNT_KEY = '@raunaq:submission_count';
const SUBMISSION_DATE_KEY = '@raunaq:submission_date';
const MAX_SUBMISSIONS_PER_DAY = 5;

export function getDraftSubmission(): Partial<EventFormValues> | null {
  try {
    const stored = localStorage.getItem(DRAFT_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function saveDraftSubmission(draft: Partial<EventFormValues>): void {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export function clearDraftSubmission(): void {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function checkSubmissionRateLimit(): { allowed: boolean; remaining: number; resetAt: Date | null } {
  try {
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem(SUBMISSION_DATE_KEY);
    const storedCount = parseInt(localStorage.getItem(SUBMISSION_COUNT_KEY) || '0', 10);

    if (storedDate !== today) {
      return { allowed: true, remaining: MAX_SUBMISSIONS_PER_DAY, resetAt: getEndOfDay() };
    }

    if (storedCount >= MAX_SUBMISSIONS_PER_DAY) {
      return { allowed: false, remaining: 0, resetAt: getEndOfDay() };
    }

    return { allowed: true, remaining: MAX_SUBMISSIONS_PER_DAY - storedCount, resetAt: getEndOfDay() };
  } catch {
    return { allowed: true, remaining: MAX_SUBMISSIONS_PER_DAY, resetAt: getEndOfDay() };
  }
}

export function incrementSubmissionCount(): void {
  try {
    const today = new Date().toDateString();
    const storedDate = localStorage.getItem(SUBMISSION_DATE_KEY);
    let count = parseInt(localStorage.getItem(SUBMISSION_COUNT_KEY) || '0', 10);

    if (storedDate !== today) {
      count = 1;
      localStorage.setItem(SUBMISSION_DATE_KEY, today);
    } else {
      count += 1;
    }

    localStorage.setItem(SUBMISSION_COUNT_KEY, count.toString());
  } catch {
    // ignore
  }
}

function getEndOfDay(): Date {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end;
}

export function getInitialFormValues(): EventFormValues {
  const draft = getDraftSubmission();
  if (draft) {
    return { ...emptyFormValues, ...draft } as EventFormValues;
  }
  return emptyFormValues;
}

export function prepareSubmissionData(values: EventFormValues): EventFormValues {
  return {
    ...values,
    city: values.format === 'online' ? null : values.city,
    endsAt: values.endsAt || null,
    registrationUrl: values.registrationUrl || null,
  };
}