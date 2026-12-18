import type { EventFormat, EventCategory } from '../types/index'

export type ValidationErrors = Record<string, string>

const CATEGORIES: EventCategory[] = [
  'hackathon',
  'competition',
  'meetup',
  'design',
  'tech_talk',
  'workshop',
]

const FORMATS: EventFormat[] = ['online', 'in_person', 'hybrid']

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function isValidTimeZone(value: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: value })
    return true
  } catch {
    return false
  }
}

export function isFutureIso(value: string): boolean {
  return new Date(value).getTime() > Date.now()
}

export function isAfterIso(value: string, other: string): boolean {
  return new Date(value).getTime() > new Date(other).getTime()
}

export function validateTitle(value: string): string | null {
  if (!value || value.trim().length === 0) return 'Title is required.'
  if (value.length < 5) return 'Title must be at least 5 characters.'
  if (value.length > 120) return 'Title must be at most 120 characters.'
  return null
}

export function validateCategory(value: EventCategory | undefined): string | null {
  if (!value) return 'Category is required.'
  if (!CATEGORIES.includes(value)) return 'Invalid category.'
  return null
}

export function validateFormat(value: EventFormat | undefined): string | null {
  if (!value) return 'Format is required.'
  if (!FORMATS.includes(value)) return 'Invalid format.'
  return null
}

export function validateCity(
  value: string | null | undefined,
  format: EventFormat | undefined
): string | null {
  if (format === 'in_person' || format === 'hybrid') {
    if (!value || value.trim().length === 0) return 'City is required for in-person events.'
  }
  return null
}

export function validateVenueOrUrl(value: string): string | null {
  if (!value || value.trim().length === 0) return 'Venue or online link is required.'
  return null
}

export function validateStartsAt(value: string): string | null {
  if (!value) return 'Start date and time is required.'
  if (!isFutureIso(value)) return 'Start date must be in the future.'
  return null
}

export function validateEndsAt(
  endsAt: string | null | undefined,
  startsAt: string
): string | null {
  if (!endsAt || endsAt.trim().length === 0) return null
  if (!isAfterIso(endsAt, startsAt)) return 'End date must be after the start date.'
  return null
}

export function validateDescription(value: string): string | null {
  if (!value || value.trim().length === 0) return 'Description is required.'
  if (value.length < 40) return 'Description must be at least 40 characters.'
  if (value.length > 2000) return 'Description must be at most 2000 characters.'
  return null
}

export function validateRegistrationUrl(value: string): string | null {
  if (!value || value.trim().length === 0) return null
  if (!isValidUrl(value)) return 'Registration link must be a valid URL.'
  return null
}

export function validateOrganizerName(value: string): string | null {
  if (!value || value.trim().length === 0) return 'Organizer name is required.'
  return null
}

export function validateContact(value: string): string | null {
  if (!value || value.trim().length === 0) return 'Contact email or phone is required.'
  return null
}

export function validateConsent(value: boolean): string | null {
  if (!value) return 'You must confirm this event is real and you are allowed to share it.'
  return null
}

export interface EventFormValues {
  title: string
  category: EventCategory | ''
  format: EventFormat | ''
  city: string | null
  venueOrUrl: string
  startsAt: string
  endsAt: string | null
  timeZone: string
  description: string
  registrationUrl: string
  organizerName: string
  contact: string
  consent: boolean
}

export const emptyFormValues: EventFormValues = {
  title: '',
  category: '',
  format: '',
  city: null,
  venueOrUrl: '',
  startsAt: '',
  endsAt: null,
  timeZone: 'Asia/Karachi',
  description: '',
  registrationUrl: '',
  organizerName: '',
  contact: '',
  consent: false,
}

export function validateForm(values: EventFormValues): ValidationErrors {
  const errors: ValidationErrors = {}

  const titleErr = validateTitle(values.title)
  if (titleErr) errors.title = titleErr

  const categoryErr = validateCategory(
    values.category || undefined
  )
  if (categoryErr) errors.category = categoryErr

  const formatErr = validateFormat(values.format || undefined)
  if (formatErr) errors.format = formatErr

  const cityErr = validateCity(values.city, values.format || undefined)
  if (cityErr) errors.city = cityErr

  const venueErr = validateVenueOrUrl(values.venueOrUrl)
  if (venueErr) errors.venueOrUrl = venueErr

  const startErr = validateStartsAt(values.startsAt)
  if (startErr) errors.startsAt = startErr

  const endErr = validateEndsAt(values.endsAt, values.startsAt)
  if (endErr) errors.endsAt = endErr

  const tzErr = !isValidTimeZone(values.timeZone)
    ? 'Invalid time zone.'
    : null
  if (tzErr) errors.timeZone = tzErr

  const descErr = validateDescription(values.description)
  if (descErr) errors.description = descErr

  const regErr = validateRegistrationUrl(values.registrationUrl)
  if (regErr) errors.registrationUrl = regErr

  const orgErr = validateOrganizerName(values.organizerName)
  if (orgErr) errors.organizerName = orgErr

  const contactErr = validateContact(values.contact)
  if (contactErr) errors.contact = contactErr

  const consentErr = validateConsent(values.consent)
  if (consentErr) errors.consent = consentErr

  return errors
}
