# Simple Architecture

**Simple Architecture = Clean Architecture + VIPER**, applied to a tree of React
components. Views are JSX + `usePresenter()`. Components mirror the visual tree:
every visual block is a component folder.

## 1. Repository layout

```
src/
├── App.tsx                 # root component
├── main.tsx                # entry point
├── router.tsx              # single routing file (React Router or TanStack Router)
├── providers/              # cross-cutting providers (theme, auth, i18n)
├── pages/                  # route-level components (same anatomy as components)
├── components/             # GLOBAL reusable UI (kit); used across pages
├── tasks/                  # GLOBAL reusable use cases (business logic), verb-named
├── store/                  # state management (Redux / MobX / Zustand), minimal global state
├── lib/                    # integrations with external APIs, browser APIs, SDKs, protocols
├── api/                    # ky client (client.ts), transport wrappers, and low-level API glue
├── hooks/                  # reusable non-presenter hooks (useDebounce, …)
├── utils/                  # global pure utilities
└── types/                  # shared types
```

- `src/components/` is the global UI kit. Do not place non-reusable blocks
  there.
- `src/tasks/` holds reusable business use cases shared across different
  components/pages. Single-use tasks live inside their component's
  `logic/tasks/`.
- `src/lib/` holds self-contained integration modules (e.g., `Location/`,
  `ResizeManager/`, `Storage/`, `PushNotifications/`, `KeyboardManager/`) that
  hide third-party SDKs, browser APIs, and protocols behind a clean interface.

## 2. Dependency direction & inversion (Core Principle)

The primary goal of architecture is to **minimize human effort** when creating
and maintaining software. Code that changes more frequently must depend on code
that changes less frequently — never the reverse.

```
flowchart TD
    V[View: ComponentName.tsx] -->|contract: ViewModel| P[Presenter: usePresenter.ts]
    P -->|contract: Task signature| T[Tasks: use cases]
    P -->|uses adapters / hooks| L[Lib: integrations]
    P -->|read / subscribe| S[Store: global entities]
    T -->|get / set| S
    T -->|calls| L
    T -->|calls| A[API & transport adapters]
```

- **Presentation depends on Business Logic**:
  - **Presentation layer** (`View` + `Presenter`) changes frequently as UI/UX
    evolves, so it depends on the **Business Logic layer** (`Tasks` + `Store`).
  - **Business Logic layer** (`Tasks` + `Store`) must **never** import from
    `Presenter` or `View`.
- **No circular dependencies**: imports must form a strict directed acyclic
  graph (tree). Never create circular imports between components, hooks, tasks,
  or `lib/` modules.
- **Design from the consumer interface first**: when creating a task or a `lib/`
  module, define how the caller wants to consume it before writing the
  implementation. Never let low-level library details dictate the public API.
- **Dependency Inversion (DIP) via contracts**:
  - **View ↔ Presenter**: `View` defines the minimal, UI-ready `ViewModel`
    contract (`value`, `options`, `onChange`, `isDisabled`, `isLoading`).
    `usePresenter` fulfills this contract while hiding state management and task
    orchestration.
  - **Presenter ↔ Task**: `usePresenter` calls a task via a clean input/output
    contract (returning data or throwing/returning errors) without knowing how
    data is fetched (HTTP, WebSocket, SSE, or cache).
  - **Consumers ↔ `lib/`**: presenters and tasks consume ready-to-use methods or
    hooks from `src/lib/<ModuleName>/` without coupling to browser APIs,
    third-party SDKs, or raw response formats.

## 3. Component anatomy

Every component is a folder named after the component (`PascalCase`):

```
ComponentName/
├── index.ts                # public API: export { default } from './ComponentName'
├── ComponentName.tsx       # view: JSX + JSX-only logic (conditional rendering, mapping)
├── types.ts                # all types for this component (props, view-model)
├── stylex.ts               # styles (stylex.create); all styles for this component
├── utils.ts                # optional pure helpers for this component
└── logic/                  # component logic layer (presenter, sub-hooks, local tasks)
    ├── usePresenter.ts     # component presenter (bridge between View and Tasks)
    ├── useSubHook.ts       # optional sub-hooks (or logic/hooks/ if 3+)
    └── tasks/              # optional single-use business tasks for this component
        └── doSomething.ts  # or doSomething/ folder if split into multiple files
```

- For simple components without local tasks or sub-hooks, `usePresenter.ts` may
  live either at the component root or inside `logic/usePresenter.ts` — keep it
  consistent within a feature; once sub-hooks or local `tasks/` appear, group
  them under `logic/`.
- Views use **default export**. `index.ts` is a single-line re-export.
- Do not prefix technical files with the component name (`types.ts`, not
  `Content.types.ts`). The folder already scopes them.
- Technical folders are `lowercase` (`components/`, `logic/`, `tasks/`,
  `hooks/`, `utils/`).
- Component folders are `PascalCase`.

## 4. `src/lib/` layer (External & Browser Integrations)

Place code in `src/lib/` whenever your project integrates with **browser APIs**
(geolocation, `localStorage`, viewport resize, online status, keyboard events),
**third-party SDKs** (Google Maps, Firebase, APNs), or **external
protocols/APIs** where the business logic cares only about the integration
outcome, not how it is obtained.

### Module anatomy (`Core` vs `Adapters`)

```
src/lib/ModuleName/
├── index.ts                # public API: re-exports adapters and core utilities
├── types.ts                # module types (raw DTOs, normalized models, options)
├── core/                   # framework-agnostic, stable primitives (rarely change)
│   └── lowLevelAction.ts   # thin wrappers over browser APIs / SDKs returning raw or general data
└── adapters/               # consumer-specific shapes & React bindings (change more often)
    ├── normalizeData.ts    # pure converters from raw SDK responses to app-specific shapes
    ├── runFlow.ts          # plain JS orchestrators combining core calls + converters
    └── useModuleHook.ts    # React hooks (loading/error states or useSyncExternalStore)
```

- **`core/` (Stable Core)**:
  - Contains universal, framework-agnostic JS/TS functions that wrap browser
    APIs or SDK calls (e.g., `getCurrentCoordinates`, `getAddressByCoordinates`,
    `getCurrentWidth`).
  - Must have **zero React dependencies** so it can be reused across tasks,
    presenters, or even different frameworks.
  - Changes very rarely; protected from UI/form requirement churn.
- **`adapters/` (Consumer Adapters)**:
  - Adapts `core/` capabilities to specific consumer requirements (e.g.,
    converting raw geocoding responses into specific address fields, or exposing
    React hooks like `useGetCurrentAddress` and `useCurrentWidth`).
  - `adapters/` may depend on `core/`, **never** the reverse (`core/` must never
    import from `adapters/`).
  - Separate React-specific hooks (state wrappers, `useSyncExternalStore`) from
    plain JS functions inside `adapters/` so tasks can call plain JS functions
    while presenters can use either hooks or plain functions.
- **Subscribing React to external browser/SDK state**:
  - When a `lib/` adapter exposes reactive external state (e.g., window width,
    online status, external store), prefer React's
    `useSyncExternalStore(subscribe, getSnapshot)` so components re-render only
    when the snapshot value actually changes.
  - Provide non-reactive getter functions alongside reactive hooks for one-off
    reads (e.g., inside click handlers).

## 5. Where do components, tasks, and state live?

### Components and tasks (by reuse scope)

Decide by **reuse scope**, not by size.

```
flowchart TD
    A[New component or task] --> B{Used only inside one parent?}
    B -- Yes --> C[Keep local:<br/><code>Parent/ComponentName/</code> or <code>Parent/logic/tasks/</code>]
    B -- No --> D{Reused inside one page<br/>in different places?}
    D -- Yes --> E[Nearest common ancestor:<br/><code>Parent/components/</code> or <code>Parent/logic/tasks/</code>]
    D -- No --> F{Reused across pages<br/>or no common ancestor?}
    F -- Yes --> G[<code>src/components/</code> or <code>src/tasks/</code>]
```

Examples:

- `ProfilePage/Banner/` — `Banner` is only used by `ProfilePage`.
- `ProfilePage/components/Stats/` — `Stats` is reused in several places within
  `ProfilePage`.
- `LogoutButton/logic/tasks/logout.ts` — `logout` is only triggered from
  `LogoutButton`.
- `src/tasks/unsubscribePush.ts` — `unsubscribePush` is reused by multiple
  tasks/flows.
- `src/components/Button/` — `Button` is used across pages.

Never pre-emptively move a component or task up. Promote it only when a second
consumer appears.

### State placement (Local Presenter vs Global Store)

`src/store/` is the most sensitive node in the dependency graph because multiple
layers depend on it. Keep it as small and passive as possible:

- **Keep in `usePresenter.ts` (local state) by default**:
  - UI states (`isLoading`, `error`, modal open flags, form inputs).
  - Screen- or widget-specific fetched data (e.g., feed items for a single page)
    that are not shared across unrelated parts of the app.
- **Keep in `src/store/` (global state) only when truly global**:
  - Cross-cutting domain entities needed across many pages/components (e.g.,
    `currentUser`, active workspace, global notifications).
  - **Store is data-only (`get` / `set`)**: never put network requests
    (`fetch`), business flows, or async side effects inside `src/store/`. Tasks
    execute requests and update the store via simple setters/actions.

## 6. VIPER layers in Simple Architecture

- **View (`ComponentName.tsx`)** — JSX only. Allowed logic: conditional
  rendering, list mapping, trivial JSX-local expressions. Consumes a clean
  `ViewModel` contract from `usePresenter()`. No business logic, no effects, no
  direct HTTP, browser API, or store calls.
- **Presenter (`usePresenter.ts`)** — bridge between View and Tasks/Store/Lib.
  Accepts component `props` (when needed), manages local UI and component data
  state (`loading`, `error`, local lists), consumes `lib/` adapter hooks or
  calls tasks on user events/lifecycle effects, handles environment-specific
  navigation (**Router**), and returns the `ViewModel` consumed by the view.
  - **Sub-hooks**: when presenter logic grows, split into sub-hooks (`1–2` in
    `logic/`, `3+` in `logic/hooks/`). Sub-hooks return plain data/handlers, not
    JSX.
- **Interactor / Use Cases (`tasks/`)** — application business logic (user
  scenarios).
  - Each task is a **plain JS/TS function** (sync or `async`), named with a
    **verb** (`login`, `logout`, `buyItem`, `publishPost`,
    `loadHomePageVideos`).
  - **Zero React dependency**: never import React, hooks, or router utilities
    inside `tasks/`. Tasks may call framework-agnostic functions from
    `src/lib/`.
  - **Direct store access (when global state is needed)**: tasks read/update
    global state directly via the store instance (`store.dispatch` /
    `store.getState` in Redux, store methods in MobX, `useStore.getState()` /
    `setState()` in Zustand) without middleware wrappers like `redux-thunk` or
    `redux-saga`.
  - **Composition**: a task can call other tasks (e.g. `logout` calls
    `unsubscribePush`), `src/lib/` non-React functions, and `src/api/`.
  - If a task grows large, turn `taskName.ts` into a folder `taskName/` with an
    entry `taskName.ts` (or `index.ts`) and helper files.
- **Entity (`src/store/`)** — minimal domain state (ideally \~10 global entities
  across the entire app) and simple state-updating reducers/actions/methods.
- **Router (`src/router.tsx` + navigation in Presenter)** — central route table
  in `src/router.tsx`; imperative redirects happen in `usePresenter.ts` after a
  task resolves (because navigation is environment/UI-specific, not business
  logic).
- **Types (`types.ts`)** — define component `Props` and export the presenter
  return type (`ViewModel`) from `types.ts`.

## 7. Import rule (strict)

- Import **only** from a component's `index.ts` or a `lib/` module's `index.ts`.
- Never import a component's or `lib/` module's internals from outside its
  folder (`./Content/Content.tsx`, `./Content/logic/usePresenter.ts`, or
  `@/lib/Location/core/getCurrentCoordinates` are forbidden from outside).
- Inside a component or `lib/` module folder, direct relative imports are
  allowed (respecting `adapters/` → `core/` direction inside `lib/`).
- Tasks may import from `src/store/`, `src/lib/` (non-React exports only),
  `src/api/`, `src/utils/`, `src/types/`, and other tasks in `src/tasks/`, never
  from React or View/Presenter layers.

## 8. Routing and HTTP

- **Routing**: one central file `src/router.tsx`. Pages are folders in
  `src/pages/PageName/` with the same anatomy as components. Imperative
  navigation (e.g. redirect after `await logout()`) is triggered inside
  `usePresenter.ts`, never inside a task.
- **HTTP & Transports**: a single configured `ky` client lives in
  `src/api/client.ts`. Low-level request/API helpers live in `src/api/`, while
  full-featured external SDK/browser/protocol integrations live in `src/lib/`.
  Tasks and `lib/` core modules call `src/api/` functions rather than coupling
  directly to transport details.

## 9. Size limits

- **`usePresenter.ts` (and sub-hooks) and `tasks/` files**: **≤ 120 lines
  each**. When a presenter approaches the limit, extract sub-hooks, move
  external integration logic into `src/lib/`, or extract pure helpers into
  `utils.ts`. When a task approaches the limit, split it into sub-tasks or
  convert the task file into a folder of focused files (`≤ 120` lines each).
- **Views (`ComponentName.tsx`), styles (`stylex.ts`), types (`types.ts`), and
  `utils.ts`**: no hard 120-line limit for now. Keep them readable and split
  when it genuinely improves clarity.

## 10. Reference examples

### Example A: Global state mutation (`LogoutButton`)

```ts
// LogoutButton/logic/tasks/logout.ts
import { api } from '@/api/auth';
import { store } from '@/store';
import { unsubscribePush } from '@/tasks/unsubscribePush';

export async function logout(): Promise<void> {
  await unsubscribePush();
  await api.logout();
  store.dispatch({ type: 'session/cleared' });
}
```

```ts
// LogoutButton/types.ts
export type LogoutButtonProps = {
  redirectTo?: string;
};

export type LogoutButtonViewModel = {
  isLoading: boolean;
  error: string | null;
  onLogout: () => void;
};
```

```ts
// LogoutButton/logic/usePresenter.ts
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { LogoutButtonProps, LogoutButtonViewModel } from '../types';
import { logout } from './tasks/logout';

export function usePresenter({
  redirectTo = '/login'
}: LogoutButtonProps): LogoutButtonViewModel {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onLogout = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await logout();
      navigate(redirectTo);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Logout failed');
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, error, onLogout };
}
```

```tsx
// LogoutButton/LogoutButton.tsx
import * as stylex from '@stylexjs/stylex';
import { styles } from './stylex';
import type { LogoutButtonProps } from './types';
import { usePresenter } from './logic/usePresenter';

export default function LogoutButton(props: LogoutButtonProps) {
  const { isLoading, error, onLogout } = usePresenter(props);

  return (
    <div {...stylex.props(styles.root)}>
      <button
        disabled={isLoading}
        onClick={onLogout}
      >
        Log out
      </button>
      {error && <span {...stylex.props(styles.error)}>{error}</span>}
    </div>
  );
}
```

```ts
// LogoutButton/index.ts
export { default } from './LogoutButton';
export type { LogoutButtonProps, LogoutButtonViewModel } from './types';
```

### Example B: Screen-local data without touching global Store (`HomeVideos`)

```ts
// HomeVideos/logic/tasks/loadHomePageVideos.ts
import { api } from '@/api/videos';
import type { VideoItem } from '../../types';

export async function loadHomePageVideos(): Promise<VideoItem[]> {
  return api.getHomeFeed();
}
```

```ts
// HomeVideos/logic/usePresenter.ts
import { useEffect, useState } from 'react';
import type { HomeVideosViewModel, VideoItem } from '../types';
import { loadHomePageVideos } from './tasks/loadHomePageVideos';

export function usePresenter(): HomeVideosViewModel {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadHomePageVideos()
      .then(setVideos)
      .catch(e =>
        setError(e instanceof Error ? e.message : 'Failed to load videos')
      )
      .finally(() => setIsLoading(false));
  }, []);

  return { videos, isLoading, error };
}
```

### Example C: `src/lib/` module with `core/` and `adapters/` (`ResizeManager`)

```ts
// src/lib/ResizeManager/core/width.ts
export function getCurrentWidth(): number {
  return window.innerWidth;
}

export function subscribeWidth(callback: () => void): () => void {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}
```

```ts
// src/lib/ResizeManager/adapters/useCurrentWidth.ts
import { useSyncExternalStore } from 'react';
import { getCurrentWidth, subscribeWidth } from '../core/width';

export function useCurrentWidth(): number {
  return useSyncExternalStore(subscribeWidth, getCurrentWidth);
}
```

```ts
// src/lib/ResizeManager/adapters/useIsDesktop.ts
import { useSyncExternalStore } from 'react';
import { getCurrentWidth, subscribeWidth } from '../core/width';

export function getIsDesktop(): boolean {
  return getCurrentWidth() >= 1024;
}

export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribeWidth, getIsDesktop);
}
```

```ts
// src/lib/ResizeManager/index.ts
export { getCurrentWidth } from './core/width';
export { useCurrentWidth } from './adapters/useCurrentWidth';
export { getIsDesktop, useIsDesktop } from './adapters/useIsDesktop';
```

## 11. Examples & promotion path

Profile page with one non-reusable block, local tasks, and one page-local
reusable block:

```
pages/ProfilePage/
├── index.ts
├── ProfilePage.tsx
├── types.ts
├── stylex.ts
├── logic/
│   ├── usePresenter.ts
│   └── tasks/
│       └── updateAvatar.ts       # used only by ProfilePage
├── Banner/                       # used only by ProfilePage
│   ├── index.ts
│   ├── Banner.tsx
│   ├── types.ts
│   ├── stylex.ts
│   └── logic/
│       └── usePresenter.ts
└── components/
    └── Stats/                    # reused in several places within ProfilePage
        ├── index.ts
        ├── Stats.tsx
        ├── types.ts
        ├── stylex.ts
        └── logic/
            └── usePresenter.ts
```

Promotion path when `Banner` or a task becomes needed by another consumer:

```
flowchart LR
    A[Local Banner/ or task] -->|Second consumer appears| B{Nearest common<br/>ancestor exists?}
    B -- Yes --> C[Move to ancestor's components/ or logic/tasks/]
    B -- No --> D[Move to src/components/ or src/tasks/]
    C --> E[Update imports only]
    D --> E
```

## 12. Non-goals

- No Feature-Sliced Design, Atomic Design, or other named architectures.
- No barrel files beyond each component's and `lib/` module's `index.ts`.
- No circular dependencies between modules, components, or tasks.
- No direct browser API or third-party SDK coupling inside `View` or
  `usePresenter.ts` when it can be encapsulated in `src/lib/`.
- No network requests, async thunks, or business logic inside `src/store/`;
  store contains only global entities and simple `get`/`set` state updates.
- No store middleware wrappers (`redux-thunk`, `redux-saga`) for business flows;
  tasks are plain functions accessing the store directly when needed.
- No speculative abstractions: do not create new feature/task/helper files or
  folders before a real need appears.
