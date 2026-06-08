CREATE TABLE prompt_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  prompt_text TEXT NOT NULL,
  model_name TEXT,
  model_version TEXT,
  parameters JSONB DEFAULT '{}',
  style_tags TEXT[] DEFAULT '{}',
  upvotes INT DEFAULT 0,
  downvotes INT DEFAULT 0,
  fork_count INT DEFAULT 0,
  forked_from UUID REFERENCES prompt_cards(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_prompt_cards_author ON prompt_cards(author_id);
CREATE INDEX idx_prompt_cards_created ON prompt_cards(created_at DESC);
CREATE INDEX idx_prompt_cards_score ON prompt_cards((upvotes - downvotes) DESC);
CREATE INDEX idx_prompt_cards_model ON prompt_cards(model_name);

CREATE TABLE prompt_versions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  prompt_card_id UUID REFERENCES prompt_cards(id) ON DELETE CASCADE,
  version_num INT NOT NULL,
  prompt_text TEXT NOT NULL,
  model_version TEXT,
  parameters JSONB DEFAULT '{}',
  changelog TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(prompt_card_id, version_num)
);

CREATE INDEX idx_prompt_versions_card ON prompt_versions(prompt_card_id);

ALTER TABLE prompt_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Prompt cards are viewable by everyone"
  ON prompt_cards FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create prompt cards"
  ON prompt_cards FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can update their prompt cards"
  ON prompt_cards FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Authors can delete their prompt cards"
  ON prompt_cards FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "Prompt versions are viewable by everyone"
  ON prompt_versions FOR SELECT USING (true);
CREATE POLICY "Authors can create prompt versions"
  ON prompt_versions FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM prompt_cards
      WHERE prompt_cards.id = prompt_card_id
      AND prompt_cards.author_id = auth.uid()
    )
  );
