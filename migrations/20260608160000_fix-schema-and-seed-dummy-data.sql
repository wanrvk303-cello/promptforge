-- ============================================================
-- STEP 1: Fix schema mismatches between migrations and app code
-- ============================================================

-- tags columns already added (post_count, created_by_admin) via earlier query
-- question_tags already renamed to post_tags with post_id column

-- Rename questions to posts
ALTER TABLE questions RENAME TO posts;

-- Add missing columns to posts
ALTER TABLE posts ADD COLUMN content_type TEXT DEFAULT 'question' CHECK (content_type IN ('question', 'discussion', 'tutorial', 'showcase'));
ALTER TABLE posts ADD COLUMN status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft', 'archived', 'removed'));
ALTER TABLE posts ADD COLUMN accepted_answer_id UUID REFERENCES answers(id) ON DELETE SET NULL;

-- Update answers FK to reference posts
ALTER TABLE answers DROP CONSTRAINT IF EXISTS answers_question_id_fkey;
ALTER TABLE answers RENAME COLUMN question_id TO post_id;
ALTER TABLE answers ADD CONSTRAINT answers_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;

-- Create indexes for posts
CREATE INDEX idx_posts_content_type ON posts(content_type);
CREATE INDEX idx_posts_status ON posts(status);

-- Update posts RLS policies
DROP POLICY IF EXISTS "Allow public read access" ON posts;
CREATE POLICY "Allow public read access" ON posts
  FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Authors can insert their own posts" ON posts;
CREATE POLICY "Authors can insert their own posts"
  ON posts FOR INSERT WITH CHECK (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can update their own posts" ON posts;
CREATE POLICY "Authors can update their own posts"
  ON posts FOR UPDATE USING (auth.uid() = author_id);

DROP POLICY IF EXISTS "Authors can delete their own posts" ON posts;
CREATE POLICY "Authors can delete their own posts"
  ON posts FOR DELETE USING (auth.uid() = author_id);

-- ============================================================
-- STEP 2: Create missing tables
-- ============================================================

-- model_tags
CREATE TABLE model_tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE post_model_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  model_tag_id UUID REFERENCES model_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, model_tag_id)
);

ALTER TABLE model_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_model_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Model tags are viewable by everyone"
  ON model_tags FOR SELECT USING (true);

CREATE POLICY "Authenticated users can insert model tags"
  ON model_tags FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Post model tags are viewable by everyone"
  ON post_model_tags FOR SELECT USING (true);

CREATE POLICY "Users can add model tags to their posts"
  ON post_model_tags FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM posts WHERE posts.id = post_id AND posts.author_id = auth.uid())
  );

CREATE POLICY "Users can remove model tags from their posts"
  ON post_model_tags FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM posts WHERE posts.id = post_id AND posts.author_id = auth.uid())
  );

-- post_edits
CREATE TABLE post_edits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  editor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  old_body TEXT NOT NULL,
  new_body TEXT NOT NULL,
  edited_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE post_edits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Edit history is viewable by everyone"
  ON post_edits FOR SELECT USING (true);

CREATE POLICY "Authors can insert edit history"
  ON post_edits FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM posts WHERE posts.id = post_id AND posts.author_id = auth.uid())
  );

CREATE INDEX idx_post_edits_post ON post_edits(post_id, edited_at DESC);

-- badges
CREATE TABLE badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  threshold INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE user_badges (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);

ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Badges are viewable by everyone"
  ON badges FOR SELECT USING (true);

CREATE POLICY "User badges are viewable by everyone"
  ON user_badges FOR SELECT USING (true);

-- ============================================================
-- STEP 3: Seed reference data
-- ============================================================

INSERT INTO tags (name, slug, description, color, post_count, created_by_admin, usage_count) VALUES
  ('gpt-4', 'gpt-4', 'OpenAI GPT-4 model prompts and techniques', '#10A37F', 0, true, 0),
  ('gpt-4o', 'gpt-4o', 'OpenAI GPT-4o model prompts and techniques', '#10A37F', 0, true, 0),
  ('claude', 'claude', 'Anthropic Claude model prompts and techniques', '#D4A574', 0, true, 0),
  ('llama', 'llama', 'Meta Llama model prompts and techniques', '#0668E1', 0, true, 0),
  ('gemini', 'gemini', 'Google Gemini model prompts and techniques', '#4285F4', 0, true, 0),
  ('midjourney', 'midjourney', 'Midjourney image generation prompts', '#5865F2', 0, true, 0),
  ('stable-diffusion', 'stable-diffusion', 'Stable Diffusion image generation prompts', '#A855F7', 0, true, 0),
  ('dall-e', 'dall-e', 'DALL-E image generation prompts', '#10A37F', 0, true, 0),
  ('prompt-engineering', 'prompt-engineering', 'General prompt engineering techniques', '#F59E0B', 0, true, 0),
  ('chain-of-thought', 'chain-of-thought', 'Chain-of-thought prompting methods', '#6366F1', 0, true, 0),
  ('few-shot', 'few-shot', 'Few-shot learning prompts', '#EC4899', 0, true, 0),
  ('system-prompts', 'system-prompts', 'System prompt design and optimization', '#8B5CF6', 0, true, 0),
  ('json-output', 'json-output', 'Structured JSON output prompts', '#14B8A6', 0, true, 0),
  ('code-generation', 'code-generation', 'Code generation and review prompts', '#3B82F6', 0, true, 0),
  ('summarization', 'summarization', 'Text summarization prompts', '#F97316', 0, true, 0),
  ('translation', 'translation', 'Language translation prompts', '#06B6D4', 0, true, 0),
  ('creative-writing', 'creative-writing', 'Creative writing and storytelling prompts', '#E11D48', 0, true, 0),
  ('data-analysis', 'data-analysis', 'Data analysis and visualization prompts', '#10B981', 0, true, 0),
  ('customer-support', 'customer-support', 'Customer support automation prompts', '#F59E0B', 0, true, 0),
  ('education', 'education', 'Educational content and tutoring prompts', '#8B5CF6', 0, true, 0)
ON CONFLICT (name) DO NOTHING;

INSERT INTO model_tags (name, provider) VALUES
  ('GPT-4', 'OpenAI'),
  ('GPT-4o', 'OpenAI'),
  ('GPT-4o Mini', 'OpenAI'),
  ('GPT-4 Turbo', 'OpenAI'),
  ('Claude 3 Opus', 'Anthropic'),
  ('Claude 3 Sonnet', 'Anthropic'),
  ('Claude 3 Haiku', 'Anthropic'),
  ('Claude 3.5 Sonnet', 'Anthropic'),
  ('Claude 3.5 Haiku', 'Anthropic'),
  ('Llama 3 8B', 'Meta'),
  ('Llama 3 70B', 'Meta'),
  ('Llama 3.1 405B', 'Meta'),
  ('Gemini Pro', 'Google'),
  ('Gemini Ultra', 'Google'),
  ('Gemini 1.5 Pro', 'Google'),
  ('Gemini 2.0 Flash', 'Google'),
  ('Mistral Large', 'Mistral AI'),
  ('Mixtral 8x7B', 'Mistral AI'),
  ('DALL-E 3', 'OpenAI'),
  ('Stable Diffusion XL', 'Stability AI'),
  ('Midjourney v6', 'Midjourney')
ON CONFLICT (name) DO NOTHING;

INSERT INTO badges (name, description, icon, threshold) VALUES
  ('First Post', 'Created your first post', 'edit', 1),
  ('Popular Question', 'Received 10 votes on a question', 'trending-up', 10),
  ('Good Answer', 'Received 5 votes on an answer', 'message-circle', 5),
  ('Great Answer', 'Received 25 votes on an answer', 'star', 25),
  ('Famous Question', 'Question reached 100 views', 'eye', 100),
  ('Notable Question', 'Question reached 1000 views', 'award', 1000),
  ('Guru', 'Earned 500 reputation points', 'crown', 500),
  ('Contributor', 'Cast 20 votes', 'thumbs-up', 20)
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- STEP 3a: Fix votes table (add post_id, answer_id, direction)
-- ============================================================

ALTER TABLE votes ALTER COLUMN target_id DROP NOT NULL;
ALTER TABLE votes ALTER COLUMN target_type DROP NOT NULL;
ALTER TABLE votes ALTER COLUMN value DROP NOT NULL;
ALTER TABLE votes ADD COLUMN post_id UUID REFERENCES posts(id) ON DELETE CASCADE;
ALTER TABLE votes ADD COLUMN answer_id UUID REFERENCES answers(id) ON DELETE CASCADE;
ALTER TABLE votes ADD COLUMN direction TEXT CHECK (direction IN ('up', 'down'));

-- ============================================================
-- STEP 3b: Fix comments table (add post_id)
-- ============================================================

ALTER TABLE comments ALTER COLUMN target_id DROP NOT NULL;
ALTER TABLE comments ALTER COLUMN target_type DROP NOT NULL;
ALTER TABLE comments ADD COLUMN post_id UUID REFERENCES posts(id) ON DELETE CASCADE;

-- ============================================================
-- STEP 3.5: Fix handle_new_user trigger for InsForge schema
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.profile->>'username',
    NEW.profile->>'full_name',
    NEW.profile->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

-- ============================================================
-- STEP 4: Create dummy users via auth.users
-- ============================================================

INSERT INTO auth.users (id, email, password, email_verified, created_at, updated_at, profile, metadata, is_project_admin, is_anonymous) VALUES
  ('a1b2c3d4-e5f6-7890-abcd-ef1234567890', 'alice@example.com', '$2a$10$dummyhash1234567890123456789012345678901234567890', true, now(), now(),
   '{"username": "alice_prompts", "full_name": "Alice Chen", "avatar_url": null}'::jsonb,
   '{"provider": "email", "providers": ["email"]}'::jsonb,
   false, false),

  ('b2c3d4e5-f6a7-8901-bcde-f12345678901', 'bob@example.com', '$2a$10$dummyhash1234567890123456789012345678901234567890', true, now(), now(),
   '{"username": "bob_research", "full_name": "Bob Martinez", "avatar_url": null}'::jsonb,
   '{"provider": "email", "providers": ["email"]}'::jsonb,
   false, false),

  ('c3d4e5f6-a7b8-9012-cdef-123456789012', 'carol@example.com', '$2a$10$dummyhash1234567890123456789012345678901234567890', true, now(), now(),
   '{"username": "carol_dev", "full_name": "Carol Kim", "avatar_url": null}'::jsonb,
   '{"provider": "email", "providers": ["email"]}'::jsonb,
   false, false),

  ('d4e5f6a7-b8c9-0123-defa-234567890123', 'dave@example.com', '$2a$10$dummyhash1234567890123456789012345678901234567890', true, now(), now(),
   '{"username": "dave_creative", "full_name": "Dave Thompson", "avatar_url": null}'::jsonb,
   '{"provider": "email", "providers": ["email"]}'::jsonb,
   false, false)
ON CONFLICT (id) DO NOTHING;

-- Update profiles with bios and reputation
UPDATE profiles SET bio = 'Prompt engineering enthusiast. I love crafting prompts that unlock the full potential of LLMs.', reputation = 245, display_name = 'Alice Chen' WHERE id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
UPDATE profiles SET bio = 'AI researcher at Stanford. Focused on chain-of-thought reasoning and few-shot learning.', reputation = 512, display_name = 'Bob Martinez' WHERE id = 'b2c3d4e5-f6a7-8901-bcde-f12345678901';
UPDATE profiles SET bio = 'Full-stack developer building AI-powered tools. Prompt automation is my jam.', reputation = 178, display_name = 'Carol Kim' WHERE id = 'c3d4e5f6-a7b8-9012-cdef-123456789012';
UPDATE profiles SET bio = 'Creative writer exploring AI-assisted storytelling and world-building.', reputation = 89, display_name = 'Dave Thompson' WHERE id = 'd4e5f6a7-b8c9-0123-defa-234567890123';

-- ============================================================
-- STEP 5: Create dummy posts
-- ============================================================

INSERT INTO posts (id, author_id, title, body, content_type, status, upvotes, downvotes, answer_count, view_count, created_at) VALUES
  ('11111111-1111-1111-1111-111111111111',
   'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
   'Best practices for chain-of-thought prompting with GPT-4',
   'I have been experimenting with chain-of-thought (CoT) prompting across various tasks and wanted to share some findings.

## What Works

1. Explicit step-by-step instructions - Telling the model to think step by step improves accuracy by 15-20% on reasoning tasks.
2. Few-shot CoT examples - Providing 2-3 examples with intermediate reasoning steps dramatically improves performance.
3. Breaking down complex problems - Instead of asking for a final answer, request the reasoning process first.

## What Does Not Work

- CoT on simple factual questions (adds unnecessary latency)
- Asking for CoT without giving the model enough context
- Using CoT for creative tasks where ambiguity is a feature

## My Benchmark Results

| Task Type | Without CoT | With CoT |
|-----------|------------|----------|
| Math word problems | 62% | 87% |
| Logic puzzles | 54% | 79% |
| Code debugging | 71% | 85% |
| Factual recall | 91% | 90% |

Has anyone else noticed similar patterns? I would love to see your benchmarks.',
   'discussion', 'published', 42, 3, 8, 1337, now() - interval '5 days'),

  ('22222222-2222-2222-2222-222222222222',
   'b2c3d4e5-f6a7-8901-bcde-f12345678901',
   'How to get consistent JSON output from Claude 3.5 Sonnet',
   'I need reliable JSON output from Claude for a data pipeline. Here is what I have found works best.

## Key Techniques

1. System prompt with explicit output format - Tell it exactly what you expect
2. Temperature = 0 - For maximum consistency
3. Schema in the prompt - Include the exact JSON structure
4. Output ONLY valid JSON - Reinforce with explicit instructions

This approach gives me 99.2% valid JSON across 10,000 test cases.

## Example Prompt

You are a JSON extraction assistant. Given the input text, extract structured data.

Output ONLY valid JSON with no markdown formatting, no explanations, no code fences.

Schema:
{
  "entities": [{"name": "string", "type": "string", "confidence": 0.95}],
  "summary": "string",
  "sentiment": "positive" | "negative" | "neutral"
}',
   'tutorial', 'published', 67, 5, 12, 2891, now() - interval '3 days'),

  ('33333333-3333-3333-3333-333333333333',
   'c3d4e5f6-a7b8-9012-cdef-123456789012',
   'Debug my prompt: Why does GPT-4 keep hallucinating function names?',
   'I am building a code generation tool and GPT-4 keeps inventing function names that do not exist in the provided context.

## My Current Prompt

You are a Python expert. Generate code using ONLY the functions and classes provided below.

Available API:
- fetch_user(id: int) -> User
- create_order(user_id: int, items: list) -> Order
- send_email(to: str, subject: str, body: str) -> bool

Task: Fetch user 123, create an order with items apple and banana, and send a confirmation email.

## The Problem

Instead of using the provided functions, GPT-4 invents things like:
- get_user_by_id() instead of fetch_user()
- place_order() instead of create_order()
- email_service.send() instead of send_email()

## What I Have Tried

- Adding DO NOT invent new function names
- Putting the API reference in ALL CAPS
- Using negative examples

None of these consistently work. Anyone have a reliable approach?',
   'question', 'published', 28, 1, 6, 567, now() - interval '1 day'),

  ('44444444-4444-4444-4444-444444444444',
   'd4e5f6a7-b8c9-0123-defa-234567890123',
   'Showcase: AI-generated worldbuilding system with 50+ interconnected prompts',
   'I built a complete worldbuilding framework using a chain of 50+ carefully crafted prompts.

## The Prompt Chain

1. Foundation prompts (5) - Generate world physics, magic system rules, and technological level
2. Geography prompts (8) - Create continents, climates, and resource distribution
3. Culture prompts (12) - Build societies, religions, languages, and customs
4. History prompts (10) - Generate wars, alliances, technological discoveries
5. Character prompts (10) - Create NPCs with motivations, relationships, and secrets
6. Plot prompts (5) - Generate story hooks, conflicts, and resolution paths

## Key Design Decisions

- Each prompt outputs structured data that feeds into subsequent prompts
- Using Claude for character and dialogue, GPT-4 for world rules
- Temperature varies: 0.3 for rules, 0.8 for creative elements
- Built-in consistency checking between prompts

## Results

The system generated a coherent fantasy world with internally consistent lore, cultures that interact logically, and characters with believable motivations.

Happy to share the full prompt chain if there is interest!',
   'showcase', 'published', 89, 4, 15, 3421, now() - interval '2 days'),

  ('55555555-5555-5555-5555-555555555555',
   'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
   'System prompt template for a production customer support bot',
   'After deploying dozens of customer support bots, here is my battle-tested system prompt template.

## Template

You are the AI support assistant.

Identity:
- Role: Customer Support Specialist
- Tone: Professional, empathetic, solution-oriented

Knowledge Boundaries:
- You ONLY know information from the knowledge base provided below
- If asked about something not in your knowledge, say I do not have that information, let me connect you with a human agent
- NEVER make up product features, pricing, or policies

Response Format:
1. Acknowledge the customer issue
2. Provide a solution or next step
3. Ask if they need further help
4. If unresolved after 2 attempts, escalate to human

Escalation Triggers:
- Customer mentions lawyer, legal, sue, or complaint
- Issue involves billing errors over $100
- Customer explicitly asks for a human
- You do not know the answer after checking the knowledge base

This template reduced escalation rates by 40% in our production deployments.',
   'tutorial', 'published', 156, 7, 23, 8901, now() - interval '7 days'),

  ('66666666-6666-6666-6666-666666666666',
   'b2c3d4e5-f6a7-8901-bcde-f12345678901',
   'Comparison: Zero-shot vs Few-shot prompting for classification tasks',
   'I ran a systematic comparison across 5 classification datasets.

## Setup
- Model: GPT-4o
- Temperature: 0
- 5 runs per configuration, majority voting

## Results

### Sentiment Analysis (IMDB)
- Zero-shot: 92.3% accuracy
- 3-shot: 94.1% accuracy (+1.8%)
- 5-shot: 94.5% accuracy (+0.4%)

### Intent Classification (custom dataset)
- Zero-shot: 78.6% accuracy
- 3-shot: 89.2% accuracy (+10.6%)
- 5-shot: 91.0% accuracy (+1.8%)

### Topic Labeling (20 Newsgroups)
- Zero-shot: 81.4% accuracy
- 3-shot: 85.7% accuracy (+4.3%)
- 5-shot: 86.2% accuracy (+0.5%)

## Takeaways

1. Few-shot helps most on ambiguous tasks - Intent classification saw a 10%+ boost
2. Diminishing returns after 3-5 examples
3. Example selection matters - Diverse examples outperform similar ones
4. Zero-shot is fine for well-defined tasks',
   'discussion', 'published', 73, 2, 11, 4567, now() - interval '4 days');

-- ============================================================
-- STEP 6: Create dummy answers
-- ============================================================

INSERT INTO answers (id, post_id, author_id, body, upvotes, downvotes, is_accepted, created_at) VALUES
  ('aaaa1111-1111-1111-1111-111111111111',
   '33333333-3333-3333-3333-333333333333',
   'b2c3d4e5-f6a7-8901-bcde-f12345678901',
   'Great question! The hallucination issue is common. Here is what fixed it for me:

Use constrained decoding with a grammar/specification. Instead of just telling the model what to do, constrain its output.

Also try:
1. Putting examples FIRST, task description after
2. Adding If you need a function not listed, STOP and say which one you need
3. Using a two-pass approach: first extract intent, then map to available functions',
   12, 0, true, now() - interval '20 hours'),

  ('aaaa2222-2222-2222-2222-222222222222',
   '33333333-3333-3333-3333-333333333333',
   'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
   'Adding to the previous answer, another technique that works well is function signature embedding:

Instead of listing functions in a separate section, weave them into the task description. This shows the model exactly how to use the API rather than just telling it what is available. I have found this reduces hallucinated function names by about 60% compared to a simple list.',
   8, 1, false, now() - interval '18 hours'),

  ('aaaa3333-3333-3333-3333-333333333333',
   '11111111-1111-1111-1111-111111111111',
   'c3d4e5f6-a7b8-9012-cdef-123456789012',
   'Interesting benchmarks! I ran similar tests with Claude 3.5 Sonnet and found even bigger gains on math problems:

- Without CoT: 58%
- With CoT: 91%

The key difference I found is that Claude benefits more from structured CoT where you explicitly ask for intermediate steps. This structured approach outperforms generic think step by step by about 5-8% in my tests.',
   5, 0, false, now() - interval '4 days'),

  ('aaaa4444-4444-4444-4444-444444444444',
   '55555555-5555-5555-5555-555555555555',
   'c3d4e5f6-a7b8-9012-cdef-123456789012',
   'This is a fantastic template! One thing I would add is conversation memory management. Also, we found that adding a self-evaluation step before responding reduces wrong answers. Before responding, check: Am I answering the actual question asked? Is this information in my knowledge base? Would a human agent respond this way? If any answer is NO, escalate or ask for clarification.',
   7, 0, false, now() - interval '6 days'),

  ('aaaa5555-5555-5555-5555-555555555555',
   '22222222-2222-2222-2222-222222222222',
   'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
   'Nice work on the JSON extraction! For even higher reliability, I recommend output validation with retry. Send prompt, get response, try JSON.parse(response), if invalid send follow-up asking to fix the error, max 2 retries. This gets you to 99.9%+ valid JSON. Combined with temperature=0 approach, it is nearly bulletproof.',
   4, 0, false, now() - interval '2 days'),

  ('aaaa6666-6666-6666-6666-666666666666',
   '44444444-4444-4444-4444-444444444444',
   'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
   'This is incredible work! I would love to see the full prompt chain, especially: How do you handle consistency checking between prompts? What does your temperature variation strategy look like in practice? How do you handle conflicts when later prompts contradict earlier outputs? The approach of separating rules (low temp) from creative (high temp) is brilliant.',
   3, 0, false, now() - interval '1 day');

-- ============================================================
-- STEP 7: Create dummy votes
-- ============================================================

INSERT INTO votes (id, user_id, post_id, answer_id, direction, created_at) VALUES
  ('aa000001-0000-4000-8000-000000000001', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', '11111111-1111-1111-1111-111111111111', null, 'up', now() - interval '4 days'),
  ('aa000002-0000-4000-8000-000000000002', 'c3d4e5f6-a7b8-9012-cdef-123456789012', '11111111-1111-1111-1111-111111111111', null, 'up', now() - interval '4 days'),
  ('aa000003-0000-4000-8000-000000000003', 'd4e5f6a7-b8c9-0123-defa-234567890123', '11111111-1111-1111-1111-111111111111', null, 'up', now() - interval '3 days'),
  ('aa000004-0000-4000-8000-000000000004', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', '22222222-2222-2222-2222-222222222222', null, 'up', now() - interval '2 days'),
  ('aa000005-0000-4000-8000-000000000005', 'c3d4e5f6-a7b8-9012-cdef-123456789012', '22222222-2222-2222-2222-222222222222', null, 'up', now() - interval '2 days'),
  ('aa000006-0000-4000-8000-000000000006', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', '44444444-4444-4444-4444-444444444444', null, 'up', now() - interval '1 day'),
  ('aa000007-0000-4000-8000-000000000007', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', '44444444-4444-4444-4444-444444444444', null, 'up', now() - interval '1 day'),
  ('aa000008-0000-4000-8000-000000000008', 'c3d4e5f6-a7b8-9012-cdef-123456789012', '55555555-5555-5555-5555-555555555555', null, 'up', now() - interval '6 days'),
  ('aa000009-0000-4000-8000-000000000009', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', '55555555-5555-5555-5555-555555555555', null, 'up', now() - interval '6 days'),
  ('aa000010-0000-4000-8000-000000000010', 'd4e5f6a7-b8c9-0123-defa-234567890123', '55555555-5555-5555-5555-555555555555', null, 'up', now() - interval '5 days'),
  ('aa000011-0000-4000-8000-000000000011', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', '66666666-6666-6666-6666-666666666666', null, 'up', now() - interval '3 days'),
  ('aa000012-0000-4000-8000-000000000012', 'c3d4e5f6-a7b8-9012-cdef-123456789012', '66666666-6666-6666-6666-666666666666', null, 'up', now() - interval '3 days'),
  ('aa000013-0000-4000-8000-000000000013', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', null, 'aaaa1111-1111-1111-1111-111111111111', 'up', now() - interval '18 hours'),
  ('aa000014-0000-4000-8000-000000000014', 'd4e5f6a7-b8c9-0123-defa-234567890123', null, 'aaaa1111-1111-1111-1111-111111111111', 'up', now() - interval '17 hours');

-- ============================================================
-- STEP 8: Create dummy comments
-- ============================================================

INSERT INTO comments (id, author_id, post_id, body, created_at) VALUES
  ('cc000001-0000-4000-8000-000000000001', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', '11111111-1111-1111-1111-111111111111',
   'Great analysis! Have you tried CoT with self-consistency voting? It is where you generate multiple CoT paths and take the majority answer. Usually boosts accuracy another 5-10%.', now() - interval '4 days'),
  ('cc000002-0000-4000-8000-000000000002', 'c3d4e5f6-a7b8-9012-cdef-123456789012', '22222222-2222-2222-2222-222222222222',
   'This is exactly what I needed for my data pipeline project. The 99.2% success rate is impressive!', now() - interval '2 days'),
  ('cc000003-0000-4000-8000-000000000003', 'a1b2c3d4-e5f6-7890-abcd-ef1234567890', '33333333-3333-3333-3333-333333333333',
   'The function signature embedding trick is gold. I just tested it and it works way better than listing functions separately.', now() - interval '18 hours'),
  ('cc000004-0000-4000-8000-000000000004', 'd4e5f6a7-b8c9-0123-defa-234567890123', '55555555-5555-5555-5555-555555555555',
   'Love the escalation triggers section. How do you handle false positives? Our bot sometimes escalates harmless mentions of legal terms in customer questions.', now() - interval '5 days'),
  ('cc000005-0000-4000-8000-000000000005', 'b2c3d4e5-f6a7-8901-bcde-f12345678901', '44444444-4444-4444-4444-444444444444',
   'Definitely interested in the full prompt chain! Especially the consistency checking part.', now() - interval '1 day'),
  ('cc000006-0000-4000-8000-000000000006', 'c3d4e5f6-a7b8-9012-cdef-123456789012', '66666666-6666-6666-6666-666666666666',
   'The diminishing returns after 3-5 examples matches my experience too. Example diversity is underrated.', now() - interval '3 days');

-- ============================================================
-- STEP 9: Create dummy prompt_cards
-- ============================================================

INSERT INTO prompt_cards (id, author_id, title, description, prompt_text, model_name, parameters, style_tags, upvotes, downvotes, fork_count, created_at) VALUES
  ('dd000001-0000-4000-8000-000000000001',
   'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
   'Customer Support Bot System Prompt',
   'Production-ready system prompt for customer support chatbots with escalation logic.',
   'You are the AI support assistant. You are professional, empathetic, and solution-oriented. Follow the knowledge base strictly. Escalate to human agents when: customer mentions legal terms, billing errors over $100, explicitly requests human, or after 2 failed resolution attempts. Keep responses under 150 words.',
   'gpt-4o',
   '{"temperature": 0.3, "max_tokens": 200}',
   ARRAY['production', 'customer-support', 'system-prompt'],
   45, 2, 3, now() - interval '6 days'),

  ('dd000002-0000-4000-8000-000000000002',
   'b2c3d4e5-f6a7-8901-bcde-f12345678901',
   'JSON Extraction Pipeline',
   'Extract structured data from unvalidated text with retry logic.',
   'You are a JSON extraction assistant. Given the input text, extract structured data. Output ONLY valid JSON with no markdown, no explanations, no code fences.',
   'claude-3.5-sonnet',
   '{"temperature": 0, "max_tokens": 1000}',
   ARRAY['json', 'extraction', 'data-pipeline'],
   38, 1, 5, now() - interval '2 days'),

  ('dd000003-0000-4000-8000-000000000003',
   'd4e5f6a7-b8c9-0123-defa-234567890123',
   'Worldbuilding Prompt Chain - Foundation',
   'First prompt in a 50+ prompt worldbuilding system. Generates world physics and magic system.',
   'You are a creative worldbuilding assistant. Create a fantasy world with: physical laws, a magic system with clear rules and limitations, technology level, and 3-5 major conflicts. Output as structured JSON.',
   'claude-3-opus',
   '{"temperature": 0.7, "max_tokens": 2000}',
   ARRAY['creative', 'worldbuilding', 'fantasy', 'chain'],
   62, 3, 8, now() - interval '5 days'),

  ('dd000004-0000-4000-8000-000000000004',
   'c3d4e5f6-a7b8-9012-cdef-123456789012',
   'Code Review Assistant',
   'Systematic code review with severity levels and actionable feedback.',
   'You are an expert code reviewer. Analyze code for Critical issues (bugs, security), Important issues (performance, maintainability), and Suggestions (style, naming). For each: line number, severity, description, suggested fix.',
   'gpt-4o',
   '{"temperature": 0.2, "max_tokens": 1500}',
   ARRAY['code-review', 'development', 'quality'],
   29, 0, 2, now() - interval '3 days');

-- ============================================================
-- STEP 10: Link posts to tags
-- ============================================================

INSERT INTO post_tags (post_id, tag_id)
SELECT '11111111-1111-1111-1111-111111111111'::uuid, id FROM tags WHERE name = 'chain-of-thought'
UNION ALL SELECT '11111111-1111-1111-1111-111111111111'::uuid, id FROM tags WHERE name = 'gpt-4'
UNION ALL SELECT '11111111-1111-1111-1111-111111111111'::uuid, id FROM tags WHERE name = 'prompt-engineering'
UNION ALL SELECT '22222222-2222-2222-2222-222222222222'::uuid, id FROM tags WHERE name = 'claude'
UNION ALL SELECT '22222222-2222-2222-2222-222222222222'::uuid, id FROM tags WHERE name = 'json-output'
UNION ALL SELECT '33333333-3333-3333-3333-333333333333'::uuid, id FROM tags WHERE name = 'gpt-4'
UNION ALL SELECT '33333333-3333-3333-3333-333333333333'::uuid, id FROM tags WHERE name = 'code-generation'
UNION ALL SELECT '44444444-4444-4444-4444-444444444444'::uuid, id FROM tags WHERE name = 'creative-writing'
UNION ALL SELECT '44444444-4444-4444-4444-444444444444'::uuid, id FROM tags WHERE name = 'prompt-engineering'
UNION ALL SELECT '55555555-5555-5555-5555-555555555555'::uuid, id FROM tags WHERE name = 'customer-support'
UNION ALL SELECT '55555555-5555-5555-5555-555555555555'::uuid, id FROM tags WHERE name = 'system-prompts'
UNION ALL SELECT '66666666-6666-6666-6666-666666666666'::uuid, id FROM tags WHERE name = 'gpt-4o'
UNION ALL SELECT '66666666-6666-6666-6666-666666666666'::uuid, id FROM tags WHERE name = 'few-shot'
UNION ALL SELECT '66666666-6666-6666-6666-666666666666'::uuid, id FROM tags WHERE name = 'prompt-engineering';

-- ============================================================
-- STEP 11: Link posts to model tags
-- ============================================================

INSERT INTO post_model_tags (post_id, model_tag_id)
SELECT '11111111-1111-1111-1111-111111111111'::uuid, id FROM model_tags WHERE name = 'GPT-4'
UNION ALL SELECT '22222222-2222-2222-2222-222222222222'::uuid, id FROM model_tags WHERE name = 'Claude 3.5 Sonnet'
UNION ALL SELECT '33333333-3333-3333-3333-333333333333'::uuid, id FROM model_tags WHERE name = 'GPT-4'
UNION ALL SELECT '44444444-4444-4444-4444-444444444444'::uuid, id FROM model_tags WHERE name = 'Claude 3 Opus'
UNION ALL SELECT '44444444-4444-4444-4444-444444444444'::uuid, id FROM model_tags WHERE name = 'GPT-4'
UNION ALL SELECT '55555555-5555-5555-5555-555555555555'::uuid, id FROM model_tags WHERE name = 'GPT-4o'
UNION ALL SELECT '66666666-6666-6666-6666-666666666666'::uuid, id FROM model_tags WHERE name = 'GPT-4o';

-- ============================================================
-- STEP 12: Update tag post_counts
-- ============================================================

UPDATE tags SET post_count = (
  SELECT COUNT(*) FROM post_tags WHERE post_tags.tag_id = tags.id
);
