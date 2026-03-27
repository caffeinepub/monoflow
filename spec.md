# MonoFlow – Focus Layer for Life

## Current State
New project. Only scaffolded Motoko actor and empty frontend exist.

## Requested Changes (Diff)

### Add
- Splash screen with logo, app name, tagline (auto-advances 1.5s)
- Onboarding carousel (3 screens, first-run only, skippable, stored in localStorage)
- Home / Focus Stream screen: top bar, NOW card, upcoming cards list, empty state, FAB
- Focus Session full-screen modal with Date.now()-anchored countdown timer, pause/resume, done/give-up, reflection overlay, interrupted session recovery
- Lightning Capture bottom sheet: title input, tag chips, estimate chips, description toggle, priority selector, smart auto-tag, validation
- Today Planner section: Morning/Afternoon/Evening buckets, drag between buckets
- History screen: stats bar (done today, focused minutes, streak), grouped by date, expandable rows, micro-reflection insights, empty state
- Settings screen: theme toggle (light/dark/system), notifications, export/import JSON, Panic Delete, AI features toggle, privacy summary, version info
- Persistent bottom navigation (Home, History, Settings)
- Swipe gestures on cards: right → mark done (green fade), left → snooze modal
- Long-press drag-and-drop reorder
- Virtualized card list for >50 cards
- Session interrupted recovery banner on app load
- Toast notification system (auto-dismiss 3s)
- Dark/light/system theme support
- Motoko backend: stable storage for Cards, Sessions, UserPreferences; CRUD per authenticated principal

### Modify
- N/A (new project)

### Remove
- N/A

## Implementation Plan

### Backend (Motoko)
- Stable variables: `cards: [(Principal, [Card])]`, `sessions: [(Principal, [Session])]`, `prefs: [(Principal, UserPreferences)]`
- Use `HashMap` from stable entries on init
- Types: Card, Session, UserPreferences as described in spec
- Endpoints: createCard, updateCard, deleteCard, getCards, addSession, getSessions, getPreferences, updatePreferences, deleteAllData
- Auth: all ops keyed by `msg.caller`

### Frontend Architecture
- AppContext: cards, sessions, prefs, loading states, CRUD actions that write to localStorage first, then sync to canister async
- Router: Splash → Onboarding (first run) → Main (Home/History/Settings via bottom nav)
- Components:
  - SplashScreen
  - OnboardingCarousel
  - HomeScreen (FocusStream + TodayPlanner tabs)
  - FocusCard (swipeable, long-press reorder)
  - FocusSessionModal
  - CaptureSheet (bottom sheet)
  - HistoryScreen
  - SettingsScreen
  - BottomNav
  - Toast system
  - SnoozeModal
  - ReflectionOverlay
  - InterruptedSessionBanner
- Auto-tag: keyword map for Study/Work/Errand
- Smart sort: priority DESC + estimate ASC
- Streak: compute from sessions array
- Theme: CSS variables via data-theme attribute, system via matchMedia
