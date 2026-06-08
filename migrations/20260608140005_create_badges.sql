-- Create badges table
CREATE TABLE badges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  threshold INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create user_badges junction table
CREATE TABLE user_badges (
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (user_id, badge_id)
);

-- Enable RLS
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- Badges are publicly readable
CREATE POLICY "Badges are viewable by everyone"
  ON badges FOR SELECT USING (true);

-- User badges are publicly readable
CREATE POLICY "User badges are viewable by everyone"
  ON user_badges FOR SELECT USING (true);

-- Seed initial badges
INSERT INTO badges (name, description, icon, threshold) VALUES
  ('First Post', 'Created your first post', 'edit', 1),
  ('Popular Question', 'Received 10 votes on a question', 'trending-up', 10),
  ('Good Answer', 'Received 5 votes on an answer', 'message-circle', 5),
  ('Great Answer', 'Received 25 votes on an answer', 'star', 25),
  ('Famous Question', 'Question reached 100 views', 'eye', 100),
  ('Notable Question', 'Question reached 1000 views', 'award', 1000),
  ('Guru', 'Earned 500 reputation points', 'crown', 500),
  ('Contributor', 'Cast 20 votes', 'thumbs-up', 20);

-- Function to auto-award badges based on reputation
CREATE OR REPLACE FUNCTION check_and_award_badges()
RETURNS TRIGGER AS $$
DECLARE
  badge_record RECORD;
  user_rep INT;
  post_upvotes INT;
  answer_upvotes INT;
  vote_count INT;
BEGIN
  -- Get user reputation
  SELECT reputation INTO user_rep FROM profiles WHERE id = NEW.author_id;

  -- Check reputation-based badges
  FOR badge_record IN SELECT * FROM badges WHERE name IN ('Guru')
  LOOP
    IF user_rep >= badge_record.threshold THEN
      INSERT INTO user_badges (user_id, badge_id)
      VALUES (NEW.author_id, badge_record.id)
      ON CONFLICT DO NOTHING;
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
