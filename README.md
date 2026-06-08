# PromptForge

A community-driven Q&A and knowledge-sharing platform built specifically for the AI prompt engineering community. Think Stack Overflow, but purpose-built for AI prompts, LLM workflows, and model-specific techniques.

## Features

### Content Types
- **Questions** — Get help with specific prompt engineering problems
- **Discussions** — Start conversations about techniques and best practices
- **Tutorials** — Share step-by-step guides and workflows
- **Showcases** — Show off your work and results

### Community Features
- **Voting System** — Upvote/downvote on posts and answers with score tracking
- **Answers & Comments** — Markdown-powered answers with accepted answer marking and threaded comments
- **Reputation System** — Earn points for contributions; unlock privileges as you level up (create tags at 50, edit posts at 100, downvote at 250, moderator tools at 1000)
- **Badge System** — 8 auto-awarded badges (First Post, Good Answer, Guru, Contributor, etc.)
- **User Profiles** — Bio, reputation, badges, and post history

### AI Model Tagging
Tag posts by specific LLM models (GPT-4o, Claude 3.5 Sonnet, Llama 3, Gemini Pro, etc.) with 23 model tags across 7 providers: OpenAI, Anthropic, Meta, Google, Mistral AI, Stability AI, and Midjourney.

### Search & Discovery
- Full-text search on post titles and bodies
- Filter by content type (question, discussion, tutorial, showcase)
- Sort by relevance, newest, or most votes
- Browse and filter by tags

### Admin Moderation
- View all posts with status filters
- Remove and restore posts
- Authentication-protected admin panel

### Design
- **Dark/Light Theme** — Dark mode by default, toggle in sidebar, persisted in localStorage
- **Clean UI** — Sky accent color scheme, Geist font family, responsive components
- **Loading States** — Skeleton loaders for posts, profiles, and tags

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router, Turbopack) + React 19 |
| Language | TypeScript 5 (strict mode) |
| Styling | Tailwind CSS v4 |
| Backend | [InsForge](https://insforge.dev) (Postgres, Auth, Storage, Edge Functions, Realtime) |
| Validation | Zod v4 |
| Markdown | react-markdown + remark-gfm + rehype-highlight |

## Project Structure

```
rep14/
├── frontend/                  # Next.js application
│   ├── src/
│   │   ├── app/               # App Router pages (login, signup, questions, tags, users, search, settings, admin)
│   │   ├── components/        # Reusable UI components (posts, answers, comments, tags, search, layout)
│   │   ├── lib/               # Business logic (auth, queries, validation, security, reputation, badges)
│   │   ├── types/             # TypeScript interfaces
│   │   └── middleware.ts      # Security headers + rate limiting
│   ├── public/                # Static assets
│   └── package.json
├── migrations/                # 15+ SQL migrations (schema, RLS policies, seed data)
├── .insforge/                 # InsForge project config
└── plan.md                    # Implementation plan
```

## Getting Started

### Prerequisites
- Node.js 18+
- An [InsForge](https://insforge.dev) project (or compatible Postgres backend)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd rep14

# Install frontend dependencies
cd frontend
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your InsForge credentials
```

### Environment Variables

```env
NEXT_PUBLIC_INSFORGE_URL=https://your-project.insforge.app
NEXT_PUBLIC_INSFORGE_ANON_KEY=your-anon-key
```

### Development

```bash
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build

```bash
npm run build
npm start
```

## Database Schema

The project includes 15+ SQL migrations covering:
- **profiles** — User profiles linked to auth
- **posts** — Questions, discussions, tutorials, showcases with vote/view counts
- **answers** — Answers with accepted marking and vote counts
- **votes** — Polymorphic voting (posts and answers)
- **tags / model_tags** — Topic and LLM model tagging
- **comments** — Threaded comments on posts
- **badges / user_badges** — Badge system
- **post_edits** — Edit history tracking
- **image_uploads** — Image upload tracking with rate limits
- **RLS policies** — Row-Level Security on all tables

## Security

- Content Security Policy and security headers via middleware
- API rate limiting (100 requests/minute per IP)
- Input validation with Zod schemas on all forms
- XSS sanitization and dangerous pattern detection
- URL validation with domain whitelists
- Row-Level Security policies on all database tables

## License

MIT
