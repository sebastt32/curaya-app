# CuraYa — Mobile app

Expo (React Native) app for CuraYa, a marketplace where people find and book
verified health professionals, and professionals publish their services and
upload their studies and certificates.

Stack: **Expo SDK 58 · React Native · TypeScript · Expo Router**. The API lives in
`curaya-backend` (NestJS + Prisma + PostgreSQL).

## Getting started

```bash
cp .env.example .env          # point EXPO_PUBLIC_API_URL to the backend
npm install
npx expo start                # press i (iOS) or a (Android)
```

The Explore tab shows whether the app can reach the backend.

## Scripts

| Script | Purpose |
|---|---|
| `npx expo start` | Start the dev server |
| `npm test` | Unit and component tests (Jest + Testing Library) |
| `npm run typecheck` · `npm run lint` | Static checks |
| `npx expo install <pkg>` | Add a dependency with an SDK-compatible version |

## Project structure

```
src/
├── app/          routes only (Expo Router); each file renders a feature screen
├── features/     one folder per capability: marketplace, bookings, profile, system
├── components/   shared presentational components
├── shared/       API client and configuration
├── constants/    theme tokens
└── hooks/        shared hooks
```

Screens follow the container/presentational pattern: hooks fetch data, components
only render props.

## Configuration

Only `EXPO_PUBLIC_*` variables reach the app bundle, so never store secrets in `.env`.
