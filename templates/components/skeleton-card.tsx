import { cn } from '@/shared/lib/cn';

export interface SkeletonCardProps {
  readonly rows?: number;
  readonly className?: string;
}

export function SkeletonCard({ rows = 3, className }: SkeletonCardProps) {
  return (
    <div
      role="status"
      aria-label="Loading content"
      className={cn(
        'rounded-xl border border-border bg-card p-5 space-y-4',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div className="h-4 w-36 rounded-md bg-muted animate-pulse motion-reduce:animate-none" />
        <div className="h-5 w-16 rounded-full bg-muted animate-pulse motion-reduce:animate-none" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className={cn(
              'h-3.5 rounded-md bg-muted animate-pulse motion-reduce:animate-none',
              index === rows - 1 ? 'w-2/3' : 'w-full',
            )}
          />
        ))}
      </div>
    </div>
  );
}
