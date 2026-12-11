export function assetUrl(path: string): string {
  if (!path) return path;
  const trimmed = path.trim();
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  const base = import.meta.env.BASE_URL || '/';

  if (base === './' || base === '.') {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname || '/';
      if (pathname === '/admin' || pathname === '/admin/') {
        const clean = path.replace(/^\.?\//, '');
        return `/${clean}`;
      }
      const dir = pathname.endsWith('/')
        ? pathname
        : pathname.replace(/[^/]*$/, '');
      if (dir !== '/' && path.startsWith(dir)) {
        return path;
      }
      const clean = path.replace(/^\.?\//, '');
      return `${dir}${clean}`;
    }
    if (path.startsWith('./')) {
      return path;
    }
    const clean = path.replace(/^\/+/, '');
    return `./${clean}`;
  }

  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (normalizedBase !== '/' && path.startsWith(normalizedBase)) {
    return path;
  }

  const clean = path.replace(/^(?:\.\/|\/+)/, '');
  return `${normalizedBase}${clean}`;
}
