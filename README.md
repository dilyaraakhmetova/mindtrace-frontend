# MindTrace — Frontend for Longitudinal Health Analytics

A small, frontend-only research analytics SPA built to demonstrate a modular React architecture. **Every participant, score, method history, and model metric is synthetic.** This is an architecture demonstration, not a clinical tool or a trained ML system.

## Run

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Other commands:

```bash
npm run typecheck
npm run build
npm run preview
```

The mock API is intercepted by an MSW service worker in the browser. It works in both Vite development and the built preview. No backend, database, login, or real ML model is required. If requests do not load after installation, reload the page once so the service worker can take control.

## Functional requirements

| Feature | Responsibility |
| --- | --- |
| Dataset Explorer | Cohort summary, participant table, ID search, region/age/latest-method filters, pagination, and navigation to a participant. A search with no matches displays the empty state. |
| Health Trajectories | Select a participant, inspect mental health score across five rounds, inspect recorded method responses, and see observation/change counts. |
| Model Comparison | Compare nested M1–M4 feature sets, switch MAE/RMSE/R², and see the M3→M4 metric difference. All values are illustrative. |

The Dataset Explorer table has one row per participant; round-level records appear in Health Trajectories. **Missing** means no response was recorded. **No use** is a recorded response and is never treated as missing. A method change is counted only when two adjacent rounds both have a recorded response and the responses differ; no history is inferred through a gap.

## Architecture

The [architecture diagram](docs/architecture.png) is also available as an [editable draw.io file](docs/architecture.drawio) and [Mermaid source](docs/architecture.mmd).

```mermaid
flowchart LR
  Router[React Router + App shell] --> D[Dataset Explorer]
  Router --> T[Health Trajectories]
  Router --> M[Model Comparison]
  D --> Store[Redux selection: selectedParticipantId]
  T --> Store
  D --> API[RTK Query baseApi]
  T --> API
  M --> API
  API --> MSW[MSW mock REST API]
  MSW --> Data[Synthetic data]
  D --> Shared[Shared UI, hooks, types]
  T --> Shared
  M --> Shared
```

Each feature has a **Container** for queries and event/state coordination, a **Presenter** for rendering, and an endpoint injection file. Features do not import each other's private code. A shared participant-list endpoint is available to both Dataset Explorer and Health Trajectories. The app shell owns routing. Redux Toolkit owns only the cross-feature selected participant ID; RTK Query owns server-state caching and loading/error status. This keeps state updates predictable and avoids copying API data into Redux slices. Mantine supplies accessible UI primitives; Recharts handles charts; MSW supplies realistic asynchronous HTTP responses.

```text
src/
├── app/                 # App shell, routes, Redux store and typed hooks
├── features/
│   ├── dataset/         # Dataset Container, Presenter, summary endpoint
│   ├── trajectories/    # Trajectory Container, Presenter, detail endpoint
│   └── models/          # Model Container, Presenter, comparison endpoint
├── shared/
│   ├── api/             # baseApi, shared participant endpoint, MSW handlers
│   ├── components/      # Reusable loading, error, empty and heading UI
│   ├── data/            # Deterministic synthetic fixture and change counting
│   └── types/           # Shared domain types
└── main.tsx             # Providers and MSW startup
```

### Four mock GET endpoints

| Route | Returns |
| --- | --- |
| `/api/dataset/summary` | Cohort totals |
| `/api/participants?search=&region=&age=&method=&page=` | Filtered/paginated directory |
| `/api/participants/:id/trajectory` | Scores, methods and derived observation counts |
| `/api/models/comparison` | M1–M4 configurations and illustrative metrics |

Responses have a short artificial delay to make loading visible. Each screen includes a **Test error** action; its request returns HTTP 503, and **Retry** returns to the successful request. ID search with no matches shows an empty state. `MT-048` has no recorded scores or methods to demonstrate missing data.

## Architectural evaluation

Feature-based organization localizes most edits: a new model view, for example, can change its Presenter and endpoint file without changing the dataset feature. The Container/Presenter boundary makes rendering responsibilities clear. A layer-based alternative (`components/`, `services/`, `pages/` across the whole app) is simple initially, but a feature change often spans several distant folders and makes ownership less obvious. A second alternative is putting all state in one global Redux slice; that would duplicate RTK Query's cache and require manual loading/error bookkeeping.

This prototype has intentional limits. All fixtures live in the client bundle, endpoints are read-only, and no persistence or privacy controls exist. If real data is introduced, the MSW handlers should be replaced by a secured service and data contracts validated at the boundary. With many more features, the shared folder and route bundle would need stricter ownership rules and code splitting. The demonstration metrics are not evidence that a method history improves prediction.

## Demonstration

Open Dataset Explorer and select a participant to see the shared selection in Health Trajectories. Switch between model metrics in Model Comparison. Search for a nonexistent ID to see the empty state, then use **Test error** and **Retry** to inspect request failure and recovery.
