import { describe, it, expect } from 'vitest'
import {
  validateForm,
  validateTitle,
  validateCity,
  validateEndsAt,
  validateDescription,
  validateConsent,
  isValidUrl,
  isValidTimeZone,
  emptyFormValues,
} from '../../src/lib/validation'
import type { EventFormat } from '../../src/types/index'

describe('validation', () => {
  it('accepts a valid form', () => {
    const values: any = {
      ...emptyFormValues,
      title: 'Lahore Tech Meetup',
      category: 'meetup',
      format: 'in_person',
      city: 'Lahore',
      venueOrUrl: 'Tech Hub Lahore',
      startsAt: '2026-12-25T10:00:00+05:00',
      description: 'A community meetup for technologists in Lahore.',
      registrationUrl: 'https://example.com/rsvp',
      organizerName: 'Lahore Tech Community',
      contact: 'hello@example.com',
      consent: true,
    }
    expect(validateForm(values)).toEqual({})
  })

  it('rejects short title', () => {
    expect(validateTitle('ab')).toBe('Title must be at least 5 characters.')
    expect(validateTitle('')).toBe('Title is required.')
    expect(validateTitle('A valid title here.')).toBeNull()
  })

  it('rejects long title', () => {
    expect(validateTitle('x'.repeat(121))).toBe(
      'Title must be at most 120 characters.'
    )
  })

  it('requires city for in-person and hybrid events', () => {
    expect(
      validateCity(null, 'in_person')
    ).toBe('City is required for in-person events.')
    expect(
      validateCity(null, 'hybrid')
    ).toBe('City is required for in-person events.')
    expect(validateCity(null, 'online')).toBeNull()
    expect(validateCity('Lahore', 'in_person')).toBeNull()
  })

  it('rejects end date before start', () => {
    expect(
      validateEndsAt('2026-12-20T09:00:00+05:00', '2026-12-20T10:00:00+05:00')
    ).toBe('End date must be after the start date.')
    expect(
      validateEndsAt('2026-12-20T11:00:00+05:00', '2026-12-20T10:00:00+05:00')
    ).toBeNull()
    expect(validateEndsAt(null, '2026-12-20T10:00:00+05:00')).toBeNull()
  })

  it('rejects invalid URL', () => {
    expect(isValidUrl('https://example.com')).toBe(true)
    expect(isValidUrl('http://example.com')).toBe(true)
    expect(isValidUrl('not-a-url')).toBe(false)
    expect(isValidUrl('ftp://example.com')).toBe(false)
  })

  it('validates description length', () => {
    expect(validateDescription('short')).toBe(
      'Description must be at least 40 characters.'
    )
    expect(validateDescription('x'.repeat(2001))).toBe(
      'Description must be at most 2000 characters.'
    )
    expect(validateDescription('A reasonably long description that is over forty characters long.')).toBeNull()
  })

  it('requires consent', () => {
    expect(validateConsent(false)).toBe(
      'You must confirm this event is real and you are allowed to share it.'
    )
    expect(validateConsent(true)).toBeNull()
  })

  it('validateForm blocks invalid submission', () => {
    const errors = validateForm(emptyFormValues)
    expect(errors.title).toBeDefined()
    expect(errors.category).toBeDefined()
    expect(errors.format).toBeDefined()
    expect(errors.description).toBeDefined()
    expect(errors.organizerName).toBeDefined()
    expect(errors.contact).toBeDefined()
    expect(errors.consent).toBeDefined()
  })

  it('validateForm does not require city for online events', () => {
    const values: any = {
      ...emptyFormValues,
      title: 'Online Meetup',
      category: 'meetup',
      format: 'online',
      city: null,
      venueOrUrl: 'https://example.com',
      startsAt: '2026-12-25T10:00:00+05:00',
      description: 'A community meetup for technologists online.',
      organizerName: 'Online Community',
      contact: 'hello@example.com',
      consent: true,
    }
    const errors = validateForm(values)
    expect(errors.city).toBeUndefined()
  })

  it('validates time zones', () => {
    expect(isValidTimeZone('Asia/Karachi')).toBe(true)
    expect(isValidTimeZone('America/New_York')).toBe(true)
    expect(isValidTimeZone('Not/AZone')).toBe(false)
  })

  describe('format validation', () => {
    const formats: EventFormat[] = ['online', 'in_person', 'hybrid']
    it('accepts all defined formats', () => {
      for (const f of formats) {
        expect(validateCity('Lahore', f)).toBeNull()
      }
    })
  })
})
