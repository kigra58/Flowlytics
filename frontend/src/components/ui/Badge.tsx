import { clsx } from 'clsx';

type BadgeVariant = 'blue' | 'green' | 'yellow' | 'purple' | 'gray' | 'red';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const variants: Record<BadgeVariant, string> = {
  blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  green: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  yellow: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300',
  purple: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
  gray: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
};

const EVENT_VARIANT_MAP: Record<string, BadgeVariant> = {
  page_view: 'blue',
  click: 'green',
  scroll: 'yellow',
  custom: 'purple',
};

export function Badge({ children, variant = 'gray', size = 'sm' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full font-medium',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        variants[variant]
      )}
    >
      {children}
    </span>
  );
}

export function EventBadge({ type }: { type: string }) {
  const variant = EVENT_VARIANT_MAP[type] ?? 'gray';
  return <Badge variant={variant}>{type.replace('_', ' ')}</Badge>;
}
