# PromptForge — Implementation Plan v3

## App Name
**PromptForge** — or alternatives: **SkillStack**, **AIThreads**, **PromptStack**. Open to feedback.

---

## Existing Codebase Audit

### What Already Exists

| Area | Path | Status |
|------|------|--------|
| Next.js 16 + React 19 + Tailwind v4 | `frontend/` | Done |
| InsForge SDK client | `frontend/src/lib/insforge.ts` | Done |
| 7 SQL migrations (questions, answers, votes, tags, profiles, images, bookmarks, follows) | `migrations/` | Done |
| Dark/light theme system (amber accent `#f59e0b`) | `frontend/src/app/globals.css` | Done |
| ThemeProvider + Sidebar layout | `frontend/src/app/layout.tsx` | Done |
| UI components (Card, Badge, Button, Tag, VoteButton) | `frontend/src/components/ui/` | Done |
| Header component | `frontend/src/components/layout/Header.tsx` | Done |
| Home page with mock data | `frontend/src/app/page.tsx` | Done |
| Questions pages (list + detail + ask) | `frontend/src/app/questions/` | Exists |
| Gallery page | `frontend/src/app/gallery/page.tsx` | Exists |
| Prompts page | `frontend/src/app/prompts/page.tsx` | Exists |
| Tags page | `frontend/src/app/tags/page.tsx` | Exists |
| Utils (formatRelativeTime, cn) | `frontend/src/lib/utils.ts` | Done |

### What Needs to Change

| Existing | Target | Action |
|----------|--------|--------|
| Amber accent (`#f59e0b`) | Sky accent (`#0ea5e9`) | Edit `globals.css` |
| Inter font | Geist Sans + Geist Mono | Edit `layout.tsx`, install fonts |
| `questions` table | `posts` table with `content_type` column | New migration |
| `profiles` table | Align with InsForge `auth.users` | New migration or view |
| Mock data on home page | Real InsForge queries | Rewrite `page.tsx` |
| No auth pages | `/login`, `/signup` | Create new pages |
| No user profiles | `/users/[username]` | Create new pages |
| No search page | `/search` | Create new page |
| No settings page | `/settings` | Create new page |
| Gallery/Prompts pages | Not in MVP | Remove or keep (TBD) |

---

## MVP Scope

**Ship a working beta with these features only:**

| Feature | Details |
|---------|---------|
| **Auth** | Email/password + Google OAuth. Email verification, password reset. |
| **Posts** | 4 types: Question, Discussion, Tutorial, Showcase. Markdown editor with image upload. Free tier limits: max 3 images/post, 5 MB/file, 10 images/user/day. |
| **Tags** | Admin-created tags. Multi-tag per post. |
| **Voting** | Upvote/downvote. One vote per user, undoable. Net score displayed. |
| **Answers/Comments** | Threaded comments on posts. Question posts can accept one best answer. |
| **User Profiles** | Avatar, bio, reputation score, post history, badges earned. |
| **Search** | Full-text search on post titles + body. Filter by tag, type, date. |
| **Model Tags** | Static list of LLM/model versions (GPT-4, Claude 3, Llama 3, etc.) users tag posts with. |
| **Dark/Light Mode** | Dark default, toggle in nav. Persisted in localStorage. |

**Not in MVP** (moved to later phases):
- Prompt playground
- Image gallery
- Collections/bookmarks
- Follow system
- Notifications
- Leaderboards
- AI recommendations
- Weekly digests
- Side-by-side comparison
- Prompt versioning

---

## Database Schema (MVP)

```
users (or profiles — align with InsForge auth)
  id (uuid, PK, references auth.users)
  email (text, unique)
  username (text, unique)
  display_name (text)
  avatar_url (text)
  bio (text)
  reputation (int, default 0)
  role (enum: user, moderator, admin)
  created_at (timestamptz)
  updated_at (timestamptz)

posts (rename from questions)
  id (uuid, PK)
  author_id (uuid, FK users)
  title (text)
  body (text) -- markdown
  content_type (enum: question, discussion, tutorial, showcase)
  status (enum: published, draft, archived, removed)
  upvotes (int, default 0)
  downvotes (int, default 0)
  answer_count (int, default 0)
  view_count (int, default 0)
  accepted_answer_id (uuid, nullable, FK answers)
  created_at (timestamptz)
  updated_at (timestamptz)

tags
  id (uuid, PK)
  name (text, unique) -- lowercase, slug-style
  description (text)
  post_count (int, default 0)
  created_by_admin (bool)
  created_at (timestamptz)

post_tags
  post_id (uuid, FK posts)
  tag_id (uuid, FK tags)
  PRIMARY KEY (post_id, tag_id)

model_tags
  id (uuid, PK)
  name (text, unique) -- e.g. "GPT-4o", "Claude 3.5 Sonnet"
  provider (text) -- e.g. "OpenAI", "Anthropic"

post_model_tags
  post_id (uuid, FK posts)
  model_tag_id (uuid, FK model_tags)
  PRIMARY KEY (post_id, model_tag_id)

answers
  id (uuid, PK)
  post_id (uuid, FK posts)
  author_id (uuid, FK users)
  body (text) -- markdown
  is_accepted (bool, default false)
  upvotes (int, default 0)
  downvotes (int, default 0)
  created_at (timestamptz)
  updated_at (timestamptz)

votes
  id (uuid, PK)
  user_id (uuid, FK users)
  post_id (uuid, nullable, FK posts)
  answer_id (uuid, nullable, FK answers)
  direction (enum: up, down)
  created_at (timestamptz)
  UNIQUE constraint: one vote per user per post/answer

badges
  id (uuid, PK)
  name (text, unique)
  description (text)
  icon (text)
  threshold (int) -- reputation needed

user_badges
  user_id (uuid, FK users)
  badge_id (uuid, FK badges)
  earned_at (timestamptz)
  PRIMARY KEY (user_id, badge_id)

post_edits
  id (uuid, PK)
  post_id (uuid, FK posts)
  editor_id (uuid, FK users)
  old_body (text)
  new_body (text)
  edited_at (timestamptz)

image_uploads
  id (uuid, PK)
  user_id (uuid, FK users)
  post_id (uuid, nullable, FK posts)
  file_key (text) -- InsForge storage key
  file_url (text)
  file_size (int) -- bytes, max 5 MB
  created_at (timestamptz)
  INDEX on (user_id, created_at) for rate limit queries (daily count)
```

---

## Security

### Threat Model

| Attack | Vector | Mitigation |
|--------|--------|------------|
| **XSS** | Malicious markdown/HTML in posts, comments, answers | Sanitize with `rehype-sanitize` on render. Never use `dangerouslySetInnerHTML`. Strip `<script>`, `<iframe>`, event handlers. |
| **CSRF** | Forged requests from other sites | Next.js Server Actions include built-in CSRF tokens. For API routes, validate `Origin` header against allowed domains. |
| **SQL Injection** | User input in queries | InsForge SDK parameterizes all queries. Never interpolate user input into raw SQL. Use `db query` only for admin/debug, not app code. |
| **Clickjacking** | Embed site in iframe to trick clicks | Set `X-Frame-Options: DENY` and `Content-Security-Policy: frame-ancestors 'none'` headers. |
| **Open Redirects** | Login redirect param points to malicious site | Whitelist allowed redirect URLs in `insforge.toml` `[auth].allowed_redirect_urls`. Reject any redirect not in the list. |
| **File Upload Abuse** | Malicious files, oversized uploads, wrong types | Validate MIME type + extension server-side. Max 5 MB. Accept only `image/png`, `image/jpeg`, `image/gif`, `image/webp`. Scan with edge function before storage. |
| **Brute Force** | Credential stuffing on login/signup | InsForge auth has built-in rate limiting. Add exponential backoff on client-side retry. Lock account after 10 failed attempts. |
| **Session Hijacking** | Stolen auth tokens | Cookies: `httpOnly`, `secure`, `sameSite=lax`, `path=/`. Never store tokens in localStorage. Use InsForge SDK session management. |
| **Information Disclosure** | Error messages leak internals | Custom error pages (`error.tsx`, `not-found.tsx`). Never expose stack traces or DB errors to client. Log server-side only. |
| **Supply Chain** | Compromised npm packages | Pin dependencies in `package.json`. Run `npm audit` in CI. Use `npm ci` for deploys. |

### Security Checklist

| Layer | Implementation |
|-------|----------------|
| **Headers** | Add `security-headers` middleware in `frontend/src/middleware.ts`: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy |
| **Input Validation** | Zod schemas on all forms (client + server). Validate post titles (max 200 chars), bodies (max 50k chars), tags (max 5), usernames (alphanumeric + hyphens). |
| **Markdown Rendering** | `rehype-sanitize` with strict allowlist: headings, bold, italic, links (no `javascript:`), code blocks, images (from trusted domains only). |
| **Auth** | HttpOnly secure cookies. Email verification required before posting. Password min 8 chars. Session expiry: 7 days. |
| **RLS** | Every table has RLS policies. Users can only modify their own data. Admin/mod roles checked in policy functions. |
| **File Uploads** | Server-side validation: file size, MIME type, extension. Store in private bucket, serve via signed URLs. |
| **Rate Limiting** | RLS functions for: posts (10/hr), votes (50/hr), image uploads (10/day). Edge function for login attempt limiting. |
| **Dependencies** | `npm audit` in CI. Dependabot or Renovate for automated updates. |

---

## Key UX Flows

### 1. Ask a Question
```
Click "Ask" → Form with:
  - Title (required)
  - Content type selector (Question selected by default)
  - Markdown editor (required)
  - Tag picker (1-5 tags, search/autocomplete)
  - Model version picker (optional, multi-select)
  - Preview tab
Submit → Post created as "published" → Redirect to post page
```

### 2. Browse Feed
```
Home page shows:
  - Tab bar: Trending | Recent | Unanswered
  - Post cards: title, tags, vote score, answer count, author, time ago
  - Sidebar: popular tags, top contributors
  - Sort dropdown: votes, newest, active
```

### 3. Post Detail
```
Post page shows:
  - Full markdown body (rendered)
  - Tags + model badges below title
  - Vote buttons (left side, vertical)
  - Author card (avatar, name, reputation)
  - Edit link (if author)
  - Comments section (threaded, markdown)
  - Answers section (sorted by votes, accepted first)
  - "Accept answer" button (question author only, one accepted)
```

### 4. Search
```
Search bar in nav → Instant results dropdown
Full search page → Filters: content type, tags, model, date range, sort
Results show: title snippet, tags, vote score, answer count
```

---

## Reputation System

| Action | Points |
|--------|--------|
| Post upvote received | +10 |
| Answer upvote received | +15 |
| Answer accepted | +25 |
| Post upvote given | +1 |
| Answer upvote given | +1 |
| Post downvote received | -2 |
| Answer downvote received | -2 |

**Reputation gates:**
- 0: Create posts, vote
- 50: Create tags (pending approval)
- 100: Edit own posts
- 250: Downvote others
- 500: Edit any post (suggested edits)
- 1000: Moderator tools (close/reopen, delete)

---

## Badge System

| Badge | Threshold | Type |
|-------|-----------|------|
| First Post | 1 post | bronze |
| Popular Question | 10 votes on question | bronze |
| Good Answer | 5 votes on answer | bronze |
| Great Answer | 25 votes on answer | silver |
| Famous Question | 100 views | bronze |
| Notable Question | 1000 views | silver |
| Guru | 500 reputation | gold |
| Contributor | 20 votes cast | bronze |

---

## Design System

- **Font:** Geist Sans + Geist Mono (install via `npm install @vercel/geist`)
- **Colors (dark mode):** `zinc-950` bg, `zinc-900` cards, `zinc-800` borders, `sky-500` accent (#0ea5e9), `zinc-400` muted
- **Colors (light mode):** `white` bg, `zinc-50` cards, `zinc-200` borders, `sky-600` accent
- **Components:** Existing Card, Badge, Button, Tag, VoteButton + new shadcn/ui as needed
- **Icons:** Lucide (install `lucide-react`)
- **Markdown:** `react-markdown` + `remark-gfm` + `rehype-highlight`
- **Layout:** Existing Sidebar + main content (keep, refine)

---

## Routes (MVP)

```
/                          → Home feed (trending/recent/unanswered tabs)
/login                     → Login form
/signup                    → Signup form
/questions                 → All questions (same as home, filtered)
/questions/ask             → Create post form (existing path)
/questions/[id]            → Post detail + answers (existing path)
/tags                      → Browse all tags (existing path)
/tags/[slug]               → Posts by tag
/posts/[id]                → Alias redirect to /questions/[id] (or use this as primary)
/users                     → Browse users
/users/[username]          → User profile
/search                    → Full search page with filters
/settings                  → Account settings (display name, bio, avatar)
```

---

## Implementation Phases

### Phase 1 — Fix Foundation (Day 1-2)

**Goal:** Working auth + aligned schema + updated design system

| Task | File(s) | Details |
|------|---------|---------|
| Update accent color | `globals.css` | Change `#f59e0b` → `#0ea5e9` (sky-500) throughout |
| Install Geist font | `package.json`, `layout.tsx` | `npm install @vercel/geist`, update font import |
| Install Lucide icons | `package.json` | `npm install lucide-react` |
| Install markdown deps | `package.json` | `npm install react-markdown remark-gfm rehype-highlight rehype-sanitize` |
| Install validation deps | `package.json` | `npm install zod` for form + input validation |
| Security headers middleware | `src/middleware.ts` | CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy |
| Create migration: rename questions → posts | `migrations/` | ALTER TABLE or new migration adding `content_type`, `status` columns |
| Create migration: align profiles with auth.users | `migrations/` | Ensure profiles FK references `auth.users(id)` |
| Create migration: add model_tags + post_model_tags | `migrations/` | New tables for LLM version tagging |
| Create migration: add post_edits | `migrations/` | Edit history table |
| Create migration: add image_uploads + rate limit function | `migrations/` | Track uploads, create `check_upload_rate_limit(user_id)` function for RLS |
| Auth pages | `src/app/login/page.tsx`, `src/app/signup/page.tsx` | Email/password + Google OAuth |
| Auth integration | `src/lib/insforge.ts` | Add auth helpers, session management, secure cookie config |
| Open redirect guard | `src/lib/auth.ts` | Validate redirect URLs against whitelist in `insforge.toml` |
| Remove or park gallery/prompts pages | `src/app/gallery/`, `src/app/prompts/` | Not in MVP — delete or move to `_archive/` |

### Phase 2 — Core Q&A (Day 2-4)

**Goal:** Create, browse, vote, and answer posts

| Task | File(s) | Details |
|------|---------|---------|
| Rewrite home page | `src/app/page.tsx` | Replace mock data with InsForge queries, real vote scores |
| Post list component | `src/components/posts/PostCard.tsx` | Card with title, tags, votes, answer count, author |
| Ask page | `src/app/questions/ask/page.tsx` | Markdown editor, tag picker, model tag picker, preview |
| Post detail page | `src/app/questions/[id]/page.tsx` | Full markdown render, vote buttons, answers section |
| Voting system | `src/components/ui/VoteButton.tsx` | Update to use InsForge votes table, one per user |
| Answers section | `src/components/answers/AnswerList.tsx` | List answers, sort by votes, accepted first |
| Answer form | `src/components/answers/AnswerForm.tsx` | Markdown editor for submitting answers |
| Accept answer | `src/components/answers/AcceptButton.tsx` | Question author can accept one answer |
| Comments | `src/components/comments/CommentSection.tsx` | Threaded comments on posts |
| Tag system | `src/app/tags/page.tsx` | Browse tags, show post count |
| Tag detail page | `src/app/tags/[slug]/page.tsx` | Posts filtered by tag |
| Model tags seed data | `migrations/` | Insert GPT-4, Claude 3, Llama 3, etc. |

### Phase 3 — Users & Discovery (Day 4-5)

**Goal:** User profiles, reputation, search

| Task | File(s) | Details |
|------|---------|---------|
| User profile page | `src/app/users/[username]/page.tsx` | Avatar, bio, reputation, post history |
| Users list page | `src/app/users/page.tsx` | Browse all users |
| Reputation calculation | `src/lib/reputation.ts` | Server function to calculate/update reputation on vote/accept |
| Badge system | `src/lib/badges.ts` | Auto-award badges on thresholds |
| Badge seed data | `migrations/` | Insert initial badges |
| Search page | `src/app/search/page.tsx` | Full-text search with filters |
| Search API | `src/app/api/search/route.ts` or InsForge RPC | Search posts by title + body |
| Home feed tabs | `src/app/page.tsx` | Trending / Recent / Unanswered tabs with real queries |

### Phase 4 — Polish & Launch (Day 5-7)

**Goal:** Error states, mobile, SEO, moderation

| Task | File(s) | Details |
|------|---------|---------|
| Settings page | `src/app/settings/page.tsx` | Edit display name, bio, avatar |
| Empty states | All pages | "No posts yet", "No answers", etc. |
| Loading skeletons | All pages | Skeleton cards, profile skeletons |
| Error pages | `src/app/not-found.tsx`, `src/app/error.tsx` | 404, generic error. Never expose stack traces. |
| SEO | `layout.tsx`, each page | Meta tags, Open Graph, description |
| Mobile responsive | All components | Sidebar collapse, responsive cards |
| Rate limiting | InsForge RLS + middleware | Posts (10/hr), votes (50/hr), image uploads (10/day). Free tier: 3 images/post, 5 MB/file. |
| Post edit history | `src/app/questions/[id]/edit/page.tsx` | Edit form + history log |
| Admin moderation | `src/app/admin/page.tsx` | View flagged content, remove posts |
| Accessibility pass | All components | Keyboard nav, aria labels, focus management |
| Input validation audit | All forms | Zod schemas on every form. Client + server validation. Max lengths enforced. |
| Markdown render audit | All markdown components | Verify `rehype-sanitize` blocks `<script>`, `<iframe>`, `javascript:` URLs |
| File upload validation | Edge function or API route | MIME type + extension check. Reject non-image files. Size limit enforced. |
| Security headers audit | `src/middleware.ts` | Verify CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy all present |
| `npm audit` | CI pipeline | Fix any critical/high vulnerabilities before launch |

---

## File Structure (Target)

```
frontend/src/
├── middleware.ts            (new: security headers, CSRF checks, rate limiting)
├── app/
│   ├── layout.tsx              (update: Geist font, metadata)
│   ├── page.tsx                (rewrite: real data)
│   ├── globals.css             (update: sky accent)
│   ├── login/page.tsx          (new)
│   ├── signup/page.tsx         (new)
│   ├── settings/page.tsx       (new)
│   ├── search/page.tsx         (new)
│   ├── questions/
│   │   ├── page.tsx            (rewrite: real data)
│   │   ├── ask/page.tsx        (rewrite: full form)
│   │   └── [id]/
│   │       ├── page.tsx        (rewrite: full detail)
│   │       └── edit/page.tsx   (new)
│   ├── tags/
│   │   ├── page.tsx            (rewrite: real data)
│   │   └── [slug]/page.tsx     (new)
│   ├── users/
│   │   ├── page.tsx            (new)
│   │   └── [username]/page.tsx (new)
│   ├── admin/page.tsx          (new)
│   ├── not-found.tsx           (new)
│   └── error.tsx               (new)
├── components/
│   ├── layout/
│   │   ├── Header.tsx          (update: search bar, auth state)
│   │   ├── Sidebar.tsx         (update: nav links, auth state)
│   │   └── ThemeToggle.tsx     (extract from ThemeProvider)
│   ├── posts/
│   │   ├── PostCard.tsx        (new)
│   │   ├── PostList.tsx        (new)
│   │   └── PostEditor.tsx      (new)
│   ├── answers/
│   │   ├── AnswerList.tsx      (new)
│   │   ├── AnswerForm.tsx      (new)
│   │   └── AcceptButton.tsx    (new)
│   ├── comments/
│   │   └── CommentSection.tsx  (new)
│   ├── tags/
│   │   ├── TagPicker.tsx       (new)
│   │   └── ModelTagPicker.tsx  (new)
│   ├── users/
│   │   ├── UserProfile.tsx     (new)
│   │   └── UserCard.tsx        (new)
│   ├── search/
│   │   └── SearchBar.tsx       (new)
│   ├── ui/                     (keep existing + add as needed)
│   │   ├── Badge.tsx
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Tag.tsx
│   │   ├── VoteButton.tsx      (update: InsForge integration)
│   │   ├── Avatar.tsx          (new)
│   │   ├── Textarea.tsx        (new)
│   │   ├── Input.tsx           (new)
│   │   ├── Select.tsx          (new)
│   │   ├── Tabs.tsx            (new)
│   │   ├── Toast.tsx           (new)
│   │   └── Skeleton.tsx        (new)
│   └── providers/
│       └── ThemeProvider.tsx   (keep)
├── lib/
│   ├── insforge.ts             (keep, add auth helpers)
│   ├── utils.ts                (keep)
│   ├── reputation.ts           (new)
│   ├── badges.ts               (new)
│   ├── queries.ts              (new: shared DB queries)
│   ├── validation.ts           (new: Zod schemas for all inputs)
│   └── security.ts             (new: sanitization, redirect validation)
└── types/
    └── index.ts                (new: TypeScript interfaces)
```

---

## Key Decisions to Make Before Starting

1. **Gallery/Prompts pages** — Delete or keep parked?
2. **Route naming** — `/questions/[id]` or `/posts/[id]`?
3. **Inscriptions** — Should signup require email verification before posting?
4. **Tag creation** — Admin-only at launch, or allow community suggestions later?

---

## Context for Next Session

When resuming, tell the agent:
> "Read `plan.md` in the project root. It contains the full implementation plan with existing codebase audit, schema, phases, and file structure. Start from Phase 1."
