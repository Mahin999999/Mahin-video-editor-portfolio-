export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SLUG_REGEX = /^[a-z0-9-]+$/;

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 120) || `project-${Date.now()}`
  );
}

export function isValidImageSrc(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildWhatsAppUrl(phoneNumber: string, prefillMessage: string): string {
  const digits = phoneNumber.replace(/[^\d]/g, '');
  const normalized = /^01\d{9}$/.test(digits) ? `88${digits}` : digits;
  const safeDigits = normalized.length >= 6 ? normalized : '8801827006036';
  return `https://wa.me/${safeDigits}?text=${encodeURIComponent(prefillMessage)}`;
}

export function buildMailtoUrl(
  email: string,
  subject = 'Video Editing Project Inquiry',
  body = 'Hi Mahin,\n\nI visited your portfolio and would like to discuss a video editing project.\n',
): string {
  const trimmed = email.trim();
  const cleanEmail = EMAIL_REGEX.test(trimmed) ? trimmed : 'itzmahinbabu@gmail.com';
  return `mailto:${cleanEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
