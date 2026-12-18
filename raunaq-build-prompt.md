# Raunaq: Full Build Prompt

You are building a complete prototype of **Raunaq**, a mobile-first web app for finding tech and design events in Pakistan. Work in small, well-defined steps. Commit to git after each milestone described in the "Git workflow" section. Do not skip milestones.

---

## 1. Product summary

**Name:** Raunaq. An Urdu word meaning liveliness or bustle. It describes what the app is for: finding where the energy is in Pakistan's tech and design scene.

**Problem:** Hackathons, competitions, meetups, and tech and design events in Pakistan are spread across many places: dev.events, GDG chapter pages, Luma, IxDF, Figma community pages, Devpost, university notice boards, WhatsApp groups, and government announcements. Students, junior developers, and designers miss events because there is no single list. Organizers struggle to reach people who would attend.

**Solution:** One mobile-first web app that lists upcoming events across Pakistan in one place. Events come from user and organizer submissions, which are reviewed before they go live. Users can browse, filter, save, and set reminders.

**Primary users:**

- Students in universities and colleges across Pakistan.
- Junior developers and early-career designers.
- Organizers of GDG chapters, hackathons, meetups, and communities.

**Focus:** Tech and design events for now. Build the category system so other categories can be added later without a rewrite.

**Out of scope for this version:**

- Payments of any kind, including paid featured spots. Include a `featured` flag in the data model, but no paid placement UI.
- Automated scraping of third-party platforms. Events enter through submissions only.
- A real production backend, real authentication, and real push notifications. Use a mock or local backend and in-app or browser notifications.
- Job posts, internships, and paid digests.

---

## 2. Target platform and tech

- **Frontend:** React with TypeScript, built with Vite. Use plain CSS modules or a single well-organized stylesheet. Do not add a heavy UI framework unless you explain why in the README.
- **Routing:** React Router.
- **State:** React context with a reducer, or Zustand if you prefer. Keep the state shape simple and documented.
- **Storage:** A mock data layer that reads from seed data and persists changes to `localStorage` so the prototype survives a page refresh. Wrap all storage access in a small module so it can be replaced with a real API later.
- **Testing:** Vitest and React Testing Library for unit and component tests. At least one test per screen and one test per reducer action.
- **Linting and formatting:** ESLint and Prettier with sensible defaults.
- **Node version:** Document the required Node version in the README.
- **Browser support:** Current versions of Chrome, Firefox, Safari, and Edge, plus mobile browsers.

Make the app installable as a PWA with a manifest and a basic service worker for offline viewing of already-loaded events. Keep this simple.

---

## 3. Visual design and language

- **Layout:** Mobile-first. Design for a 360px-wide screen first, then scale up. Use a bottom navigation bar on mobile and a top navigation on wider screens.
- **Theme:** Clean and minimal. Light mode is the default. Dark mode is derived from the light theme by inverting surfaces and adjusting contrast, not by picking a separate palette. Use CSS custom properties for every color so the theme can switch cleanly.
- **Typography:** One clear sans-serif family for body and headings. Use a system font stack as the fallback. Sizes should scale with the viewport.
- **Corners and spacing:** Rounded corners on cards and buttons. Use a consistent spacing scale, such as 4, 8, 12, 16, 24, and 32 pixels.
- **Icons:** Use a single icon set consistently. Do not mix icon styles.
- **Language:** The interface is in English. Event titles can be in English or Urdu. Support right-to-left text inside event descriptions when the text is in Urdu, using the `dir` attribute on the element that holds the text.
- **Accessibility:**
  - Color contrast must meet WCAG AA for text and interactive elements in both themes.
  - Every form field has a visible label, not only a placeholder.
  - All interactive elements are reachable by keyboard, with visible focus styles.
  - Use semantic HTML: `main`, `nav`, `header`, `article` for event cards, and proper heading levels.
  - Images need alt text. Decorative icons are hidden from screen readers.
  - Respect the reduced-motion preference.
- **Empty states:** Every list has a helpful empty state with a clear next action.
- **Loading and error states:** Show a skeleton or spinner while data loads, and a plain-language error with a retry button when something fails.

---

## 4. Information architecture

Routes:

| Route             | Screen            | Purpose                                                |
| ----------------- | ----------------- | ------------------------------------------------------ |
| `/`               | Browse            | Upcoming events list with search and filters           |
| `/events/:id`     | Event detail      | Full information for one event                         |
| `/saved`          | Saved events      | The user's saved list                                  |
| `/submit`         | Submit an event   | Form for new events                                    |
| `/organizers/:id` | Organizer profile | An organizer's upcoming events                         |
| `/admin`          | Review queue      | Approve, edit, or reject submissions                   |
| `/settings`       | Settings          | Theme choice, notification preferences, and data reset |
| `*`               | Not found         | Friendly page with a link back to Browse               |

The bottom navigation on mobile shows: Browse, Saved, Submit, Settings. The Admin route is reachable from Settings behind a simple local "reviewer mode" toggle. This is not real security; say so in the README.

---

## 5. Features in detail

### 5.1 Browse (home)

- Show upcoming events sorted by start date, soonest first. Past events are hidden by default, with a toggle to show them.
- Each event card shows: title, date and time in the viewer's local time zone, city, format (Online or In-person), category tag, organizer name, and a save button.
- Show a count of results above the list.
- Infinite scroll is not required. Use pagination or a "Load more" button with 12 events per page.
- The save button toggles saved state with immediate visual feedback.

### 5.2 Search

- A search field at the top of Browse.
- Search matches title, organizer name, city, and category, case-insensitive.
- Debounce input by about 250 milliseconds.
- Search results update the same list. Show "No events match your search" with a button to clear the search.

### 5.3 Filters

- Filters: city (Lahore, Karachi, Islamabad, Other Pakistani cities, Online), category (Hackathon, Competition, Meetup, Design, Tech Talk, Workshop), format (Online, In-person, Hybrid), date range (This week, This month, Custom), and price (Free, Paid, Any).
- On mobile, filters open in a bottom sheet. On desktop, they show in a side panel.
- Active filters appear as removable chips above the list.
- Filter state is stored in the URL query string so a filtered view can be shared or bookmarked.
- A "Clear all" action resets every filter.

### 5.4 Event detail

- Shows: title, full description (with line breaks preserved), date and time with the time zone displayed explicitly, venue or online link, registration link (opens in a new tab with `rel="noopener noreferrer"`), organizer name linked to the organizer profile, category, format, and status badge if the viewer is a reviewer.
- Actions: save or unsave, set a reminder, add to calendar (generate a standard `.ics` file), and share (copy the link to clipboard).
- If the event has already passed, show a "This event has ended" notice and hide reminder controls.
- If the event is pending, show a "Pending review" notice only to reviewers.

### 5.5 Submit an event

- Form fields:
  - Title (required, 5 to 120 characters)
  - Category (required, one of the defined categories)
  - Format (required: Online, In-person, or Hybrid)
  - City (required when format is In-person or Hybrid)
  - Venue or online link (required)
  - Start date and time (required, must be in the future)
  - End date and time (optional, must be after start)
  - Time zone (defaults to Asia/Karachi, editable)
  - Description (required, 40 to 2000 characters)
  - Registration link (optional, must be a valid URL)
  - Organizer name (required)
  - Contact email or phone (required, kept private, never shown publicly)
  - Consent checkbox: "I confirm this event is real and I am allowed to share it." Required.
- Validation happens on blur and on submit. Show errors next to the relevant field, in plain language.
- On submit, the event is saved with status `pending` and a confirmation screen tells the user it will appear after review.
- The form saves a draft to `localStorage` so a partly completed form survives a refresh. Clear the draft after successful submission.
- Do not let the form expose contact details publicly anywhere.

### 5.6 Review queue (admin)

- Lists pending submissions, oldest first, with title, organizer, date, and submitted time.
- Each item can be opened to see the full submission, including the private contact field.
- Actions: Approve (status becomes `approved` and the event appears publicly), Edit (opens the form pre-filled; saving an edit sends the event back to `pending`), Reject (requires a short reason, stored with the record, status becomes `rejected`).
- Show the count of pending items in the navigation.
- Rejected items can be restored to pending from a "Rejected" tab.
- Log every review action with a timestamp and reviewer name (the name can be a text field in reviewer mode).

### 5.7 Reminders

- From an event detail page, a user can set a reminder for one day before and one hour before the start time.
- Reminders are stored in the user's local data.
- While the app is open, check every minute whether a reminder is due and show an in-app notification. If the browser grants permission, also show a browser notification.
- Show a list of upcoming reminders under Saved.
- Reminders for events that have passed are removed automatically.
- Explain in the UI that reminders only work while the app or browser is open in this prototype.

### 5.8 Saved events

- A list of saved events, sorted by start date.
- Each saved item shows whether a reminder is set.
- Remove saved events from this list.
- Empty state: explain how to save an event and link to Browse.

### 5.9 Organizer profile

- Shows the organizer's name, a short bio field, and their approved upcoming events.
- The organizer's contact details are never shown.
- If an organizer has no upcoming events, show a message that says so.

### 5.10 Settings

- Theme: Light, Dark, or Match system.
- Notification preference: in-app only, or in-app and browser.
- Reviewer mode toggle, with a note that it is for local testing.
- Reset local data, with a confirmation step.

---

## 6. Data model

Define these TypeScript types in a single `types` module.

```ts
type EventFormat = 'online' | 'in_person' | 'hybrid';
type EventCategory = 'hackathon' | 'competition' | 'meetup' | 'design' | 'tech_talk' | 'workshop';
type EventStatus = 'pending' | 'approved' | 'rejected';
type EventSource = 'submission' | 'seed';

interface Event {
  id: string;
  title: string;
  category: EventCategory;
  format: EventFormat;
  city: string | null; // required for in_person and hybrid
  venueOrUrl: string;
  startsAt: string; // ISO 8601 with offset
  endsAt: string | null;
  timeZone: string; // IANA name, e.g. "Asia/Karachi"
  description: string;
  registrationUrl: string | null;
  isPaid: boolean;
  organizerId: string;
  status: EventStatus;
  source: EventSource;
  featured: boolean; // stored for later; no paid UI in this version
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Organizer {
  id: string;
  name: string;
  bio: string;
  contactEmail: string; // private; never rendered publicly
}

interface Submission {
  eventId: string; // a submission is an Event with status pending
  submitterContact: string; // private
  consentGiven: boolean;
}

interface UserState {
  savedEventIds: string[];
  reminders: { eventId: string; offsets: ('1d' | '1h')[] }[];
  theme: 'light' | 'dark' | 'system';
  notifications: 'in_app' | 'in_app_and_browser';
  reviewerMode: boolean;
  reviewerName: string;
}

interface ReviewLogEntry {
  id: string;
  eventId: string;
  action: 'approved' | 'edited' | 'rejected' | 'restored';
  reviewer: string;
  at: string;
  note: string | null;
}
```

Store the private fields (`contactEmail`, `submitterContact`) in a separate storage key from public event data, so the public data can be reasoned about separately. Document this in the README.

---

## 7. Seed data

Create at least 20 realistic sample events. Use fictional organizers and venues. Do not copy real event titles, real organizer names, or real URLs. Use `example.com` for all URLs.

Spread them across:

- Lahore, Karachi, Islamabad, and online.
- All six categories.
- Free and paid.
- Past, upcoming this week, and upcoming later in the month.
- At least three in Urdu-language titles or descriptions, with the correct `dir` attribute.
- At least two with the status `pending`, so the review queue has content.

Seed data lives in one file, clearly labelled as placeholder data for the prototype.

---

## 8. Architecture and code organization

```
src/
  app/                 App shell, routing, providers
  components/          Reusable UI: EventCard, FilterSheet, Chip, Button, EmptyState
  features/
    browse/            Browse page, search, filters
    event/             Event detail, reminders, add to calendar
    saved/             Saved list
    submit/            Submission form and validation
    admin/             Review queue
    organizer/         Organizer profile
    settings/          Settings page
  data/
    seed.ts            Placeholder events and organizers
    store.ts           Persistence layer (localStorage now, API later)
    selectors.ts       Filtering, sorting, and search logic
  lib/
    dates.ts           Time zone handling, formatting, ics generation
    validation.ts      Form validation rules
    notifications.ts   Reminder checks and notification helpers
  types/
    index.ts
  styles/
    tokens.css         Color, spacing, and type tokens for both themes
    global.css
tests/
README.md
```

Keep pure logic (filtering, sorting, validation, date formatting, ics generation) in `lib/` and `data/selectors.ts` so it can be tested without rendering.

---

## 9. Testing requirements

- **Unit tests** for:
  - Validation rules, including edge cases: title length boundaries, end date before start, past start date, invalid URL, missing city for in-person events.
  - Date handling across time zones, including a viewer in a different time zone than the event.
  - Search and filter logic, including combinations and empty results.
  - Sorting by date with mixed past and future events.
  - Reminder scheduling logic, including removal of reminders for passed events.
  - ICS file generation with valid output.
  - Reducer actions for save, unsave, reminder add and remove, submission, approve, reject, and edit.
- **Component tests** for:
  - Browse renders the correct count and cards.
  - Submit form shows validation errors and blocks invalid submission.
  - Admin approve moves an item out of the queue and makes it visible in Browse.
  - Saving an event updates the Saved screen.
- **Accessibility checks:** Run an automated accessibility check such as axe on the main screens and fix any serious issues.
- Tests must pass before any milestone commit that changes code.

---

## 10. Git workflow (required)

Set up the repository at the start and commit as you go. This is a hard requirement for the competition.

**Setup**

1. Run `git init` in the project folder if no repository exists.
2. Create a `.gitignore` that excludes `node_modules`, `dist`, `.env` files, and editor folders.
3. Make the first commit with the scaffolding only: `chore: initial project scaffold`.
4. Create a `main` branch as the stable branch. Do feature work on short-lived branches named by feature, for example `feat/browse`, `feat/submit-form`, `feat/admin-queue`.

**When to commit**
Commit after each of these milestones, at minimum:

1. Project scaffold, tooling, and tokens.
2. Types and seed data.
3. Data store and selectors, with tests.
4. Browse page with search and filters, with tests.
5. Event detail, save, and add to calendar, with tests.
6. Submission form and validation, with tests.
7. Admin review queue, with tests.
8. Reminders and in-app notifications, with tests.
9. Saved events and organizer profile.
10. Settings, theme switching, and dark mode.
11. Accessibility fixes and PWA manifest.
12. README and final polish.

Also commit whenever a meaningful change is complete and the tests pass. Do not wait until the end of the project to commit.

**Commit rules**

- Each commit must leave the app in a working state: it builds and the tests pass.
- Use Conventional Commits: `feat:`, `fix:`, `test:`, `chore:`, `docs:`, `refactor:`, `style:`.
- Keep the subject line under 72 characters, in the imperative mood. Example: `feat: add search with debounced input`.
- Add a short body when the change is not obvious from the subject. Explain why, not only what.
- One logical change per commit. Do not mix a refactor with a feature.
- Never commit secrets, API keys, real contact details, or `.env` files.
- Before each commit, run the linter, the formatter, and the test suite.

**Merging**

- Merge feature branches into `main` only when the tests pass and the feature works in the browser.
- Use `git merge --no-ff` so the feature history stays visible.
- Tag the final state as `v0.1.0-banao-express`.

**Report**
After each commit, print the commit hash and subject so progress can be tracked.

---

## 11. Documentation

Write a `README.md` with:

- What Raunaq is, in two sentences.
- How to install, run, test, and build.
- Required Node version.
- Project structure overview.
- How seed data works and how to replace it.
- How the review queue works and its limits (reviewer mode is local and not secure).
- How private fields are kept separate from public data.
- Known limitations.
- What comes next: real backend, authentication, real notifications, featured-spot payments, source feeds, and additional categories.
- A short note on the name: "Raunaq" has not been checked against app stores or trademark registries. Verify before public launch.

Also write a `CHANGELOG.md` with one entry per milestone.

---

## 12. Quality bar and what to avoid

- No placeholder text left in the UI, such as "Lorem ipsum" or "TODO."
- No console errors or warnings in the production build.
- No hard-coded real organizer names, phone numbers, or emails.
- No external tracking scripts, analytics, or third-party fonts loaded at runtime in this version.
- No dead buttons. Every control does something or is hidden.
- Keep components small. If a component passes more than about six props, consider splitting it.
- Do not invent APIs or libraries. If something is unclear, make a reasonable choice, document it in the README, and continue.

---

## 13. Deliverable checklist

Before you finish, confirm:

- [ ] The app builds with a single command and runs locally.
- [ ] All screens in section 4 exist and work on a 360px-wide viewport and on desktop.
- [ ] Light and dark themes both meet contrast requirements.
- [ ] Search, filters, save, reminders, submission, and review all work end to end.
- [ ] Tests pass, and the test count is reported in the README.
- [ ] The git history has the milestone commits listed in section 10.
- [ ] The README and CHANGELOG are complete.
- [ ] No secrets or real personal data are in the repository.

When you finish, reply with a short summary: what works, what doesn't, the test results, the final commit hash, and the list of known gaps.
