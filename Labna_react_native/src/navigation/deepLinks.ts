export type LabnaDeepLink =
  | { kind: 'product'; id: string }
  | { kind: 'category'; id: string }
  | { kind: 'favorites' }
  | { kind: 'recentlyViewed' }
  | { kind: 'cart' }
  | { kind: 'branches' }
  | { kind: 'orders' }
  | { kind: 'order'; id: string };

export function parseDeepLink(
  value: string,
): LabnaDeepLink | null {
  let url: URL;

  try {
    url = new URL(value);
  } catch {
    return null;
  }

  if (url.protocol.toLowerCase() !== 'labna-rn:') {
    return null;
  }

  const host = url.hostname.toLowerCase();
  const path = parsePath(url.pathname);

  if (!path) {
    return null;
  }

  switch (host) {
    case 'product':
      return identifierLink('product', path);
    case 'category':
      return identifierLink('category', path);
    case 'order':
      return identifierLink('order', path);
    case 'favorites':
      return path.length === 0
        ? { kind: 'favorites' }
        : null;
    case 'recently-viewed':
      return path.length === 0
        ? { kind: 'recentlyViewed' }
        : null;
    case 'cart':
      return path.length === 0
        ? { kind: 'cart' }
        : null;
    case 'branches':
      return path.length === 0
        ? { kind: 'branches' }
        : null;
    case 'orders':
      return path.length === 0
        ? { kind: 'orders' }
        : null;
    default:
      return null;
  }
}

export function deepLinkNeedsCatalog(
  link: LabnaDeepLink,
): boolean {
  return link.kind === 'product' ||
    link.kind === 'category';
}

function parsePath(pathname: string): string[] | null {
  const values: string[] = [];

  for (const rawValue of pathname.split('/')) {
    if (!rawValue) {
      continue;
    }

    try {
      values.push(decodeURIComponent(rawValue));
    } catch {
      return null;
    }
  }

  return values;
}

function identifierLink(
  kind: 'product' | 'category' | 'order',
  path: string[],
): LabnaDeepLink | null {
  if (path.length !== 1) {
    return null;
  }

  const id = path[0].trim();

  return id ? { kind, id } : null;
}
