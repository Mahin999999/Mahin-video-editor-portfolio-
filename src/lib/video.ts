import type { VideoProvider } from '../types/portfolio';

export interface ParsedVideoSource {
  type: 'iframe' | 'video';
  embedUrl: string;
  provider: VideoProvider;
}

const TRUSTED_DIRECT_HOSTS = [
  'res.cloudinary.com',
  'stream.mux.com',
  'commondatastorage.googleapis.com',
  'storage.googleapis.com',
];

export function isSafeHttpUrl(rawUrl: string): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    // Allow root-relative local asset paths like /src/assets/...
    return rawUrl.startsWith('/') && !rawUrl.startsWith('//');
  }
}

export function extractYouTubeId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (parsed.pathname === '/watch') {
        const v = parsed.searchParams.get('v');
        return v && /^[a-zA-Z0-9_-]{6,20}$/.test(v) ? v : null;
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['embed', 'shorts', 'live'].includes(parts[0])) {
        return /^[a-zA-Z0-9_-]{6,20}$/.test(parts[1]) ? parts[1] : null;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function extractVimeoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const numeric = parts.reverse().find((seg) => /^\d{5,15}$/.test(seg));
      return numeric ?? null;
    }
    return null;
  } catch {
    return null;
  }
}

export function extractGoogleDriveId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host !== 'drive.google.com' && host !== 'docs.google.com') {
      return null;
    }

    const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]{10,80})/);
    if (fileMatch?.[1]) {
      return fileMatch[1];
    }

    const queryId = parsed.searchParams.get('id');
    if (queryId && /^[a-zA-Z0-9_-]{10,80}$/.test(queryId)) {
      return queryId;
    }

    return null;
  } catch {
    return null;
  }
}

export function getGoogleDriveThumbnailUrl(rawUrl: string): string | null {
  const driveId = extractGoogleDriveId(rawUrl);
  if (!driveId) return null;
  return `https://drive.google.com/thumbnail?id=${driveId}&sz=w1280`;
}

export function resolveVideoSource(
  rawUrl: string,
  preferredProvider?: VideoProvider,
): ParsedVideoSource | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!isSafeHttpUrl(trimmed)) return null;

  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    return {
      type: 'iframe',
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`,
      provider: 'youtube',
    };
  }

  const vimeoId = extractVimeoId(trimmed);
  if (vimeoId) {
    return {
      type: 'iframe',
      embedUrl: `https://player.vimeo.com/video/${vimeoId}?autoplay=1&title=0&byline=0`,
      provider: 'vimeo',
    };
  }

  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return {
      type: 'iframe',
      embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      provider: 'googledrive',
    };
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (host.includes('mux.com')) {
      const cleanPath = parsed.pathname.replace(/\.m3u8$/i, '');
      const playbackId = cleanPath.split('/').filter(Boolean).pop();
      if (playbackId && /^[a-zA-Z0-9]+$/.test(playbackId) && !trimmed.endsWith('.mp4')) {
        return {
          type: 'iframe',
          embedUrl: `https://player.mux.com/${playbackId}`,
          provider: 'mux',
        };
      }
    }

    const isDirectVideoFile = /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(parsed.pathname);
    const isTrustedHost = TRUSTED_DIRECT_HOSTS.some(
      (h) => host === h || host.endsWith(`.${h}`),
    );
    if (
      isDirectVideoFile ||
      isTrustedHost ||
      preferredProvider === 'mp4' ||
      preferredProvider === 'cloudinary'
    ) {
      return {
        type: 'video',
        embedUrl: trimmed,
        provider: preferredProvider || 'mp4',
      };
    }
  } catch {
    if (/\.(mp4|webm|mov)(\?.*)?$/i.test(trimmed)) {
      return {
        type: 'video',
        embedUrl: trimmed,
        provider: 'mp4',
      };
    }
  }

  return null;
}
