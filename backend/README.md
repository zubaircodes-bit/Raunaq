# Raunaq Backend

PostgreSQL database schema, migrations, and seed data for the Raunaq events app.

## Schema Overview

### Tables
- **organizers** - Event organizer profiles
- **events** - Public event data (approved, pending, rejected)
- **organizer_contacts** - Private organizer contact info (admin/owner only)
- **submissions_private** - Private submission data (submitter contact, IP hash)
- **profiles** - User profiles with role (user, reviewer, admin)
- **saved_events** - User's saved events (many-to-many)
- **reminders** - User's event reminders (1d, 1h offsets)
- **reports** - User reports on events
- **review_log** - Audit trail for review actions

### Row Level Security (RLS)
All tables have RLS enabled with policies:
- **Events**: Anyone reads approved; submitter reads own pending/rejected; reviewers read all
- **Organizers**: Readable via approved events
- **Private tables**: Only owner, reviewers, admins
- **Profiles**: Users manage own; admins manage roles
- **Saved/Reminders**: Users manage own only
- **Reports**: Users create/read own; reviewers read all
- **Review log**: Reviewers only

## Running Migrations

### With Supabase (Recommended)
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your Supabase credentials
npm run seed
```

### With Local PostgreSQL
```bash
# Run migrations manually
psql -d raunaq -f migrations/001_initial_schema.sql
psql -d raunaq -f migrations/002_seed_data.sql
```

## Seed Data
The seed includes:
- 8 organizers across Pakistan
- 30 events (27 approved, 3 pending)
- All 6 categories: hackathon, competition, meetup, design, tech_talk, workshop
- Cities: Lahore, Karachi, Islamabad, Peshawar, Online
- Formats: in_person, online, hybrid
- 3 Urdu events with RTL support
- 3 pending submissions for review queue testing

## Development

### Adding a Migration
1. Create `migrations/003_description.sql`
2. Add to seed.js migration list
3. Test locally
4. Commit

### Testing RLS Policies
```sql
-- Test as anonymous user
SET ROLE anon;
SELECT * FROM events; -- Should only see approved

-- Test as authenticated user
SET ROLE authenticated;
SET request.jwt.claims.sub = 'user-uuid';
SELECT * FROM events WHERE created_by = auth.uid(); -- Should see own pending

-- Test as reviewer
SET request.jwt.claims.sub = 'reviewer-uuid';
SELECT * FROM events; -- Should see all
```