export function sanitizeMarkdown(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/on\w+="[^"]*"/gi, "")
    .replace(/on\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/data:text\/html/gi, "");
}

export function validateMarkdownContent(content: string): {
  valid: boolean;
  error?: string;
} {
  if (content.length > 50000) {
    return { valid: false, error: "Content exceeds maximum length of 50,000 characters" };
  }

  const dangerousPatterns = [
    /<script/i,
    /<iframe/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /data:text\/html/i,
    /<object/i,
    /<embed/i,
    /<form/i,
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(content)) {
      return { valid: false, error: "Content contains potentially dangerous elements" };
    }
  }

  return { valid: true };
}

export function sanitizeUserInput(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

export function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function isAllowedImageDomain(url: string): boolean {
  const allowedDomains = [
    "images.unsplash.com",
    "images.pexels.com",
    "pbs.twimg.com",
    "avatars.githubusercontent.com",
    "lh3.googleusercontent.com",
  ];

  try {
    const parsed = new URL(url);
    return allowedDomains.includes(parsed.hostname);
  } catch {
    return false;
  }
}
