-- Create post_edits table for edit history
CREATE TABLE post_edits (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  editor_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  old_body TEXT NOT NULL,
  new_body TEXT NOT NULL,
  edited_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE post_edits ENABLE ROW LEVEL SECURITY;

-- Edit history is publicly readable
CREATE POLICY "Edit history is viewable by everyone"
  ON post_edits FOR SELECT USING (true);

-- Authors can insert edit history for their own posts
CREATE POLICY "Authors can insert edit history"
  ON post_edits FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM posts WHERE posts.id = post_id AND posts.author_id = auth.uid()
    )
  );

-- Add index for efficient lookup
CREATE INDEX idx_post_edits_post ON post_edits(post_id, edited_at DESC);
