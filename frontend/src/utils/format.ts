import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMM dd, yyyy HH:mm');
}

export function formatRelative(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true });
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat().format(n);
}

export function truncateUrl(url: string, maxLen = 50): string {
  try {
    const u = new URL(url);
    const path = u.pathname + u.search;
    return path.length > maxLen ? path.slice(0, maxLen) + '...' : path || '/';
  } catch {
    return url.length > maxLen ? url.slice(0, maxLen) + '...' : url;
  }
}

export function getDeviceIcon(deviceType?: string): string {
  if (!deviceType) return '💻';
  const d = deviceType.toLowerCase();
  if (d.includes('mobile')) return '📱';
  if (d.includes('tablet')) return '📟';
  return '💻';
}

export const EVENT_COLORS: Record<string, string> = {
  page_view: '#3b82f6',
  click: '#10b981',
  scroll: '#f59e0b',
  custom: '#8b5cf6',
};
