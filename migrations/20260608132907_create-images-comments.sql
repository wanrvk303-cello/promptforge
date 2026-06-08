CREATE TABLE images (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  prompt_card_id UUID REFERENCES prompt_cards(id) ON DELETE SET NULL,
  question_id UUID REFERENCES questions(id) ON DELETE SET NULL,
  url TEXT NOT NULL,
  key TEXT,
  caption TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_images_author ON images(author_id);
CREATE INDEX idx_images_prompt ON images(prompt_card_id);

CREATE TABLE comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  target_id UUID NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('question', 'answer', 'prompt_card')),
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_comments_target ON comments(target_id, target_type);

ALTER TABLE images ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Images are viewable by everyone"
  ON images FOR SELECT USING (true);
CREATE POLICY "Authenticated users can upload images"
  ON images FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can delete their images"
  ON images FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "Comments are viewable by everyone"
  ON comments FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create comments"
  ON comments FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can update their comments"
  ON comments FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Authors can delete their comments"
  ON comments FOR DELETE USING (auth.uid() = author_id);
