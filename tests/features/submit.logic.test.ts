import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  SUBMIT_STEPS,
  getStepById,
  getNextStep,
  getPreviousStep,
  validateStep,
  canProceedToStep,
  getProgress,
  getTotalSteps,
  checkSubmissionRateLimit,
  incrementSubmissionCount,
  getInitialFormValues,
  prepareSubmissionData,
  getDraftSubmission,
  saveDraftSubmission,
  clearDraftSubmission,
} from '../../src/features/submit/logic';
import type { EventFormValues, EventCategory } from '../../src/types';

describe('submit logic', () => {
  const validStep1Values: EventFormValues = {
    title: 'Test Event Title',
    category: 'meetup',
    format: 'in_person',
    city: 'Lahore',
    venueOrUrl: 'Tech Hub',
    startsAt: '2026-12-25T10:00:00+05:00',
    endsAt: '2026-12-25T13:00:00+05:00',
    timeZone: 'Asia/Karachi',
    description: 'A detailed description of the event that is long enough to pass validation.',
    registrationUrl: 'https://example.com/register',
    organizerName: 'Test Organizer',
    contact: 'test@example.com',
    consent: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('SUBMIT_STEPS', () => {
    it('has 4 steps', () => {
      expect(SUBMIT_STEPS).toHaveLength(4);
    });

    it('steps have correct titles', () => {
      expect(SUBMIT_STEPS[0].title).toBe('Basics');
      expect(SUBMIT_STEPS[1].title).toBe('Where & When');
      expect(SUBMIT_STEPS[2].title).toBe('Details');
      expect(SUBMIT_STEPS[3].title).toBe('Contact & Consent');
    });

    it('each step has validation function', () => {
      SUBMIT_STEPS.forEach(step => {
        expect(typeof step.validate).toBe('function');
      });
    });
  });

  describe('getStepById', () => {
    it('returns step for valid IDs', () => {
      expect(getStepById(1)?.title).toBe('Basics');
      expect(getStepById(2)?.title).toBe('Where & When');
      expect(getStepById(3)?.title).toBe('Details');
      expect(getStepById(4)?.title).toBe('Contact & Consent');
    });

    it('returns undefined for invalid IDs', () => {
      expect(getStepById(0)).toBeUndefined();
      expect(getStepById(5)).toBeUndefined();
    });
  });

  describe('getNextStep', () => {
    it('returns next step for valid current step', () => {
      expect(getNextStep(1)).toBe(2);
      expect(getNextStep(2)).toBe(3);
      expect(getNextStep(3)).toBe(4);
    });

    it('returns null for last step', () => {
      expect(getNextStep(4)).toBeNull();
    });
  });

  describe('getPreviousStep', () => {
    it('returns previous step for valid current step', () => {
      expect(getPreviousStep(2)).toBe(1);
      expect(getPreviousStep(3)).toBe(2);
      expect(getPreviousStep(4)).toBe(3);
    });

    it('returns null for first step', () => {
      expect(getPreviousStep(1)).toBeNull();
    });
  });

  describe('validateStep', () => {
    it('returns no errors for valid step 1', () => {
      const errors = validateStep(1, validStep1Values);
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it('returns errors for invalid step 1', () => {
      const errors = validateStep(1, { ...validStep1Values, title: 'Hi' });
      expect(errors.title).toBeDefined();
    });

    it('returns no errors for valid step 2', () => {
      const errors = validateStep(2, validStep1Values);
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it('returns city error for in-person event without city', () => {
      const errors = validateStep(2, { ...validStep1Values, city: null, format: 'in_person' });
      expect(errors.city).toBeDefined();
    });

    it('returns no city error for online event', () => {
      const errors = validateStep(2, { ...validStep1Values, city: null, format: 'online' });
      expect(errors.city).toBeUndefined();
    });

    it('returns no errors for valid step 3', () => {
      const errors = validateStep(3, validStep1Values);
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it('returns no errors for valid step 4', () => {
      const errors = validateStep(4, validStep1Values);
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it('returns consent error for step 4 without consent', () => {
      const errors = validateStep(4, { ...validStep1Values, consent: false });
      expect(errors.consent).toBeDefined();
    });
  });

  describe('canProceedToStep', () => {
    it('returns true for valid step', () => {
      expect(canProceedToStep(1, validStep1Values)).toBe(true);
    });

    it('returns false for invalid step', () => {
      expect(canProceedToStep(1, { ...validStep1Values, title: 'Hi' })).toBe(false);
    });
  });

  describe('getProgress', () => {
    it('returns correct progress percentages', () => {
      expect(getProgress(1)).toBe(25);
      expect(getProgress(2)).toBe(50);
      expect(getProgress(3)).toBe(75);
      expect(getProgress(4)).toBe(100);
    });
  });

  describe('getTotalSteps', () => {
    it('returns 4', () => {
      expect(getTotalSteps()).toBe(4);
    });
  });

  describe('checkSubmissionRateLimit', () => {
    it('allows submission when under limit', () => {
      const result = checkSubmissionRateLimit();
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(5);
    });

    it('tracks submission count', () => {
      incrementSubmissionCount();
      incrementSubmissionCount();
      const result = checkSubmissionRateLimit();
      expect(result.remaining).toBe(3);
    });

    it('blocks when limit reached', () => {
      for (let i = 0; i < 5; i++) {
        incrementSubmissionCount();
      }
      const result = checkSubmissionRateLimit();
      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });
  });

  describe('getInitialFormValues', () => {
    it('returns empty form values when no draft', () => {
      const values = getInitialFormValues();
      expect(values.title).toBe('');
      expect(values.consent).toBe(false);
    });

    it('merges draft with empty values', () => {
      const draft: Partial<EventFormValues> = { title: 'Draft Title', category: 'hackathon' as EventCategory };
      saveDraftSubmission(draft);
      const values = getInitialFormValues();
      expect(values.title).toBe('Draft Title');
      expect(values.category).toBe('hackathon');
    });
  });

  describe('prepareSubmissionData', () => {
    it('sets city to null for online events', () => {
      const data = prepareSubmissionData({ ...validStep1Values, format: 'online', city: 'Lahore' });
      expect(data.city).toBeNull();
    });

    it('keeps city for in-person events', () => {
      const data = prepareSubmissionData({ ...validStep1Values, format: 'in_person', city: 'Lahore' });
      expect(data.city).toBe('Lahore');
    });

    it('sets endsAt to null when empty', () => {
      const data = prepareSubmissionData({ ...validStep1Values, endsAt: '' });
      expect(data.endsAt).toBeNull();
    });

    it('sets registrationUrl to null when empty', () => {
      const data = prepareSubmissionData({ ...validStep1Values, registrationUrl: '' });
      expect(data.registrationUrl).toBeNull();
    });
  });

  describe('draft management', () => {
    it('saves and retrieves draft', () => {
      const draft: Partial<EventFormValues> = { title: 'Draft Title', category: 'meetup' as EventCategory };
      saveDraftSubmission(draft);
      const retrieved = getDraftSubmission();
      expect(retrieved?.title).toBe('Draft Title');
      expect(retrieved?.category).toBe('meetup');
    });

    it('clears draft', () => {
      saveDraftSubmission({ title: 'Draft' });
      clearDraftSubmission();
      expect(getDraftSubmission()).toBeNull();
    });
  });
});