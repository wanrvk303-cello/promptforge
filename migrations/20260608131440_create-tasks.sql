CREATE TABLE tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access" ON tasks
  FOR SELECT USING (true);

CREATE POLICY "Allow public insert" ON tasks
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public update" ON tasks
  FOR UPDATE USING (true);

CREATE POLICY "Allow public delete" ON tasks
  FOR DELETE USING (true);
