CREATE TABLE questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  upvotes INT DEFAULT 0,
  downvotes INT DEFAULT 0,
  answer_count INT DEFAULT 0,
  view_count INT DEFAULT 0,
  is_resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_questions_author ON questions(author_id);
CREATE INDEX idx_questions_created ON questions(created_at DESC);
CREATE INDEX idx_questions_score ON questions((upvotes - downvotes) DESC);

CREATE TABLE answers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
  author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  upvotes INT DEFAULT 0,
  downvotes INT DEFAULT 0,
  is_accepted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_answers_question ON answers(question_id);
CREATE INDEX idx_answers_author ON answers(author_id);

CREATE TABLE votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  target_id UUID NOT NULL,
  target_type TEXT NOT NULL CHECK (target_type IN ('question', 'answer')),
  value INT NOT NULL CHECK (value IN (-1, 1)),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, target_id, target_type)
);

CREATE INDEX idx_votes_target ON votes(target_id, target_type);

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Questions are viewable by everyone"
  ON questions FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create questions"
  ON questions FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can update their questions"
  ON questions FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Authors can delete their questions"
  ON questions FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "Answers are viewable by everyone"
  ON answers FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create answers"
  ON answers FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY "Authors can update their answers"
  ON answers FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY "Authors can delete their answers"
  ON answers FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY "Votes are viewable by everyone"
  ON votes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can vote"
  ON votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own votes"
  ON votes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own votes"
  ON votes FOR DELETE USING (auth.uid() = user_id);
