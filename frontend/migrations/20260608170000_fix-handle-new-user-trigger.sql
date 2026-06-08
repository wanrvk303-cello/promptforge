CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.profile->>'username', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.profile->>'full_name', SPLIT_PART(NEW.email, '@', 1)),
    NEW.profile->>'avatar_url'
  );
  RETURN NEW;
END;
$$;
