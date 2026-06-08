-- Seed initial tags
INSERT INTO tags (name, description, post_count, created_by_admin) VALUES
  ('gpt-4', 'OpenAI GPT-4 model prompts and techniques', 0, true),
  ('gpt-4o', 'OpenAI GPT-4o model prompts and techniques', 0, true),
  ('claude', 'Anthropic Claude model prompts and techniques', 0, true),
  ('llama', 'Meta Llama model prompts and techniques', 0, true),
  ('gemini', 'Google Gemini model prompts and techniques', 0, true),
  ('midjourney', 'Midjourney image generation prompts', 0, true),
  ('stable-diffusion', 'Stable Diffusion image generation prompts', 0, true),
  ('dall-e', 'DALL-E image generation prompts', 0, true),
  ('prompt-engineering', 'General prompt engineering techniques', 0, true),
  ('chain-of-thought', 'Chain-of-thought prompting methods', 0, true),
  ('few-shot', 'Few-shot learning prompts', 0, true),
  ('system-prompts', 'System prompt design and optimization', 0, true),
  ('json-output', 'Structured JSON output prompts', 0, true),
  ('code-generation', 'Code generation and review prompts', 0, true),
  ('summarization', 'Text summarization prompts', 0, true),
  ('translation', 'Language translation prompts', 0, true),
  ('creative-writing', 'Creative writing and storytelling prompts', 0, true),
  ('data-analysis', 'Data analysis and visualization prompts', 0, true),
  ('customer-support', 'Customer support automation prompts', 0, true),
  ('education', 'Educational content and tutoring prompts', 0, true),
  ('healthcare', 'Healthcare and medical prompts', 0, true),
  ('legal', 'Legal document and contract prompts', 0, true),
  ('finance', 'Financial analysis and reporting prompts', 0, true),
  ('marketing', 'Marketing copy and content prompts', 0, true),
  ('manufacturing', 'Manufacturing and quality control prompts', 0, true);

-- Seed initial badges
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

-- Seed initial model tags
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
  ('Midjourney v6', 'Midjourney'),
  ('Whisper v3', 'OpenAI'),
  ('Embedding 3 Large', 'OpenAI')
ON CONFLICT (name) DO NOTHING;
