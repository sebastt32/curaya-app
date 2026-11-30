# CuraYa — Mobile app

Expo (React Native) app for CuraYa, a marketplace where people find and book
verified health professionals, and professionals publish their services and
upload their studies and certificates for verification.

Stack: **Expo SDK 58 · React Native 0.88 · TypeScript (strict) · Expo Router ·
TanStack Query**. Platforms: iOS and Android. The API lives in `curaya-backend`
(NestJS + Prisma + PostgreSQL); the client follows the contract in
[`docs/api-contract.md`](docs/api-contract.md).

## Features

| Area | What the app does |
|---|---|
| Identity | Welcome, login, register as patient or professional with explicit **Ley 1581** data consent and optional WhatsApp (+57, E.164) opt-in; edit profile; logout. Tokens live in `expo-secure-store`; a 401 triggers one shared token refresh and a retry. |
| Navigation | Anyone can browse the marketplace. Tabs depend on the role: patient → Explorar, Reservas, Perfil · professional → Explorar, Agenda, Mi consulta, Perfil · admin → Explorar, Verificaciones, Perfil. Role-specific screens are guarded with `Stack.Protected`. |
| Professional profile | Create/edit specialty, license number, city and bio. |
| Credentials | Upload PDF/JPEG/PNG (≤ 5 MB, checked on the device) as multipart; status badges (pendiente/aprobado/rechazado) with the rejection reason; delete pending or rejected ones. |
| Admin verification | Pending/approved/rejected queue, open the file through a signed URL, approve or reject with a mandatory reason. |
| Services & availability | Create, edit, pause and republish services (category, title, description, COP price, duration, modality) and edit weekly availability blocks without overlaps. |
| Marketplace | Debounced search, filters (category, specialty, city, modality, price range, verified only), sort and infinite scroll; service detail and public professional profile with approved credentials, services and reviews. |
| Bookings | Pick a day in the next 60 days, choose a slot and confirm (address required for home visits). A taken slot refreshes the list and explains why. Patients cancel; professionals confirm, cancel, complete or mark no-show — only the actions the contract allows at that moment are shown. |
| Notifications | After login the app explains and then asks for push permission, sends the Expo token with `PUT /me/push-token`, and opens the related booking or credentials screen when a notification is tapped. Skipped on simulators, when denied, or without an EAS project id. |
| Reviews | Patients rate completed bookings once (1–5 stars, optional comment). |

All UI copy is Spanish; code and comments are English. Every screen has loading,
empty and error states, interactive elements carry accessibility roles and labels,
and touch targets are at least 44 pt.

## Getting started

```bash
cp .env.example .env          # point EXPO_PUBLIC_API_URL to the backend (with /api/v1)
npm install
npx expo start                # press i (iOS) or a (Android)
```

### Running against the backend

1. Start `curaya-backend` locally (see its README); it listens on `http://localhost:3000/api/v1`.
2. Set `EXPO_PUBLIC_API_URL` in `.env`:
   - iOS simulator: `http://localhost:3000/api/v1`
   - Android emulator: `http://10.0.2.2:3000/api/v1`
   - Physical device: `http://<your-computer-LAN-IP>:3000/api/v1`
3. Restart `npx expo start` after changing `.env`.
4. Log in as admin with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` seeded by the backend.

### Push notifications

Remote push needs a development build (Expo Go on Android no longer supports it) and
an EAS project id (`npx eas-cli@latest init` adds `extra.eas.projectId` to the config).
Without it the app skips registration silently.

## Scripts

| Script | Purpose |
|---|---|
| `npx expo start` | Start the dev server |
| `npm test` | Unit and component tests (Jest + Testing Library) |
| `npm run typecheck` · `npm run lint` | Static checks |
| `npx expo-doctor` | Check dependency and config health |
| `npx expo install <pkg>` | Add a dependency with an SDK-compatible version |

## Project structure

```
src/
├── app/                 routes only (Expo Router); each file renders a feature screen
│   ├── (tabs)/          role-aware bottom tabs
│   ├── manage/          professional screens (profile, credentials, services, availability)
│   ├── admin/           admin credential review
│   ├── service/ professional/ book/ booking/   marketplace and booking flows
│   └── welcome, login, register, profile-edit
├── features/            screaming architecture, one folder per capability
│   ├── auth/            session provider, forms, validation, role tabs
│   ├── marketplace/     search, filters, service detail, public profile
│   ├── practice/        professional profile, credentials, services, availability
│   ├── admin/           verification queue and decisions
│   ├── bookings/        slots, booking flow, lists, transition rules
│   ├── reviews/         rating form and rules
│   ├── notifications/   push registration and notification routing
│   ├── profile/         account screens
│   └── system/          backend health badge
├── shared/
│   ├── api/             http client, contract types, error-code → Spanish messages
│   ├── auth/            secure session (token storage, single in-flight refresh)
│   ├── query/           TanStack Query client and pagination helper
│   ├── format/          COP money and America/Bogota date helpers
│   ├── hooks/           shared hooks (debounce)
│   └── ui/              presentational primitives (Button, TextField, chips, states…)
├── components/          themed base components
└── constants/           theme tokens
```

Each feature keeps `api.ts` (typed calls), `hooks/` (queries and mutations — the
containers), `components/` (presentational, props only) and `screens/`. Business rules
(validation, allowed booking actions, file checks) live in plain `*-rules.ts` modules
with unit tests next to them.

## Configuration

Only `EXPO_PUBLIC_*` variables reach the app bundle, so never store secrets in `.env`.
