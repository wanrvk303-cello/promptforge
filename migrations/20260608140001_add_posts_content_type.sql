-- Rename questions to posts and add content_type + status columns
ALTER TABLE questions RENAME TO posts;

ALTER TABLE posts ADD COLUMN content_type TEXT DEFAULT 'question' CHECK (content_type IN ('question', 'discussion', 'tutorial', 'showcase'));
ALTER TABLE posts ADD COLUMN status TEXT DEFAULT 'published' CHECK (status IN ('published', 'draft', 'archived', 'removed'));
ALTER TABLE posts ADD COLUMN accepted_answer_id UUID REFERENCES answers(id) ON DELETE SET NULL;

-- Rename is_resolved to use accepted_answer_id (keeping is_resolved for backward compat)
UPDATE posts SET is_resolved = true WHERE accepted_answer_id IS NOT NULL;

-- Add index for content_type filtering
CREATE INDEX idx_posts_content_type ON posts(content_type);
CREATE INDEX idx_posts_status ON posts(status);

-- Update policies
DROP POLICY IF EXISTS "Allow public read access" ON posts;
CREATE POLICY "Allow public read access" ON posts
  FOR SELECT USING (status = 'published');

CREATE POLICY "Authors can insert their own posts"
  ON posts FOR INSERT WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their own posts"
  ON posts FOR UPDATE USING (auth.uid() = author_id);

CREATE POLICY "Authors can delete their own posts"
  ON posts FOR DELETE USING (auth.uid() = author_id);

-- Update answers to reference posts
ALTER TABLE answers DROP CONSTRAINT IF EXISTS answers_question_id_fkey;
ALTER TABLE answers RENAME COLUMN question_id TO post_id;
ALTER TABLE answers ADD CONSTRAINT answers_post_id_fkey FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE;
