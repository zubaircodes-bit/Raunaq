import express from 'express';
import cors from 'cors';
import crypto from 'crypto';

const app = express();
app.use(cors());
app.use(express.json());

// In-memory storage
const profiles = new Map(); // id -> { id, email, displayName, role, blocked, blockReason, createdAt }
const sessions = new Map(); // sessionId -> { userId, createdAt }
const authCodes = new Map(); // email -> { code, expiresAt, attempts }
const events = new Map(); // id -> event
const submissionsPrivate = new Map(); // eventId -> { submitterContact, consentGiven, createdAt }
const savedEvents = new Map(); // userId -> Set(eventId)
const reminders = new Map(); // userId -> [{ eventId, offset, createdAt }]
const reviewLog = []; // [{ id, eventId, reviewerId, action, note, createdAt }]

// Initialize with seed events
function initSeedEvents() {
  const now = new Date();
  const addDays = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString();
  
  const seedEvents = [
    {
      id: 'evt-1',
      title: 'GDG DevFest Lahore 2025',
      category: 'tech_talk',
      format: 'in_person',
      city: 'Lahore',
      venueOrUrl: 'Arfa Software Technology Park, Lahore',
      startsAt: addDays(7),
      endsAt: addDays(7),
      timeZone: 'Asia/Karachi',
      description: 'Join us for the biggest developer festival in Lahore! DevFest brings together developers from across Pakistan for a day of technical talks, workshops, and networking.',
      registrationUrl: 'https://devfest-lahore-2025.example.com',
      isPaid: false,
      organizerId: 'org-gdg-lahore',
      organizerName: 'GDG Lahore',
      status: 'approved',
      source: 'seed',
      featured: true,
      rejectionReason: null,
      createdAt: '2024-11-01T00:00:00Z',
      updatedAt: '2024-11-01T00:00:00Z',
      createdBy: null,
    },
    {
      id: 'evt-2',
      title: 'Karachi AI Hackathon 2025',
      category: 'hackathon',
      format: 'hybrid',
      city: 'Karachi',
      venueOrUrl: 'National Incubation Center, Karachi / Online',
      startsAt: addDays(14),
      endsAt: addDays(16),
      timeZone: 'Asia/Karachi',
      description: '48-hour hackathon focused on AI solutions for local challenges. Build with LLMs, computer vision, and ML. Prizes worth $10,000.',
      registrationUrl: 'https://ai-hackathon-khi.example.com',
      isPaid: false,
      organizerId: 'org-hackpakistan',
      organizerName: 'HackPakistan',
      status: 'approved',
      source: 'seed',
      featured: true,
      rejectionReason: null,
      createdAt: '2024-11-05T00:00:00Z',
      updatedAt: '2024-11-05T00:00:00Z',
      createdBy: null,
    },
    {
      id: 'evt-3',
      title: 'Islamabad UX Design Workshop',
      category: 'workshop',
      format: 'in_person',
      city: 'Islamabad',
      venueOrUrl: 'National University of Sciences and Technology (NUST)',
      startsAt: addDays(3),
      endsAt: addDays(3),
      timeZone: 'Asia/Karachi',
      description: 'Hands-on workshop covering user research, wireframing, prototyping, and usability testing. Led by senior designers from DesignX Pakistan.',
      registrationUrl: 'https://ux-workshop-isb.example.com',
      isPaid: true,
      organizerId: 'org-designx',
      organizerName: 'DesignX Pakistan',
      status: 'approved',
      source: 'seed',
      featured: false,
      rejectionReason: null,
      createdAt: '2024-11-10T00:00:00Z',
      updatedAt: '2024-11-10T00:00:00Z',
      createdBy: null,
    },
    {
      id: 'evt-4',
      title: 'Flutter Meetup: State Management Deep Dive',
      category: 'meetup',
      format: 'online',
      city: null,
      venueOrUrl: 'https://meet.google.com/flutter-meetup-pk',
      startsAt: addDays(2),
      endsAt: addDays(2),
      timeZone: 'Asia/Karachi',
      description: 'Monthly Flutter meetup focusing on state management patterns: Provider, Riverpod, Bloc, and Cubit. Live coding session comparing approaches.',
      registrationUrl: 'https://flutter-meetup-pk.example.com',
      isPaid: false,
      organizerId: 'org-gdg-lahore',
      organizerName: 'GDG Lahore',
      status: 'approved',
      source: 'seed',
      featured: false,
      rejectionReason: null,
      createdAt: '2024-11-12T00:00:00Z',
      updatedAt: '2024-11-12T00:00:00Z',
      createdBy: null,
    },
    {
      id: 'evt-5',
      title: 'Peshawar Tech Talk: Cloud Native Development',
      category: 'tech_talk',
      format: 'in_person',
      city: 'Peshawar',
      venueOrUrl: 'University of Engineering & Technology, Peshawar',
      startsAt: addDays(10),
      endsAt: addDays(10),
      timeZone: 'Asia/Karachi',
      description: 'Tech talk on building cloud-native applications with Kubernetes, Docker, and serverless.',
      registrationUrl: 'https://cloud-native-peshawar.example.com',
      isPaid: false,
      organizerId: 'org-gdg-islamabad',
      organizerName: 'GDG Islamabad',
      status: 'approved',
      source: 'seed',
      featured: false,
      rejectionReason: null,
      createdAt: '2024-11-15T00:00:00Z',
      updatedAt: '2024-11-15T00:00:00Z',
      createdBy: null,
    },
  ];

  for (const e of seedEvents) {
    events.set(e.id, e);
  }
}

// Initialize seed data
initSeedEvents();

// Utility functions
function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateSessionId() {
  return crypto.randomBytes(32).toString('hex');
}

function getUserFromSession(sessionId) {
  if (!sessionId) return null;
  const session = sessions.get(sessionId);
  if (!session) return null;
  const profile = profiles.get(session.userId);
  return profile || null;
}

function isAdmin(profile) {
  return profile && profile.role === 'admin';
}

function isReviewer(profile) {
  return profile && (profile.role === 'reviewer' || profile.role === 'admin');
}

function canViewEvent(event, profile) {
  if (event.status === 'approved') return true;
  if (!profile) return false;
  if (event.createdBy === profile.id) return true;
  if (isReviewer(profile)) return true;
  return false;
}

function getProfileByEmail(email) {
  for (const p of profiles.values()) {
    if (p.email === email) return p;
  }
  return null;
}

// Auth endpoints
app.post('/api/auth/signin', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email required' });
  }

  const profile = getProfileByEmail(email);
  if (profile && profile.blocked) {
    return res.status(403).json({ error: 'Account is blocked', blockReason: profile.blockReason });
  }

  const code = generateCode();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes
  authCodes.set(email, { code, expiresAt, attempts: 0 });

  // In a real app, send email here. For demo, log to console.
  console.log(`[AUTH] Code for ${email}: ${code}`);

  res.json({ success: true, message: 'Code sent (check console in dev)' });
});

app.post('/api/auth/verify', (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Email and code required' });
  }

  const stored = authCodes.get(email);
  if (!stored) {
    return res.status(400).json({ error: 'No code found for this email' });
  }

  if (Date.now() > stored.expiresAt) {
    authCodes.delete(email);
    return res.status(400).json({ error: 'Code expired' });
  }

  if (stored.attempts >= 5) {
    authCodes.delete(email);
    return res.status(400).json({ error: 'Too many attempts, request a new code' });
  }

  if (stored.code !== code) {
    stored.attempts++;
    return res.status(400).json({ error: 'Invalid code' });
  }

  // Code valid - create session
  authCodes.delete(email);
  let profile = getProfileByEmail(email);
  if (!profile) {
    // Create new user
    profile = {
      id: crypto.randomUUID(),
      email,
      displayName: email.split('@')[0],
      role: 'user',
      blocked: false,
      blockReason: null,
      createdAt: new Date().toISOString(),
    };
    profiles.set(profile.id, profile);
  }

  const sessionId = generateSessionId();
  sessions.set(sessionId, { userId: profile.id, createdAt: Date.now() });

  res.json({ success: true, sessionId, user: profile });
});

app.post('/api/auth/signout', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  if (sessionId) {
    sessions.delete(sessionId);
  }
  res.json({ success: true });
});

app.get('/api/auth/me', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  if (!profile) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json({ user: profile });
});

// Events endpoints
app.get('/api/events', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  const allEvents = Array.from(events.values())
    .filter(e => canViewEvent(e, profile))
    .map(e => {
      const event = { ...e };
      // Only include private contact for submitter or admin
      if (profile && (event.createdBy === profile.id || isAdmin(profile))) {
        const privateData = submissionsPrivate.get(event.id);
        if (privateData) {
          event.submitterContact = privateData.submitterContact;
        }
      } else {
        event.submitterContact = null;
      }
      return event;
    })
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  
  res.json({ events: allEvents });
});

app.get('/api/events/:id', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  const event = events.get(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  
  if (!canViewEvent(event, profile)) {
    return res.status(404).json({ error: 'Event not found' });
  }
  
  const result = { ...event };
  if (profile && (event.createdBy === profile.id || isAdmin(profile))) {
    const privateData = submissionsPrivate.get(event.id);
    if (privateData) {
      result.submitterContact = privateData.submitterContact;
    }
  }
  
  res.json({ event: result });
});

app.post('/api/events', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  if (profile.blocked) {
    return res.status(403).json({ error: 'Account is blocked', blockReason: profile.blockReason });
  }

  // Check rate limit: 5 submissions per day
  const today = new Date().toISOString().split('T')[0];
  const userEvents = Array.from(events.values())
    .filter(e => e.createdBy === profile.id && e.source === 'submission' && e.createdAt.startsWith(today));
  
  if (userEvents.length >= 5) {
    return res.status(429).json({ error: 'Daily submission limit reached (5 per day)' });
  }

  const data = req.body;
  
  // Validation
  const errors = validateEvent(data);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Validation failed', errors });
  }

  const eventId = `evt-${Date.now()}`;
  const now = new Date().toISOString();
  
  const event = {
    id: eventId,
    title: data.title,
    category: data.category,
    format: data.format,
    city: data.format === 'online' ? null : data.city,
    venueOrUrl: data.venueOrUrl,
    startsAt: data.startsAt,
    endsAt: data.endsAt || null,
    timeZone: data.timeZone || 'Asia/Karachi',
    description: data.description,
    registrationUrl: data.registrationUrl || null,
    isPaid: false,
    organizerId: profile.id,
    organizerName: profile.displayName,
    status: 'pending',
    source: 'submission',
    featured: false,
    rejectionReason: null,
    createdAt: now,
    updatedAt: now,
    createdBy: profile.id,
  };

  events.set(eventId, event);
  
  // Store private contact
  submissionsPrivate.set(eventId, {
    submitterContact: data.contact,
    consentGiven: data.consent,
    createdAt: now,
  });

  // Add review log entry
  reviewLog.push({
    id: crypto.randomUUID(),
    eventId,
    reviewerId: 'system',
    action: 'submitted',
    note: 'Event submitted for review',
    createdAt: now,
  });

  res.status(201).json({ event });
});

app.patch('/api/events/:id', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  if (!isReviewer(profile)) {
    return res.status(403).json({ error: 'Reviewer or admin role required' });
  }

  const event = events.get(req.params.id);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }

  const { status, rejectionReason } = req.body;
  
  if (status === 'approved') {
    event.status = 'approved';
    event.rejectionReason = null;
  } else if (status === 'rejected') {
    if (!rejectionReason) {
      return res.status(400).json({ error: 'Rejection reason required' });
    }
    event.status = 'rejected';
    event.rejectionReason = rejectionReason;
  } else if (status === 'pending') {
    event.status = 'pending';
    event.rejectionReason = null;
  } else {
    return res.status(400).json({ error: 'Invalid status' });
  }

  event.updatedAt = new Date().toISOString();
  events.set(event.id, event);

  // Audit log
  reviewLog.push({
    id: crypto.randomUUID(),
    eventId: event.id,
    reviewerId: profile.id,
    action: status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'restored',
    note: rejectionReason || null,
    createdAt: event.updatedAt,
  });

  res.json({ event });
});

// Saved events
app.get('/api/saved', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const userSaved = savedEvents.get(profile.id) || new Set();
  res.json({ savedEventIds: Array.from(userSaved) });
});

app.post('/api/saved', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { eventId } = req.body;
  if (!eventId) {
    return res.status(400).json({ error: 'Event ID required' });
  }

  let userSaved = savedEvents.get(profile.id);
  if (!userSaved) {
    userSaved = new Set();
    savedEvents.set(profile.id, userSaved);
  }
  userSaved.add(eventId);
  
  res.json({ success: true });
});

app.delete('/api/saved/:eventId', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const userSaved = savedEvents.get(profile.id);
  if (userSaved) {
    userSaved.delete(req.params.eventId);
  }
  
  res.json({ success: true });
});

// Reminders
app.get('/api/reminders', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const userReminders = reminders.get(profile.id) || [];
  res.json({ reminders: userReminders });
});

app.post('/api/reminders', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { eventId, offset } = req.body;
  if (!eventId || !offset) {
    return res.status(400).json({ error: 'Event ID and offset required' });
  }

  let userReminders = reminders.get(profile.id);
  if (!userReminders) {
    userReminders = [];
    reminders.set(profile.id, userReminders);
  }

  const existing = userReminders.find(r => r.eventId === eventId);
  if (existing) {
    if (!existing.offsets.includes(offset)) {
      existing.offsets.push(offset);
    }
  } else {
    userReminders.push({ eventId, offsets: [offset], createdAt: new Date().toISOString() });
  }
  
  res.json({ success: true });
});

app.delete('/api/reminders', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const { eventId, offset } = req.body;
  const userReminders = reminders.get(profile.id);
  if (userReminders) {
    const idx = userReminders.findIndex(r => r.eventId === eventId);
    if (idx >= 0) {
      if (offset) {
        userReminders[idx].offsets = userReminders[idx].offsets.filter(o => o !== offset);
        if (userReminders[idx].offsets.length === 0) {
          userReminders.splice(idx, 1);
        }
      } else {
        userReminders.splice(idx, 1);
      }
    }
  }
  
  res.json({ success: true });
});

// Admin endpoints
app.get('/api/admin/profiles', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile || !isAdmin(profile)) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const allProfiles = Array.from(profiles.values()).map(p => ({
    id: p.id,
    email: p.email,
    displayName: p.displayName,
    role: p.role,
    blocked: p.blocked,
    blockReason: p.blockReason,
    createdAt: p.createdAt,
  }));
  
  res.json({ profiles: allProfiles });
});

app.patch('/api/admin/profiles/:id', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const admin = getUserFromSession(sessionId);
  
  if (!admin || !isAdmin(admin)) {
    return res.status(403).json({ error: 'Admin access required' });
  }

  const targetProfile = profiles.get(req.params.id);
  if (!targetProfile) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  const { role, blocked, blockReason } = req.body;
  
  if (role) {
    if (!['user', 'reviewer', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }
    targetProfile.role = role;
  }
  
  if (blocked !== undefined) {
    targetProfile.blocked = blocked;
    if (blocked && !blockReason) {
      return res.status(400).json({ error: 'Block reason required' });
    }
    targetProfile.blockReason = blockReason || null;
  }
  
  profiles.set(targetProfile.id, targetProfile);
  res.json({ profile: targetProfile });
});

app.get('/api/admin/review-log', (req, res) => {
  const sessionId = req.headers['x-session-id'];
  const profile = getUserFromSession(sessionId);
  
  if (!profile || !isReviewer(profile)) {
    return res.status(403).json({ error: 'Reviewer or admin access required' });
  }

  res.json({ log: reviewLog.slice().reverse() });
});

// Validation
function validateEvent(data) {
  const errors = {};
  
  if (!data.title || data.title.length < 5 || data.title.length > 120) {
    errors.title = 'Title must be 5-120 characters';
  }
  
  if (!data.category || !['hackathon', 'competition', 'meetup', 'design', 'tech_talk', 'workshop'].includes(data.category)) {
    errors.category = 'Valid category required';
  }
  
  if (!data.format || !['online', 'in_person', 'hybrid'].includes(data.format)) {
    errors.format = 'Valid format required';
  }
  
  if (data.format !== 'online' && (!data.city || data.city.trim().length === 0)) {
    errors.city = 'City required for in-person events';
  }
  
  if (!data.venueOrUrl || data.venueOrUrl.trim().length === 0) {
    errors.venueOrUrl = 'Venue or link required';
  }
  
  if (!data.startsAt) {
    errors.startsAt = 'Start date required';
  } else if (new Date(data.startsAt) <= new Date()) {
    errors.startsAt = 'Start date must be in the future';
  }
  
  if (data.endsAt && new Date(data.endsAt) <= new Date(data.startsAt)) {
    errors.endsAt = 'End date must be after start date';
  }
  
  if (!data.description || data.description.length < 40 || data.description.length > 2000) {
    errors.description = 'Description must be 40-2000 characters';
  }
  
  if (!data.consent) {
    errors.consent = 'Must confirm event is real and you can share it';
  }
  
  return errors;
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});