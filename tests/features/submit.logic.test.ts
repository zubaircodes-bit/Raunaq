import { describe, it, expect } from 'vitest';
import {
  emptySubmitValues,
  toEventInput,
  validateAll,
  validateStep,
  type SubmitValues,
} from '../../src/features/submit/logic';

const NOW = new Date('2026-12-18T12:00:00Z');

const valid: SubmitValues = {
  ...emptySubmitValues,
  title: 'Lahore Design Workshop',
  category: 'workshop',
  format: 'in_person',
  city: 'Lahore',
  venueOrUrl: 'Tech Hub, Mall Road',
  startsAt: '2026-12-28T10:00',
  endsAt: '2026-12-28T16:00',
  description:
    'A hands-on design workshop for students. Bring a laptop and a project idea to work on during the day.',
  registrationUrl: 'https://register.example.com/lahore',
  organizerName: 'Lahore Design Circle',
  contact: 'private@example.com',
  consent: true,
};

describe('submit logic', () => {
  it('accepts a valid submission', () => {
    expect(validateAll(valid, NOW)).toEqual({});
    expect(validateStep('basics', valid, NOW)).toEqual({});
  });

  it('checks title length limits', () => {
    expect(validateStep('basics', { ...valid, title: 'abcd' }, NOW).title).toBeDefined();
    expect(validateStep('basics', { ...valid, title: 'a'.repeat(121) }, NOW).title).toBeDefined();
    expect(validateStep('basics', { ...valid, title: 'abcde' }, NOW).title).toBeUndefined();
  });

  it('requires city for in-person events and not for online events', () => {
    expect(validateStep('where', { ...valid, city: '' }, NOW).city).toBeDefined();
    expect(validateStep('where', { ...valid, format: 'hybrid', city: '' }, NOW).city).toBeDefined();
    expect(validateStep('where', { ...valid, format: 'online', city: '' }, NOW).city).toBeUndefined();
  });

  it('rejects past start dates and end before start', () => {
    expect(validateStep('where', { ...valid, startsAt: '2026-12-01T10:00' }, NOW).startsAt).toBeDefined();
    expect(
      validateStep('where', { ...valid, endsAt: '2026-12-27T10:00' }, NOW).endsAt
    ).toBeDefined();
  });

  it('validates description, URL and organizer name', () => {
    expect(validateStep('details', { ...valid, description: 'too short' }, NOW).description).toBeDefined();
    expect(
      validateStep('details', { ...valid, description: 'a'.repeat(2001) }, NOW).description
    ).toBeDefined();
    expect(
      validateStep('details', { ...valid, registrationUrl: 'not a url' }, NOW).registrationUrl
    ).toBeDefined();
    expect(
      validateStep('details', { ...valid, registrationUrl: 'javascript:alert(1)' }, NOW)
        .registrationUrl
    ).toBeDefined();
    expect(validateStep('details', { ...valid, organizerName: 'A' }, NOW).organizerName).toBeDefined();
  });

  it('requires private contact and consent', () => {
    expect(validateStep('contact', { ...valid, contact: '' }, NOW).contact).toBeDefined();
    expect(validateStep('contact', { ...valid, consent: false }, NOW).consent).toBeDefined();
  });

  it('builds the API payload and drops city for online events', () => {
    const input = toEventInput({ ...valid, format: 'online' });
    expect(input.city).toBeNull();
    expect(input.contact).toBe('private@example.com');
    expect(input.consent).toBe(true);
    const editInput = toEventInput(valid, false);
    expect(editInput.contact).toBeUndefined();
    expect(editInput.consent).toBeUndefined();
    expect(editInput.startsAt).toBe(new Date(valid.startsAt).toISOString());
  });
});
