import type { Event, EventStatus, ReviewAction, ReviewLog, UserRole } from '../../types';

export interface ReviewQueueItem {
  id: string;
  title: string;
  category: string;
  format: string;
  city: string | null;
  organizerId: string;
  submittedAt: string;
  submitterContact: string;
  status: EventStatus;
}

export interface ReviewActionResult {
  success: boolean;
  event?: Event;
  error?: string;
}

export function getReviewQueueItems(
  events: Event[],
  includeRejected: boolean = false,
  contacts?: Record<string, string>
): ReviewQueueItem[] {
  const statuses: EventStatus[] = includeRejected ? ['pending', 'rejected'] : ['pending'];
  
  return events
    .filter(e => statuses.includes(e.status))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map(e => ({
      id: e.id,
      title: e.title,
      category: e.category,
      format: e.format,
      city: e.city,
      organizerId: e.organizerId,
      submittedAt: e.createdAt,
      submitterContact: contacts?.[e.id] ?? '',
      status: e.status,
    }));
}

export function canReview(userRole: UserRole): boolean {
  return userRole === 'reviewer' || userRole === 'admin';
}

export function canApprove(userRole: UserRole): boolean {
  return userRole === 'reviewer' || userRole === 'admin';
}

export function canReject(userRole: UserRole): boolean {
  return userRole === 'reviewer' || userRole === 'admin';
}

export function canEdit(userRole: UserRole): boolean {
  return userRole === 'reviewer' || userRole === 'admin';
}

export function canRestore(userRole: UserRole): boolean {
  return userRole === 'reviewer' || userRole === 'admin';
}

export function getNextStatus(currentStatus: EventStatus, action: 'approve' | 'reject' | 'edit' | 'restore'): EventStatus {
  switch (action) {
    case 'approve':
      return 'approved';
    case 'reject':
      return 'rejected';
    case 'edit':
      return 'pending';
    case 'restore':
      return 'pending';
    default:
      return currentStatus;
  }
}

export function createReviewLogEntry(
  eventId: string,
  reviewerId: string,
  action: ReviewAction,
  note: string | null
): Omit<ReviewLog, 'id' | 'createdAt'> {
  return {
    eventId,
    reviewerId,
    action,
    note,
  };
}

export function validateReviewAction(
  event: Event,
  action: 'approve' | 'reject' | 'edit',
  rejectionReason?: string
): string | null {
  if (event.status === 'approved' && action !== 'edit') {
    return 'Cannot modify an already approved event';
  }
  
  if (action === 'reject' && !rejectionReason) {
    return 'Rejection reason is required';
  }
  
  if (action === 'edit' && event.status === 'rejected') {
    return 'Cannot edit a rejected event directly; restore first';
  }
  
  return null;
}

export function getReviewerActions(event: Event, userRole: UserRole): Array<{ action: string; label: string }> {
  const actions: Array<{ action: string; label: string }> = [];
  
  if (!canReview(userRole)) return actions;
  
  if (event.status === 'pending') {
    actions.push({ action: 'approve', label: 'Approve' });
    actions.push({ action: 'reject', label: 'Reject' });
    actions.push({ action: 'edit', label: 'Edit' });
  }
  
  if (event.status === 'rejected') {
    actions.push({ action: 'restore', label: 'Restore' });
  }
  
  if (event.status === 'approved') {
    actions.push({ action: 'edit', label: 'Edit' });
  }
  
  return actions;
}

export function filterReviewLog(
  logs: ReviewLog[],
  filters: {
    eventId?: string;
    reviewerId?: string;
    action?: ReviewAction;
    startDate?: string;
    endDate?: string;
  }
): ReviewLog[] {
  return logs.filter(log => {
    if (filters.eventId && log.eventId !== filters.eventId) return false;
    if (filters.reviewerId && log.reviewerId !== filters.reviewerId) return false;
    if (filters.action && log.action !== filters.action) return false;
    if (filters.startDate && new Date(log.createdAt) < new Date(filters.startDate)) return false;
    if (filters.endDate && new Date(log.createdAt) > new Date(filters.endDate)) return false;
    return true;
  });
}

export function sortReviewLog(logs: ReviewLog[], order: 'asc' | 'desc' = 'desc'): ReviewLog[] {
  return [...logs].sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime();
    const timeB = new Date(b.createdAt).getTime();
    return order === 'asc' ? timeA - timeB : timeB - timeA;
  });
}