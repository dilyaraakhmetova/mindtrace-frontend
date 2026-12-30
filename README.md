# MindTrace — Frontend for Longitudinal Health Analytics

A modular React SPA with three demo roles and synthetic study records. Authentication, role rules and data writes are simulated by MSW in the browser. There is no backend or real ML. Reloading the page signs out and resets all demo changes; sign-out alone keeps changes until reload.

## Run and verify

Node.js 20.19+ or 22.12+ and npm:

```sh
npm ci
npm run dev
npm run build
npm test
npm run preview
```

Open the Vite URL. MSW starts before React in development and preview. Use only one tab while demonstrating writes; each tab has its own mock state.

## Demo accounts

All accounts use password `mindtrace-demo`.

| Role | Email | Capabilities |
| --- | --- | --- |
| Participant | participant@mindtrace.demo | Own dashboard and MT-001 trajectory, own task status, own notifications, profile and preferences |
| Researcher | researcher@mindtrace.demo | Cohort dashboard, dataset search/filter and virtualized scrolling, all trajectories, model comparison, task creation and assignment |
| Administrator | admin@mindtrace.demo | Researcher capabilities plus user role administration |

User administration prevents changing the current administrator's role and assigning participant access to an account without a linked study record. Route guards and mock handlers both check access. These are demonstrative rules, not a security boundary for real data. No registration, password recovery, external auth service or email delivery is implemented.

## Features

- Authentication and profile: sign in/out, invalid-credential feedback, display-name editing and current role.
- Dashboard and analytics: role-specific participant/score totals, task totals and a round score chart.
- Task management: create, assign, set due dates, filter status and update Todo/In progress/Done. Participants update only their own tasks.
- Data visualization: Dataset Explorer, Health Trajectories and Model Comparison preserve the original synthetic analytics workflows.
- Notifications and settings: assignments generate in-app notices; mark notices read; unread count in navigation; light/dark theme and reminder-badge preference.
- User administration: list demo users and change eligible roles.

Missing means unrecorded; No use is a recorded response. Charts preserve score gaps. Method changes count only adjacent recorded responses. M1–M4 metrics are illustrative.

## Architecture and project structure

![Architecture](docs/architecture.png)

[Editable draw.io](docs/architecture.drawio) · [Mermaid source](docs/architecture.mmd)

```text
src/app/                 App composition, lazy routes, guards, Redux store
src/features/auth/       Sign-in Container and Presenter
src/features/dashboard/  Dashboard Container, Presenter and injected endpoints
src/features/dataset/    Dataset Container, Presenter and injected endpoints
src/features/trajectories/ Individual charts and injected endpoints
src/features/models/     Model comparison and injected endpoints
src/features/tasks/      Task coordination, forms and injected endpoints
src/features/notifications/ In-app notices and injected endpoints
src/features/settings/   Profile/preferences UI and injected endpoints
src/features/users/      Role administration UI
src/shared/api/          One baseApi, identity/user directory services, MSW handlers
src/shared/model/        Session slice
src/shared/hooks/        Reusable useDemoRequest error/retry logic
src/shared/components/   Loading/error/empty states and request layout
src/shared/types/        Shared domain contracts
src/shared/data/         Synthetic longitudinal fixtures
scripts/verify.mjs       Mock API integration checks
```

Containers coordinate queries, mutations and events. Presenters receive data and callbacks and own only form input state. Features share contracts and services without importing another feature's private files. The shell composes feature entry points. Redux holds session identity and selectedParticipantId; RTK Query owns API cache. Logout resets the API cache before another account signs in.

A task mutation invalidates Tasks, Dashboard and Notifications tags, so independent screens receive current data. Selecting a dataset row writes selectedParticipantId and opens Health Trajectories. Settings update the shell theme and notification badge through shared cached state.

## Mock HTTP contract

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/auth/login | Validate demo credentials |
| GET | /api/auth/session | Current demo account |
| POST | /api/auth/logout | End session |
| PATCH | /api/profile | Update display name |
| GET | /api/dashboard | Role-scoped totals and chart |
| GET | /api/dataset/summary | Cohort totals |
| GET | /api/participants | Search, region, age, method, page and pageSize |
| GET | /api/participants/:id/trajectory | Individual observations |
| GET | /api/models/comparison | Illustrative M1–M4 results |
| GET, POST | /api/tasks | List or create tasks |
| PATCH | /api/tasks/:id | Update status |
| GET | /api/notifications | Own in-app notices |
| PATCH | /api/notifications/:id | Mark own notice read |
| GET, PATCH | /api/settings | Own appearance and badge preferences |
| GET | /api/users | User directory for assignment/admin |
| PATCH | /api/users/:id | Admin changes an eligible role |

Read screens offer Test error (503) and Retry. Query delays expose loading; successful data and empty filters have distinct views. Mutations validate input and display failure feedback.

## Design evaluation

Feature folders localize changes and make module responsibilities visible. Container/Presenter keeps fetching outside rendering. Redux Toolkit and RTK Query avoid manually duplicating response and loading state. React Router defines navigation and role guards; Mantine supplies controls and responsive layout; Recharts draws charts; MSW makes async behavior testable without a server; TypeScript checks props and data contracts.

A layer-based alternative groups all components and services globally. It needs fewer folders initially, but one feature change spreads across those folders. Context alone can share identity but requires separate response caching and error handling. The chosen approach adds endpoint/tag conventions and some Container/Presenter boilerplate.

At larger scale, keep shared service ownership explicit, split growing mock handlers by domain, add contract validation, and keep invalidation tags narrow. Lazy feature routes already split bundles. Real deployment needs server-side authentication/authorization, persistent storage, audit records and secure data processing. The role names match the separate ASA context design; that design's ML, external auth, questionnaire and delivery services remain future system architecture, not claims about this prototype.

## Criteria and demonstration

See [requirements mapping](docs/criteria.md) and [oral demonstration](docs/demo.md). The updated technical report is supplied separately so source control does not publish a student's personal report automatically.

## Performance comparison

See [Assignment 2 performance methods and results](docs/assignment-2.md). The baseline and optimized versions are available in the `assignment-2-baseline` and `assignment-2-optimized` branches.
