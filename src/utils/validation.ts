export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
export const SAFE_SLUG_REGEX = /^[a-z0-9_-]+$/;

export function sanitizeId(input: string, maxLen = 128): string {
  const cleaned = input.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : 'item';
}

export function sanitizeSlug(input: string, maxLen = 40): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, maxLen);
  return cleaned.length >= 2 ? cleaned : 'dialect';
}

export function truncateText(input: string, maxLen: number): string {
  return input.trim().slice(0, maxLen);
}

export function isValidAudioUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}
