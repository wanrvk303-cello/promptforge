-- Create model_tags table for LLM version tagging
CREATE TABLE model_tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  provider TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create post_model_tags junction table
CREATE TABLE post_model_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  model_tag_id UUID REFERENCES model_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, model_tag_id)
);

-- Enable RLS
ALTER TABLE model_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_model_tags ENABLE ROW LEVEL SECURITY;

-- Model tags are publicly readable
CREATE POLICY "Model tags are viewable by everyone"
  ON model_tags FOR SELECT USING (true);

-- Only authenticated users can suggest model tags
CREATE POLICY "Authenticated users can insert model tags"
  ON model_tags FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Post model tags are publicly readable
CREATE POLICY "Post model tags are viewable by everyone"
  ON post_model_tags FOR SELECT USING (true);

-- Users can manage model tags on their own posts
CREATE POLICY "Users can add model tags to their posts"
  ON post_model_tags FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts WHERE posts.id = post_id AND posts.author_id = auth.uid()
    )
  );

CREATE POLICY "Users can remove model tags from their posts"
  ON post_model_tags FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM posts WHERE posts.id = post_id AND posts.author_id = auth.uid()
    )
  );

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
  ('Embedding 3 Large', 'OpenAI');
