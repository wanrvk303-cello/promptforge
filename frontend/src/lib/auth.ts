import { createClient } from "@insforge/sdk";

const ALLOWED_REDIRECT_URLS = [
  "/",
  "/questions",
  "/questions/ask",
  "/tags",
  "/users",
  "/settings",
  "/search",
];

export function validateRedirectUrl(url: string): boolean {
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.origin !== window.location.origin) {
      return false;
    }
    return ALLOWED_REDIRECT_URLS.some(
      (allowed) => parsed.pathname === allowed || parsed.pathname.startsWith(allowed + "/")
    );
  } catch {
    return false;
  }
}

export function getRedirectUrl(callbackUrl: string | null): string {
  if (callbackUrl && validateRedirectUrl(callbackUrl)) {
    return callbackUrl;
  }
  return "/";
}

export async function signInWithEmail(
  client: ReturnType<typeof createClient>,
  email: string,
  password: string
) {
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
}

export async function signUpWithEmail(
  client: ReturnType<typeof createClient>,
  email: string,
  password: string,
  metadata?: { username?: string; full_name?: string }
) {
  const { data, error } = await client.auth.signUp({
    email,
    password,
    name: metadata?.full_name || metadata?.username || "",
  });
  return { data, error };
}

export async function signInWithGoogle(client: ReturnType<typeof createClient>) {
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  return { data, error };
}

export async function signOut(client: ReturnType<typeof createClient>) {
  const { error } = await client.auth.signOut();
  return { error };
}

export async function resetPassword(client: ReturnType<typeof createClient>, email: string) {
  const { data, error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset-password`,
  });
  return { data, error };
}

export async function getCurrentUser(client: ReturnType<typeof createClient>) {
  const { data: { user }, error } = await client.auth.getCurrentUser();
  return { user, error };
}
