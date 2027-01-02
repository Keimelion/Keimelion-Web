# Keimelion Web — Claude context

## Language — English only

**Everything in this repo is written in English.** No French, no other language. This applies to every agent, subagent, and the main Claude — no exceptions.

- **Code** — identifiers, string constants, enum values, error messages, exceptions
- **Comments and JSDoc** (rare per standards — but when present, English only)
- **Git** — branch names, commit messages, PR titles, PR descriptions
- **Notion tickets when written by an agent** — description, acceptance criteria, technical notes, comments
- **Tests** — describe/it titles, assertion messages, fixture data

UI copy is the one exception by design: it lives in the i18n catalogs, never in code. French is a **first-class locale for end users** (owners, editors, guests): every `fr` string must read as natural French written by a native speaker, never a word-for-word translation of the English key.

The user is French-speaking and may write to you in French — respond in French in chat, but every artifact committed to the repo stays in English (catalog values excepted).

## Project

Public web app of Keimelion, a collaborative wishlist app: list owners, editors and guests (people who open a shared list and reserve a gift, often without an account). Built with Next.js 16 (App Router, Turbopack) and TypeScript, consuming the Keimelion REST API.

This repo is a sibling of **Keimelion-Backoffice** (the admin UI) and follows the exact same setup and conventions, minus the admin features, so an agent can switch repos without re-learning anything. When a pattern is missing here, look at how the BackOffice does it before inventing one.

Ports: API `3000`, BackOffice `3001`, **web app `3002`**.

## Stack

- **Framework**: Next.js 16 (App Router, RSC, Turbopack for dev and build, `output: 'standalone'`)
- **Language**: TypeScript strict
- **Styling**: Tailwind CSS v4 + shadcn/ui. No Sass/SCSS, no `tailwind.config`: design tokens are CSS variables in `src/styles/tokens.css` (`:root` light + `.dark` night), mapped to Tailwind through `@theme inline` in `src/app/globals.css`, which only holds `@import 'tailwindcss'`, `@custom-variant dark`, `@theme inline` and base styles. The few component rules Tailwind cannot express live in a colocated plain `.css` file (native nesting) imported from `src/app/layout.tsx`
- **Fonts** (`next/font/google`, in `src/app/layout.tsx`): Bricolage Grotesque for titles (`font-display`, weight 800, letter-spacing `-0.035em`, applied to `h1`–`h3` by default), DM Sans for text (`font-sans`, the body default), DM Mono for labels, prices and codes (`font-mono`), Caveat for handwritten accents (`font-hand`)
- **Data fetching**: TanStack Query v5
- **Forms**: react-hook-form + Zod v4
- **Animations**: `motion` (the only animation library). Reduced motion is honoured from day one: `<MotionConfig reducedMotion="user">` in `Providers` turns motion animations off when the OS asks for it, and a `prefers-reduced-motion` base rule in `globals.css` neutralises CSS transitions/animations. For a JS decision, use motion's own `useReducedMotion()` — never a hand-rolled media-query hook
- **Other libs**: next-themes, sonner (toasts), dnd-kit (reorder), lucide-react, `qrcode` (SVG output, share QR code), react-easy-crop (profile photo crop)
- **Tests**: Vitest + React Testing Library (jsdom env, `src/test/setup.ts`) for unit and component tests under `src/`; Playwright smoke specs under `e2e/` against the production build with the API mocked by route interception (`e2e/support/mock-api.ts`). Every screen gets its axe check (`@axe-core/playwright`, `expectNoAccessibilityViolations`) in light AND dark, once, in the spec of its feature: `a11y.spec.ts` only adds touch targets, keyboard and reduced motion, and `ui-kit.spec.ts` checks the open overlays. A journey runs twice, light on mobile and dark on desktop (`VIEWPORT_BY_THEME` in `e2e/support/displays.ts`), never in the four combinations. Test what a user would miss, not decoration, constants or the `/dev` pages. The CI splits the smoke run over three runners. Every spec fails on any browser console error (hydration mismatches included)
- **Linting**: ESLint with `typescript-eslint` strict + stylistic type-checked
- **Formatting**: Prettier (same config as API and BackOffice)
- **No analytics** (see KEI-135): do not add any tracking script or SDK

## Design exports — `temp/design/`

Design boards are exported as HTML and dropped in `temp/design/` (git-ignored, never committed). Each web ticket names the boards it implements in its description (`DESIGN EXPORT → temp/design/: …`).

- `temp/design/*.html` are **visual specs, never imported by code**. Nothing under `src/` or `e2e/` may import, fetch, or copy files from `temp/`.
- Each exported board (`App-HF-*.html`) shows the **mobile layout (390 px) AND the desktop layout (1440 px)** of the same feature, plus notes under each screen. **Both must be implemented.**
- The HTML is a visual spec, not code to copy: rebuild with the UI kit (`src/components/ui`, `src/components/shared`) and the tokens. **Never paste inline styles**, hex values or class soup from the export.
- Board copy is in English; the French copy goes through i18n (natural French, see above).
- Animations loop in the boards for demo purposes; in the product they **play once, on their trigger**, and respect reduced motion.

### Breakpoints

- **Mobile**: below 768 px (`< md`), designs at 390 px
- **Tablet**: 768–1023 px (`md`) uses the **mobile layout in a centered 720 px column** (`md:max-w-tablet`) unless a ticket says otherwise
- **Desktop**: from 1024 px (`lg`), designs at 1440 px (`lg:max-w-desktop`)

`SiteShell` (`src/components/shared/site-shell/`) already applies this column rule to the header and `<main>`. Its layout reads the session cookie on the server (`hasServerSession()` from `src/data-access/_shared/auth-storage/server-session.ts`) so the navigation renders signed in or out without a flash: signed in, a brand header and the bottom bar (My lists, Browse, Inspiration, Profile) below `lg` and the top nav (My lists, Browse, Inspiration) from `lg`; signed out, the logo, the Inspiration link (Browse too from `lg`; below, Browse is in the footer) and a brand Log in button, no bottom bar. The bottom bar is reserved under signed-in pages, and a mobile FAB goes in the `fab-slot` utility (right 16, bottom 100). A guest opening a signed-in page lands on `/auth/login?next=<page>`; read the return path with `resolveLoginReturnPath()` (`src/lib/login-return-path.ts`), never trust the raw parameter.

### Design tokens

Brand tokens live in `src/styles/tokens.css` (`:root, .light` by day, `.dark` at night) and are exposed through `@theme inline` in `globals.css`: `surface`, `raised`, `sunken`, `rule`, `rule-strong`, `ink`, `muted` (as `text-muted-foreground`), `brand`, `brand-deep`, `hand`, `hand-on-paper` (handwriting on an occasion paper, readable on every night paper), `danger`, `danger-deep` (button bottom edge), `warning`/`on-warning` (accent of warning toasts), `success`, `success-soft`/`warning-soft`/`danger-soft` (status tags), `focus`, `on-brand`, `on-danger`, `inverse`/`on-inverse` (dark blocks; toasts are `raised`), `brand-soft`/`on-brand-soft` (soft tags); selected chips, the tab knob, radio dots, checkboxes and the selected radio card use `brand`/`on-brand`, `paper-*` (occasion papers), `gift-*` + `gift-ribbon` (wrapped gifts), `category-<look>` (same day and night: shelf label, product picture) with `category-<look>-stage` (header of `/browse`) and `category-accent` (logo and rotating word on it), `sky-<season>`/`sky-<occasion>` (sky of the `/lists` landscape), `mist-<occasion>` (halo behind its title), `shelf-*` and `object-*` (the shelf and the drawn category objects), `shadow-card`/`shadow-float` (none at night), `field` (inside of the account page inputs), `provider-button`/`provider-button-rule`/`on-provider-button` (buttons of the external sign-in providers, one neutral look for all), `shadow-popover` (floating panels such as the feedback popover; a hairline ring at night), `opacity-(--reserved-opacity)`, `brightness-(--photo-brightness)` and `bg-scrim` (overlay behind dialogs and sheets). Easings: `ease-spring` (arrivals), `ease-soft-out` (sheets, unfolding), `ease-standard` (exits, wrap); `animate-shimmer` for skeletons. Type scale: `text-display-xl`, `text-display-m`, `text-title`, `text-body`, `text-small`, `text-label`, `text-kicker`. Radii: `rounded-card` (22), `rounded-t-sheet` (28), `rounded-field` (16), `rounded-thumb` (16), `rounded-pill`. Widths: `max-w-tablet` (720), `max-w-desktop` (1440), `max-w-form` (440, the column of auth and single-form pages). Map an occasion slug to its paper with `getOccasionPaper()` (`src/lib/occasions/occasion-paper.ts`). Hex colours are forbidden outside `tokens.css` (ESLint `no-restricted-syntax` + `scripts/check-no-hex-colors.mjs`, both in `npm run lint`). Run `npm run dev` and open `/dev/tokens` to see every token in both themes.

### UI kit and motion

**Before building any UI, read `.claude/ui-kit.md`** — the catalog of every reusable component (where it lives, its API in one line, when to use it) and the contracts they all follow. See them live with `npm run dev` → `/dev/kit`. Extend an existing component (new prop or variant) rather than writing a look-alike in a feature, and add any new reusable component to `/dev/kit` and to the catalog in the same PR.

In short: restyled primitives live in `src/components/ui`, composed components in `src/components/shared`, brand icons in `src/components/icons`, motion presets in `src/lib/motion`. Every form control drops into `FormControl`; every control keeps a 44 px touch target below `lg` (`touch-target`); selection is `brand`; animations play once and honour reduced motion through `useShouldReduceMotion()`. `src/components/` never imports from `src/features/` or `src/data-access/` (ESLint).

## Coding standards

See `.claude/coding-standards.md` for the full standards. They are derived from the API's rules (universal TypeScript patterns) with a React/Next addendum at the end.

Summary of rules that matter most in this codebase:

- **Named exports only** — no default exports (except Next.js page/layout components, which require default exports)
- **Explicit return types** on every function, including React components (`React.JSX.Element`)
- **No `else`** — early return pattern everywhere
- **`null` over `undefined`** for intentional absence
- **No abbreviations** — `error` not `err`, `response` not `res`
- **No comments** — rename instead of annotate
- **No magic numbers/strings** — extract to `const`
- **`const` over `let`**, never `var`
- **`async/await` only** — no `.then()` / `.catch()`
- **`??` over `||`** for nullish coalescing

## User-facing strings — always i18n

Every user-facing string is rendered through `react-intl`. There is no hardcoded UI copy — page titles, labels, buttons, headers, placeholders, toast bodies, empty states, error messages, `aria-label`, and metadata all go through catalog keys.

- **Library**: `react-intl` (FormatJS, ICU). Client provider at `src/lib/i18n/i18n-provider/`, mounted inside `Providers` in `src/components/providers.tsx`.
- **Catalogs**: split per-namespace under `src/lib/i18n/messages/{en,fr}/*.json` (one file per namespace: `common.json`, `auth.json`, `lists.json`, `invites.json`, `collaboration.json`…). Each locale is re-exported as a single flat catalog via `messages/en.ts` and `messages/fr.ts`; `messages/index.ts` exposes `MESSAGES` (per locale) and the `MessageId` type. Add a new string in the file that matches its namespace prefix — in BOTH locales. A new feature namespace gets a new pair of files, wired into `en.ts` and `fr.ts`.
- **Key convention**: `<feature>.<component>.<purpose>` — e.g. `lists.overview.title`, `common.theme_picker.light`, `auth.login.title`.
- **Adding a new string**: add the key to BOTH `en` and `fr` in the same PR. A PR that ships a new English string without the French counterpart (or vice versa) is blocked (`fr.ts` enforces it at typecheck through `satisfies Record<MessageId, string>`).
- **Interpolation**: use ICU syntax (`{name}`, `{count, plural, one {# gift} other {# gifts}}`), never string concatenation.
- **Client components**: use the typed `useTranslate()` hook — `const t = useTranslate(); t('auth.login.title')`. The `id` parameter is typed as `MessageId`, so typos fail typecheck. Read the active locale with `useLocale()` (hydration-safe, backed by the provider) — never `useLocaleStore((state) => state.locale)` in render, it mismatches the server HTML. Never call `useIntl()` directly outside `src/lib/i18n/`.
- **Server components** (pages, layouts, `generateMetadata`, OG images): use `await getServerTranslate()` and `await getRequestLocale()` from `src/lib/i18n/server-translate.ts`. The locale comes from the URL prefix when there is one (`/fr/…`, `/en/…`, forwarded by `src/proxy.ts` in a request header), then the `keimelion_locale` cookie (written by the locale store next to `localStorage`), then `Accept-Language`, then `en`.
- **Outside React**: for imperative client contexts (mutation callbacks, `queryClient` handlers, toast helpers), use `translate(id, values)` from `src/lib/i18n/translate.ts` — it reads the active locale through `getActiveLocale()` (URL prefix, then the Zustand store).
- **Tests**: wrap components in `IntlProvider` via `renderWithIntl` / `renderWithQueryClient` from `src/test/test-utils.tsx` — both already include the English catalog.
- **Locale resolution and switching**: `resolve-locale.ts` resolves the initial client locale from `localStorage` → locale cookie → URL prefix → `navigator.language` → `en`, and persists it to `localStorage` + the locale cookie. The language field of the profile drives `useLocaleStore`; it does not change the language of a prefixed URL. The `I18nProvider` follows the URL prefix; without one it renders the server's request locale during hydration, then follows the store; it also keeps `<html lang>` in sync. The locale flows to the API through the `Accept-Language` header set in `src/data-access/_shared/client/`.
- **Per-language URLs**: the indexable pages (home, `/browse`, `/legal`, `/inspiration`, `/inspiration/occasion/<slug>`, `/inspiration/<slug>`) live under `/fr` and `/en`, in `[locale]` route folders whose page calls `requireLocale(await params)`. Without a prefix they redirect temporarily to the visitor's language (`src/middlewares/localize-url.ts`). The URL always wins over the stored locale, on the server and on the client. `src/lib/i18n/localized-path.ts` owns the list of localized paths. **Never hand-write a prefix**: link with `AppLink` (`src/components/shared/app-link.tsx`), which prefixes localized paths and leaves the others alone; outside a link, use `localizePath(path, locale)`. Compare `usePathname()` with `AppPaths` through `stripPathLocale()`. Signed-in, auth, invitation, `/l` and `/r` URLs carry no language.
- **Enforcement**: no ESLint rule is wired today. Reviewers must reject any PR that introduces a raw string in JSX or a hardcoded label passed to a prop — the string belongs in the catalog.

### React/Next.js additions

- **Server Components by default** — add `'use client'` only when needed (event handlers, hooks, browser APIs). A `'use client'` file must export only components: a constant or helper imported from it by a server component arrives as a client reference (`undefined` members, or a runtime error), so keep those in a plain module. Public guest pages (shared list, invite) must server-render their content: it is what link previews and slow phones see first
- **`React.JSX.Element` return type** on all components
- **Props as interface** — `interface ComponentProps { ... }`, not inline type or `type`
- **One component per file** — file name matches component name in kebab-case (`list-card.tsx` exports `ListCard`)
- **Folder-per-component when 2+ files** — if a component has more than one file (a `.tsx` plus `.test.tsx`, `.css`, `.stories.tsx`…), wrap them in a folder named after the component and add an `index.ts` that re-exports so imports stay short. Example: `components/shared/appearance-picker/{appearance-picker.tsx, appearance-picker.test.tsx, index.ts}` — imported as `@/components/shared/appearance-picker`. Single-file components stay flat.
- **Hooks prefix** — all custom hooks start with `use` (`useLists`, `useLogin`)
- **One form for create + update** — single component with a `mode: 'create' | 'edit'` discriminated union prop; never two parallel forms (`ListForm`, not `ListCreateForm` + `ListEditForm`). See `.claude/coding-standards.md` for the pattern.

### Review-learned pitfalls

Rules distilled from past BackOffice code reviews — follow unless there's an explicit reason to deviate.

- **Mount only what the user sees.** Tabs, accordions, sheets, modals, popovers and expandable rows render their inner trees only when active — otherwise every hidden panel runs its hooks and queries.
- **Prune transient `Set`/`Map` state when its source list changes.** Local sets like `expandedIds` or `selectedIds` must drop entries that no longer exist in the current page/filter. Use a `useEffect` keyed on the visible-id set.
- **Nullable id → sentinel queryKey + `enabled: false`.** Never do `useQuery({ queryKey: [..., id ?? ''], enabled: id !== null })`: the empty-string fallback collides across every call site that passes `null`. Pattern: `queryKey: id === null ? [...KEY, 'detail', null] : build(id)`.
- **Zod schemas with "at least one of X / Y" must `superRefine`.** A schema that happily parses an all-null record is a client-side bug waiting for a server 4xx.
- **Required form fields: `<FormLabel required>` is sufficient.** Don't duplicate the asterisk manually or add `sr-only "required"` text — that pollutes the input's accessible name.
- **Cap concurrent pending editor rows.** When the user can append new rows that each mount their own `useForm` + queries, allow at most one unsaved pending row at a time.
- **Accessible name contains the visible label.** Do not put an `aria-label` on a control that shows text: it hides the visible text from screen readers and fails axe (`label-content-name-mismatch`). Add the extra context as `sr-only` text inside the control instead, and mark decorative emoji/icons `aria-hidden`.

## Project structure

```
src/
  app/                  # Next.js App Router — pages and layouts only, no business logic
    (public)/           # Pages open to everyone with the full app chrome (SiteShell): [locale] (home), [locale]/legal, feedback…
    (guest)/            # Guest pages reached from a shared link (GuestShell for signed-out visitors: logo, Inspiration, Log in, footer, no bottom bar; SiteShell once signed in): shared lists (/l), guest reservations (/r), [locale]/inspiration…
    (auth)/             # AuthShell pages: /auth/login, /auth/verify-email, /auth/reset-password… and /invites/accept
    (app)/              # Signed-in pages (owners, editors): /lists…, /profile, and [locale]/browse, open to guests — gated by src/middlewares/require-session.ts
    not-found.tsx       # 404 (the lost parcel) inside SiteShell; a route group whose layout has the shell needs its own not-found.tsx without it, or the header shows twice; every route group has an error.tsx rendering RouteErrorState
  components/
    ui/                 # Our restyled primitives (shadcn + Radix) — owned code, see .claude/ui-kit.md
    shared/             # Reusable app-level components (site-shell, appearance-picker…)
  data-access/          # All API calls — mirrors db/ in the API
    _shared/            # Shared infra used across resources (not itself a resource)
      client/           # apiClient: the single SDK client (locale, token, session refresh)
      auth-storage/     # Token + user + session-cookie storage — used by client, middleware, hooks
    <resource>/
      <resource>.api.ts # fetchX(), updateX()… plain async functions
  features/             # Feature logic: TanStack Query hooks + feature-specific components
    <feature>/
      components/
      hooks/
  styles/
    tokens.css          # Design tokens as CSS variables (:root + .dark), consumed by @theme inline in app/globals.css
  lib/
    app-paths.ts        # AppPaths: every route path, incl. the ones reserved by the API emails (WebAppPaths)
    query-client.ts     # TanStack Query client configuration + global mutation error toast
    i18n/               # i18n infrastructure (client provider, locale store, server helper, catalogs)
  proxy.ts              # Edge proxy entry (Next.js 16 — formerly middleware.ts). Next.js requires this exact path. Keep thin: composes helpers from middlewares/
  middlewares/          # Individual middleware helpers, each returns NextResponse | null (null = pass through)
    localize-url.ts     # Redirects unprefixed localized pages, forwards the URL language to server components
    require-session.ts  # Gates signed-in routes (SIGNED_IN_PATH_PREFIXES) on the session cookie
e2e/                    # Playwright smoke specs; support/ holds the route-interception API mock and the axe helper
temp/                   # Git-ignored. temp/design/*.html = design exports (visual specs only)
```

### Routes reserved by the API

The API builds the account email links from `WebAppPaths` in `Keimelion-API/src/shared/mail/mail.links.ts`. These routes must keep existing here, with the token read from the URL **fragment** (`#token=…`, never sent to the server):

| Path                         | Purpose                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| `/auth/verify-email`         | Email verification link                                                                                 |
| `/auth/reset-password`       | Password reset link                                                                                     |
| `/auth/confirm-email-change` | Confirmation of a new account email                                                                     |
| `/auth/<provider>/callback`  | Return from external sign-in, also set in the provider's console (code in the query, not the fragment)  |
| `/invites/accept`            | List invitation link                                                                                    |
| `/r/<reservationId>`         | Manage (view, cancel) a guest reservation: reservation emails and the confirmation of the reserve sheet |

They are declared in `src/lib/app-paths.ts`. Renaming one is a cross-repo change: API first, then here.

### External sign-in (OAuth)

Every provider goes through the same flow (`src/features/auth/external-sign-in.ts`): a full-page redirect with PKCE and no provider script. This app draws `state` and the code verifier and keeps them in `sessionStorage`, `/auth/<provider>/callback` reads the answer once, and the API trades the code. Providers redirect to `NEXT_PUBLIC_WEB_APP_URL`, so an attempt must start and end on that origin. From the sign-up page, which shows the terms, an unknown provider account is created on the way back (`acceptsTerms: true`). From the login page, it is never created without asking (`acceptsTerms: false`): the API answers 404 `OAUTH_ACCOUNT_NOT_FOUND` with the email and a `signUpToken`, the callback page shows `MissingAccountState` with the terms, and its button trades the token for the account (`useExternalSignUp`) without a second trip to the provider. The callback screen stays up for a minimum time (`holdAtLeast`), so that it can be read.

**One account, several ways to log in.** Linking from the profile (`/profile#linked-accounts`) uses the same flow with `linkingUserId` set: the callback calls the link endpoint instead of opening a session, and refuses when somebody else signed in meanwhile. `hasPassword` and `linkedProviders` come from the SDK (`CurrentUserDetail`); never deduce them from `authProvider`. What changed is said by a toast (`sign-in-notices.ts`), after the session is in place so that it speaks the language of the account; the banner at the top of the page (`PageBanner`) is only for the email to confirm and for the password the API removed from an unverified account (`rememberPasswordRemoved()`, kept per user in `localStorage` until closed or replaced). A refused link comes back as `provider` and `error` in the query of the profile and is explained in the section. `/profile?set-password=true` opens the first password form. Every form that chooses a password uses `NewPasswordField` (field and strength meter).

The buttons come first, above the email form (`ExternalSignIn`), one per row, with the real logo and the official colours of the provider (`--provider-button*`) and the whole sentence: Google refuses a button that only says "Google". While the browser leaves, `ProviderDeparture` takes the place of the form through the `status` slot of `AuthShell`; Cancel stops the navigation. A refusal or a cancellation goes back to the page where the visitor started; a refusal carries the provider and the error code in the query, which `external-sign-in-failure.ts` turns into the alert above the form.

To add a provider, once the API has its part (same section in its `CLAUDE.md`) and the new SDK is pinned here, the typecheck fails until these two tables know it:

1. `external-providers.ts`: its name, logo (in `public/`), authorization URL and query.
2. `offered-providers.ts`: the server variable that holds its client id, also added to `.env.example` and to the compose file of the Infra repo. Empty: no button.

Then say on the privacy and cookies pages, in both languages, what the provider gives us and what it learns. The screens, texts, colours, callback page and profile need no change, unless the API gains an error code for this provider: give it a message in `external-sign-in-failure.ts`. The linked accounts of the profile list it on their own.

### Explorer (`/browse`)

`src/features/browse/category-look.ts` is the one category slug → `{ object, colours }` table (shelf, header, product pictures); a slug without a drawing gets the neutral bag. A new category colour needs its day and night tokens: `category-look.test.ts` checks the contrast of every one. The coloured header is the shared `PageStage`, also used by the inspiration index and occasion pages and by `/lists`: the shell headers take their colours from `page-stage.css` (`[data-site-header]`). The API only sorts by trending and newest, and price bounds are inclusive, so budgets end at `.99`.

### My lists (`/lists`)

The header (`ListsStage`) lives in the layout of `(overview)`, so the landscape and the invitation letter stay mounted from `loading.tsx` to the page and to `/lists/new`. `getSeason()` picks the season (the server's date first, the visitor's after hydration), the theme picks day or night, and `SeasonLandscape` (or `OccasionLandscape`) loads that one drawing on demand (`useLoadedLandscape`, not `next/dynamic`: React would hold the loaded drawing back for 300 ms). On a first visit (`FirstVisit`), the occasion picked in the card lives in `first-visit-store.ts`, because the header is in the layout: it swaps the season for the drawing of the occasion, and keeps the card in place once the list is created. The eighteen files of `season-landscape/landscapes/` (seasons and occasions) are generated from the design boards: never edit their paths, ids or classes by hand; they are the only components allowed to hold hex colours. Their looping animations are declared at the top level of the CSS files, never nested under `.season-landscape`: many animated groups live in `<defs>` and are drawn by `<use>`, whose copies ignore a selector with an ancestor outside the group. The sky is a token (`sky-<season>`), not part of the drawing. The page switches at 761 and 1081 px, like the drawings (`lists-grid.ts`), not at `md`/`lg`. `alone-in-row` (`globals.css`) styles a grid item that would sit alone on its row. The layout hydrates before the page: a page component reading a query the layout also reads must wait for `useIsHydrated()`.

### List detail (`/lists/<id>`)

The header (`EditorHeader`) is an `OccasionStage` (shared with `/l`) with the landscape of the list's occasion (`OccasionLandscape`, `other` without one); the actions card and the Share panel overlap its bottom edge. `editor-layout.ts` holds the stage and column classes, shared with the skeleton so nothing moves when the list arrives. The texts stay readable on the drawing through `text-halo.css`: a glow in the `mist-<occasion>` colour that follows the letters (`data-text-halo`), plus an `OccasionMist` from 761 to 1080 px, where the drawing passes behind them; checked by `expectHeaderContrast`. Below `lg`, Share sits in the actions card, or next to the pencil while the list has no gifts.

### Shared list (`/l/<slug>`)

The header (`PublicListHero`) and the one of `/lists/<id>` are the same `OccasionStage` (`src/features/lists/components/occasion-stage.tsx`): landscape of the occasion, veil, halo and mist, with the classes of the details line and the title in `occasion-stage-styles.ts`. The page only sets the height, the bottom padding and `--landscape-top` through `className`. The title and the handwritten kicker (`CountdownKicker`) are in the hero; `PublicListAside` (owner, countdown, description, note, progress) overlaps its bottom edge and is sticky from `lg`. The date shows once: in the hero, then in `PublicListRecap` (occasion, date and title, unfolding at the top of the card) while the hero title is scrolled out of view, from `lg` only. `GiftFilterBar` filters (all, available, under 50, 50 and up) and sorts the gifts in the browser; it goes on one line when its column reaches 760 px (container query). Prices compare in the currency of the first priced gift: the others match no budget and sort last. The bar only shows from four gifts, and a price filter only when it matches one (`getFilterChoices`). Below `lg`, `CompactFilterBar` takes over once the bar is scrolled past. The gifts are vertical cards, two per row below `90rem` and three above; the shop link is a round button on the picture, and the price sits above the full-width action, or beside it from `lg`. In the list order, the gifts already reserved on arrival come last (`useReservedOnArrival`); one reserved during the visit keeps its place. Filtering or sorting changes the cards at once, with a light fade of the whole block, and only the height of the gifts area animates (`useAnimatedHeight`): cards that slide or fade one by one felt like a replacement: apply any new change of filter through `animateChange()`. There is no `loading.tsx`: streaming would answer 200 to an unknown list instead of 404.

### Inspiration list (`/inspiration/<slug>`)

Same bones as `/l`: `InspirationHero` is an `OccasionStage` (back pill, link to the occasion, kicker, title, never a date) and `InspirationAside` (creator, their note, start button, summary) overlaps its bottom edge, sticky from `lg`. `ListStory` opens on the first paragraph of the description; the folded ones stay in the HTML. `GiftFilterBar` is shared with `/l`: each page passes its own pills (`useBudgetOptions` there, `useCategoryOptions` here). The cards of a row share one height: the picture grows, up to a maximum, on the gifts without a note. Below 761 px the start button leaves the card for `MobileStartBar`, stuck to the bottom of the screen. The cover photo only shows on the cards of the index. `PublicListRecap` recalls the occasion and the title in the card while the hero title is out of view, as on `/l`. The banner that invites to create a list closes the page for everyone, signed in or not.

### SEO

`src/features/seo/` owns the sitemap, robots, the canonical and hreflang links (`alternates.ts`) and the JSON-LD (`structured-data.ts`, rendered by `JsonLd`). A new indexable page is added to `localized-path.ts` and `INDEXABLE_STATIC_PATHS`, and declares `alternates: buildLocalizedAlternates(path, locale)` and `openGraph: buildShareMetadata(…)` (`share-metadata.ts`), whose picture is `/<locale>/share-image`. **Inspiration** (`src/features/inspiration/`): an inspiration list lives only under its own language (`list.language`); the other locale answers 308 to it with the query string kept, its alternates hold that single URL (`buildSingleLanguageAlternates`) and the sitemap lists it once. The index and the occasion pages share one header (`InspirationStage`: the colour, title and text follow the occasion) and show the lists of the page language only, newest first; through `buildListingMetadata` they declare hreflang when both languages have lists and are noindex when theirs has none, and the sitemap lists them only in languages that have lists. `fetchInspirationListsOnServer()` and `fetchOccasionTypesOnServer()` keep their response in memory for 60 seconds per language (`src/lib/expiring-cache.ts`), because the API allows a visitor 10 summaries requests a minute. Shared lists (`/l`) and reservations (`/r`) stay noindex.

### data-access/ layer

`data-access/` is the direct equivalent of `db/entities/` in the API:

- Each file exports plain async functions that call the API — no TanStack Query, no hooks
- Functions return the parsed SDK response type
- All API call logic lives here through `apiClient`; features never call `fetch` or the SDK directly
- **No schemas here**: endpoint request and response schemas live in `@keimelion/sdk`; form and URL validation lives in the feature (`<feature>.input-schemas.ts`)
- **`_shared/`** groups every non-resource helper (client, storage). The `_` prefix marks it as shared infra, not a resource
- **Guests use the same `apiClient`**: with no stored token, no `Authorization` header is sent

### features/ layer

- **Hooks** wrap `data-access/` functions with TanStack Query (`useQuery`, `useMutation`)
- **Components** are feature-specific and import from hooks, never from `data-access/` directly

## API contract: `@keimelion/sdk`

The web app has no filesystem dependency on the API. It talks to the API over HTTP through the published [`@keimelion/sdk`](https://www.npmjs.com/package/@keimelion/sdk) package, which is the single source of truth for enums, schemas, types and the HTTP client. The repo clones and runs on its own.

```ts
import { apiClient } from '@/data-access/_shared/client'
import { ApiError } from '@keimelion/sdk/client'
import { ErrorCode, UserRoles } from '@keimelion/sdk/enums'
import type { UserDetailParsed } from '@keimelion/sdk/schemas'
```

- **Contract changes go SDK first, then consumers**: publish the change in `@keimelion/sdk`, bump the pinned version here, then adapt the code. Never redeclare a response or request shape locally.
- **Enums and types** come from `@keimelion/sdk/enums` and `@keimelion/sdk/schemas`. Parsed responses decode timestamps to `Date`.
- **`src/data-access/_shared/client/`** creates the single `apiClient`: auth token, locale (`Accept-Language`) through the `fetch` option, and session refresh through `onUnauthorized` (refresh once, coalesced). It started as a copy of the BackOffice client and now diverges on refresh failures (KEI-222): a 403 `EMAIL_NOT_VERIFIED` keeps the refresh token and cookie and marks the session unverified (no new refresh for 5 minutes, unless `refreshAccessToken()` is called explicitly); a 403 `ACCOUNT_BANNED` clears the session and marks it banned (later 401s reject with `ACCOUNT_BANNED`, the query client drops its cache, no redirect); network errors, timeouts, 429 and 5xx keep the session; any other failure logs out and redirects. Read the state with `getSessionState()` (`active`, `email_not_verified`, `account_banned`, `none`).
- **Errors** are SDK `ApiError` instances (`status`, `code`, `issues`, including client codes `NETWORK_ERROR`, `TIMEOUT`, `ABORTED`, `INVALID_RESPONSE`). Branch on `ErrorCode` values, never on message strings.
- **Form and URL validation** that carries UI copy (messages, `catch` defaults) lives in `src/features/<feature>/<feature>.input-schemas.ts`, reusing SDK constants.

## Commands

```bash
npm run dev        # Start dev server with Turbopack (port 3002 — API 3000, BackOffice 3001)
npm run build      # Production build with Turbopack (output: standalone)
npm start          # Serve the standalone build on port 3002 (copies .next/static and public next to server.js)
npm run lint       # ESLint
npm run format     # Prettier
npm test           # Vitest single-pass
npm run test:watch # Vitest watch mode
npm run test:e2e   # Playwright smoke specs (e2e/) against the built app; run `npm run build` first. Locally reuses a server already on 3002
                   # (start it with API_INTERNAL_URL=http://localhost:3099 so server-rendered guest pages hit the e2e API mock)
```

## Environment

- `NEXT_PUBLIC_API_URL` — base URL of the Keimelion API (e.g. `http://localhost:3000`). Required, inlined at build time.
- `NEXT_PUBLIC_WEB_APP_URL` — public origin of this app (e.g. `http://localhost:3002`), used as `metadataBase` and for absolute share links. Must match the API's `WEB_APP_URL`.
- `NEXT_PUBLIC_EXTENSION_ID` — id of the Keimelion browser extension (Chrome), optional, inlined at build time. Once signed in, `ExtensionSessionOffer` (in the root layout) asks the extension through `chrome.runtime.sendMessage` whether it needs a session; only if it answers yes does the web app create a single-use code (`POST /v1/auth/extension-codes`) and send it, and the extension trades it for a session of its own. Never hand the extension the stored refresh token: the API rotates it on every use, so one of the two would be signed out. Empty: the extension is never asked, and the editor tip, which links to its Chrome Web Store listing (`getExtensionStoreUrl()`), is hidden. Its answer also sets `useExtensionPresence()` (`src/lib/extension-presence.ts`): the tip only shows once it is `absent`. The Explorer card (desktop only, same scene as the home) waits for `absent` when signed in, shows to guests unless `installed`, and is left out of the grid otherwise. The extension lists this app's origin in its `externally_connectable`, which is what exposes `chrome.runtime` to the page.
- `GOOGLE_CLIENT_ID` — server-only, read at runtime by `src/features/auth/offered-providers.ts` and passed to the auth pages as a prop. Id of the Google OAuth client; the API holds the same id and its secret. Empty: no Google button. The Playwright run sets a fake id and answers in place of Google.
- `ENABLE_DEV_PAGES` — server-only, read at runtime. Dev builds always serve the developer pages under `/dev` (`/dev/tokens`); a production build returns 404 for them unless this is `true`. Only the Playwright smoke run sets it, never a deployed environment.
- `API_INTERNAL_URL` — server-only, read at runtime. Base URL server components use to reach the API (e.g. `http://api:3000` in the compose network), falling back to `NEXT_PUBLIC_API_URL`. Server requests forward the visitor IP from the proxy's `X-Real-IP`, else the last `X-Forwarded-For` entry. The Playwright run points it at its node mock (`e2e/support/server-api-mock.ts`, port 3099).

Node 26 (`.nvmrc`).
