export function assetUrl(path: string): string {
  if (!path) return path;
  if (
    /^https?:\/\//i.test(path) ||
    path.startsWith('data:') ||
    path.startsWith('blob:')
  ) {
    return path;
  }

  const clean = path.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || '/';

  if (base === './' || base === '.') {
    if (typeof window !== 'undefined') {
      const pathname = window.location.pathname || '/';
      if (pathname === '/admin' || pathname === '/admin/') {
        return `/${clean}`;
      }
      const dir = pathname.endsWith('/')
        ? pathname
        : pathname.replace(/[^/]*$/, '');
      return `${dir}${clean}`;
    }
    return `./${clean}`;
  }

  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${clean}`;
}
