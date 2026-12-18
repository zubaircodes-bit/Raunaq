import { describe, it, expect } from 'vitest';
import {
  getReviewQueueItems,
  canReview,
  canApprove,
  canReject,
  canEdit,
  canRestore,
  getNextStatus,
  createReviewLogEntry,
  validateReviewAction,
  getReviewerActions,
  filterReviewLog,
  sortReviewLog,
} from '../../src/features/review/logic';
import type { Event, ReviewLog } from '../../src/types';

const makeEvent = (partial: Partial<Event>): Event => ({
  id: 'evt-1',
  title: 'Test Event',
  category: 'meetup',
  format: 'in_person',
  city: 'Lahore',
  venueOrUrl: 'Tech Hub',
  startsAt: '2026-12-25T10:00:00+05:00',
  endsAt: '2026-12-25T13:00:00+05:00',
  timeZone: 'Asia/Karachi',
  description: 'A test event',
  registrationUrl: null,
  isPaid: false,
  organizerId: 'org-1',
  status: 'approved',
  source: 'seed',
  featured: false,
  rejectionReason: null,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
  ...partial,
});

const makeReviewLog = (partial: Partial<ReviewLog>): ReviewLog => ({
  id: 'log-1',
  eventId: 'evt-1',
  reviewerId: 'reviewer-1',
  action: 'approved',
  note: 'Approved',
  createdAt: '2026-12-01T00:00:00Z',
  ...partial,
});

describe('review logic', () => {
  const events = [
    makeEvent({ id: 'evt-1', status: 'pending', createdAt: '2026-12-01T00:00:00Z' }),
    makeEvent({ id: 'evt-2', status: 'pending', createdAt: '2026-12-02T00:00:00Z' }),
    makeEvent({ id: 'evt-3', status: 'approved', createdAt: '2026-12-03T00:00:00Z' }),
    makeEvent({ id: 'evt-4', status: 'rejected', createdAt: '2026-12-04T00:00:00Z' }),
  ];

  const reviewLogs: ReviewLog[] = [
    makeReviewLog({ id: 'log-1', eventId: 'evt-1', action: 'approved', createdAt: '2026-12-01T00:00:00Z' }),
    makeReviewLog({ id: 'log-2', eventId: 'evt-2', action: 'rejected', createdAt: '2026-12-02T00:00:00Z' }),
    makeReviewLog({ id: 'log-3', eventId: 'evt-3', action: 'edited', createdAt: '2026-12-03T00:00:00Z' }),
    makeReviewLog({ id: 'log-4', eventId: 'evt-1', action: 'approved', createdAt: '2026-12-04T00:00:00Z' }),
  ];

  describe('getReviewQueueItems', () => {
    it('returns pending events sorted by submission time', () => {
      const queue = getReviewQueueItems(events);
      expect(queue).toHaveLength(2);
      expect(queue.map(q => q.id)).toEqual(['evt-1', 'evt-2']);
    });

    it('includes rejected events when requested', () => {
      const queue = getReviewQueueItems(events, true);
      expect(queue).toHaveLength(3);
      expect(queue.map(q => q.id)).toEqual(['evt-1', 'evt-2', 'evt-4']);
    });

    it('maps event fields correctly', () => {
      const queue = getReviewQueueItems(events);
      expect(queue[0]).toMatchObject({
        id: 'evt-1',
        title: 'Test Event',
        category: 'meetup',
        format: 'in_person',
        city: 'Lahore',
        organizerId: 'org-1',
        status: 'pending',
      });
    });
  });

  describe('permission checks', () => {
    it('canReview returns true for reviewer and admin', () => {
      expect(canReview('reviewer')).toBe(true);
      expect(canReview('admin')).toBe(true);
      expect(canReview('user')).toBe(false);
    });

    it('canApprove returns true for reviewer and admin', () => {
      expect(canApprove('reviewer')).toBe(true);
      expect(canApprove('admin')).toBe(true);
    });

    it('canReject returns true for reviewer and admin', () => {
      expect(canReject('reviewer')).toBe(true);
    });

    it('canEdit returns true for reviewer and admin', () => {
      expect(canEdit('reviewer')).toBe(true);
    });

    it('canRestore returns true for reviewer and admin', () => {
      expect(canRestore('reviewer')).toBe(true);
    });
  });

  describe('getNextStatus', () => {
    it('returns approved for approve action', () => {
      expect(getNextStatus('pending', 'approve')).toBe('approved');
    });

    it('returns rejected for reject action', () => {
      expect(getNextStatus('pending', 'reject')).toBe('rejected');
    });

    it('returns pending for edit action', () => {
      expect(getNextStatus('pending', 'edit')).toBe('pending');
    });

    it('returns pending for restore action', () => {
      expect(getNextStatus('rejected', 'restore')).toBe('pending');
    });
  });

  describe('createReviewLogEntry', () => {
    it('creates log entry with all fields', () => {
      const entry = createReviewLogEntry('evt-1', 'reviewer-1', 'approved', 'Looks good');
      expect(entry).toEqual({
        eventId: 'evt-1',
        reviewerId: 'reviewer-1',
        action: 'approved',
        note: 'Looks good',
      });
    });

    it('handles null note', () => {
      const entry = createReviewLogEntry('evt-1', 'reviewer-1', 'rejected', null);
      expect(entry.note).toBeNull();
    });
  });

  describe('validateReviewAction', () => {
    it('returns null for valid approve action', () => {
      const event = makeEvent({ status: 'pending' });
      expect(validateReviewAction(event, 'approve')).toBeNull();
    });

    it('returns null for valid reject action with reason', () => {
      const event = makeEvent({ status: 'pending' });
      expect(validateReviewAction(event, 'reject', 'Not relevant')).toBeNull();
    });

    it('returns error for reject without reason', () => {
      const event = makeEvent({ status: 'pending' });
      expect(validateReviewAction(event, 'reject')).toBe('Rejection reason is required');
    });

    it('returns error for approve on already approved event', () => {
      const event = makeEvent({ status: 'approved' });
      expect(validateReviewAction(event, 'approve')).toBe('Cannot modify an already approved event');
    });

    it('returns error for edit on rejected event', () => {
      const event = makeEvent({ status: 'rejected' });
      expect(validateReviewAction(event, 'edit')).toBe('Cannot edit a rejected event directly; restore first');
    });
  });

  describe('getReviewerActions', () => {
    it('returns no actions for user role', () => {
      expect(getReviewerActions(makeEvent({ status: 'pending' }), 'user')).toHaveLength(0);
    });

    it('returns approve, reject, edit for pending event', () => {
      const actions = getReviewerActions(makeEvent({ status: 'pending' }), 'reviewer');
      expect(actions.map(a => a.action)).toEqual(['approve', 'reject', 'edit']);
    });

    it('returns restore for rejected event', () => {
      const actions = getReviewerActions(makeEvent({ status: 'rejected' }), 'reviewer');
      expect(actions.map(a => a.action)).toEqual(['restore']);
    });

    it('returns edit for approved event', () => {
      const actions = getReviewerActions(makeEvent({ status: 'approved' }), 'reviewer');
      expect(actions.map(a => a.action)).toEqual(['edit']);
    });
  });

  describe('filterReviewLog', () => {
    it('filters by eventId', () => {
      const filtered = filterReviewLog(reviewLogs, { eventId: 'evt-1' });
      expect(filtered).toHaveLength(2);
      expect(filtered.every(l => l.eventId === 'evt-1')).toBe(true);
    });

    it('filters by action', () => {
      const filtered = filterReviewLog(reviewLogs, { action: 'rejected' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].action).toBe('rejected');
    });

    it('filters by date range', () => {
      const filtered = filterReviewLog(reviewLogs, { 
        startDate: '2026-12-02T00:00:00Z',
        endDate: '2026-12-03T23:59:59Z',
      });
      expect(filtered).toHaveLength(2);
    });

    it('returns all logs when no filters', () => {
      const filtered = filterReviewLog(reviewLogs, {});
      expect(filtered).toHaveLength(4);
    });
  });

  describe('sortReviewLog', () => {
    it('sorts descending by default', () => {
      const sorted = sortReviewLog(reviewLogs);
      expect(sorted.map(l => l.id)).toEqual(['log-4', 'log-3', 'log-2', 'log-1']);
    });

    it('sorts ascending when requested', () => {
      const sorted = sortReviewLog(reviewLogs, 'asc');
      expect(sorted.map(l => l.id)).toEqual(['log-1', 'log-2', 'log-3', 'log-4']);
    });
  });
});