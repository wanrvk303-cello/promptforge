-- Create image_uploads table for tracking uploads and rate limiting
CREATE TABLE image_uploads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES posts(id) ON DELETE SET NULL,
  file_key TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INT NOT NULL CHECK (file_size <= 5242880), -- 5 MB max
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE image_uploads ENABLE ROW LEVEL SECURITY;

-- Users can view their own uploads
CREATE POLICY "Users can view their own uploads"
  ON image_uploads FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own uploads
CREATE POLICY "Users can insert their own uploads"
  ON image_uploads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own uploads
CREATE POLICY "Users can delete their own uploads"
  ON image_uploads FOR DELETE
  USING (auth.uid() = user_id);

-- Index for rate limit queries (daily count per user)
CREATE INDEX idx_image_uploads_user_date ON image_uploads(user_id, created_at);

-- Function to check upload rate limit (10 per day for free tier)
CREATE OR REPLACE FUNCTION check_upload_rate_limit(user_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
  daily_count INT;
BEGIN
  SELECT COUNT(*) INTO daily_count
  FROM image_uploads
  WHERE image_uploads.user_id = $1
    AND image_uploads.created_at > NOW() - INTERVAL '24 hours';

  RETURN daily_count < 10;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
