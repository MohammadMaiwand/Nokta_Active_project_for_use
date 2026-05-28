import { normalizeRole, type Role } from '@/features/resources/config/modules';

const ROLE_AVATAR_COLORS: Record<string, { from: string; to: string }> = {
  student: { from: '#0ea5e9', to: '#22c55e' },
  teacher: { from: '#8b5cf6', to: '#06b6d4' },
  parent: { from: '#f59e0b', to: '#ef4444' },
  admin: { from: '#6366f1', to: '#14b8a6' },
  super_admin: { from: '#ec4899', to: '#8b5cf6' },
  owner: { from: '#f97316', to: '#eab308' },
  branch_manager: { from: '#10b981', to: '#3b82f6' },
  default: { from: '#64748b', to: '#334155' }
};

function buildAvatarDataUri(label: string, role?: string | null) {
  const palette = ROLE_AVATAR_COLORS[role ?? ''] ?? ROLE_AVATAR_COLORS.default;
  const initials = label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2) || 'N';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="${initials}">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${palette.from}" />
        <stop offset="100%" stop-color="${palette.to}" />
      </linearGradient>
    </defs>
    <rect width="96" height="96" rx="48" fill="url(#g)" />
    <text x="48" y="56" text-anchor="middle" font-size="34" font-family="Segoe UI, Arial, sans-serif" fill="#ffffff" font-weight="700">${initials}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function normalizeImageSource(value?: string | null) {
  const source = String(value ?? '').trim();
  if (!source) return '';
  if (/^https?:\/\//i.test(source) || source.startsWith('data:image/')) {
    return source;
  }

  if (source.startsWith('/uploads/') || source.startsWith('uploads/')) {
    const normalizedPath = source.startsWith('/') ? source : `/${source}`;
    return normalizedPath;
  }

  if (source.startsWith('/')) return source;
  return source;
}

export function resolveProfileImage(options: {
  uploadedImage?: string | null;
  role?: Role | string | null;
  label?: string;
}) {
  const uploaded = normalizeImageSource(options.uploadedImage);
  if (uploaded) {
    return uploaded;
  }

  const normalizedRole = normalizeRole(options.role as Role | null | undefined);
  return buildAvatarDataUri(options.label ?? 'User', normalizedRole ?? options.role ?? 'default');
}
