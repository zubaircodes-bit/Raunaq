# Raunaq

A mobile app for discovering tech and design events in Pakistan. Built with Expo, React Native, and TypeScript.

## Features

- **Browse** upcoming events with search and filters
- **Save** events and set reminders
- **Submit** events for review
- **Profile** with theme, notifications, and account settings
- **Event details** with calendar export and sharing
- **Offline support** with local caching
- **Light/Dark themes** with system preference detection

## Tech Stack

- **Framework**: Expo Router with React Native
- **Styling**: Custom theme system based on DESIGN.md
- **Fonts**: Anton (display), Barlow Condensed (body)
- **Storage**: AsyncStorage for offline caching
- **Notifications**: Expo Notifications for reminders
- **Testing**: Jest with React Native Testing Library

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli` (for builds)
- Android Studio / Xcode for native development

### Installation

```bash
# Clone and install
git clone <repo-url>
cd raunaq
npm install

# Start development server
npm run dev
```

### Running on Device

1. Install Expo Go on your phone
2. Run `npm run dev`
3. Scan QR code with Expo Go (Android) or Camera app (iOS)

### Building Preview

```bash
# Configure EAS
eas build:configure

# Build for Android
eas build --platform android --profile preview

# Build for iOS
eas build --platform ios --profile preview
```

## Project Structure

```
raunaq/
├── app/                    # Expo Router screens
│   ├── (tabs)/            # Tab screens
│   │   ├── index.tsx      # Browse
│   │   ├── saved.tsx      # Saved events
│   │   ├── submit.tsx     # Submit event
│   │   └── profile.tsx    # Profile
│   ├── event/[id].tsx     # Event detail
│   ├── +not-found.tsx     # 404 fallback
│   └── _layout.tsx        # Root layout
├── src/
│   ├── components/        # Reusable UI components
│   ├── features/          # Feature-specific logic
│   ├── data/              # API, cache, seed data
│   ├── lib/               # Shared utilities
│   │   ├── theme.ts       # Design tokens
│   │   ├── dates.ts       # Date formatting, ICS
│   │   ├── validation.ts  # Form validation
│   │   └── notifications.ts
│   ├── types/             # TypeScript types
│   ├── providers.tsx      # React contexts
│   └── hooks/             # Custom hooks
├── assets/                # Fonts, images
├── tests/                 # Unit and component tests
├── app.config.ts          # Expo config
└── tsconfig.json          # TypeScript config
```

## Design System

The app follows the bold, graphic style defined in [DESIGN.md](./DESIGN.md):

- **Colors**: Electric violet primary, signal orange alert, lemon yellow accent
- **Typography**: Anton for display, Barlow Condensed for body
- **Components**: Pill badges, date blocks, stat cards
- **Motion**: Count-up numbers, fade/slide transitions
- **Dark mode**: Deep violet base with preserved hues

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Expo dev server (mobile) / Vite dev server (web) |
| `npm run build` | Export for web |
| `npm run lint` | Run oxlint |
| `npm run test` | Run vitest tests |
| `npm run check` | Lint + typecheck + test |

### Web Version (Vite + React Router)

The web version runs on Vite with react-router-dom at `localhost:5173`.

| Route | Description |
|-------|-------------|
| `/` | Browse events with search, filters, and saved state |
| `/events/:id` | Event detail view |
| `/saved` | Saved events |
| `/submit` | Submit a new event (pending review) |
| `/review` | Review queue (passcode required: `raunaq2026`) |

**Reviewer access**: Navigate to `/review`, enter passcode `raunaq2026` and your name to access the moderation queue. Approve, reject, or restore pending submissions. Approved events appear on the browse page.

```bash
# Start web dev server
npm run dev

# Run tests
npm test

# Typecheck
npx tsc --noEmit

# Lint
npm run lint
```

## Environment Variables

Create `.env` file with:

```env
EXPO_PUBLIC_API_URL=https://api.raunaq.app
EXPO_PUBLIC_SUPABASE_URL=your-supabase-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Data Model

See [src/types/index.ts](./src/types/index.ts) for full TypeScript definitions.

Key entities:
- **Event**: Public event data (title, category, format, location, dates, etc.)
- **Organizer**: Event organizer profiles
- **Profile**: User preferences and role
- **SavedEvent**: User's saved events
- **Reminder**: User's event reminders

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

## Contributing

1. Create feature branch: `git checkout -b feat/feature-name`
2. Make changes with tests
3. Run `npm run check` before committing
4. Commit with conventional commits: `feat: add feature`
5. Push and create PR

## License

MIT - See LICENSE file for details.

---

**Note**: "Raunaq" name is unverified. Check app store and trademark availability before public release.