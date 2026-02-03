'use client';

import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useFolderBreadcrumb } from '@/hooks/useFolderBreadcrumb';

interface BreadcrumbProps {
  path: string;
  onNavigate: (folder: string) => void;
  className?: string;
}

export function FolderBreadcrumb({
  path,
  onNavigate,
  className,
}: BreadcrumbProps) {
  const { breadcrumbs } = useFolderBreadcrumb(path);
  const parts = path.split('/').filter(Boolean);

  if (!parts.length) {
    return null;
  }

  return (
    <div className={cn('flex items-center gap-1 text-sm', className)}>
      <Button
        variant="ghost"
        size="sm"
        className="h-auto p-0 text-muted-foreground hover:text-foreground"
        onClick={() => onNavigate('Uncategorized')}
      >
        Home
      </Button>

      {parts.map((part, index) => {
        const fullPath = parts.slice(0, index + 1).join('/');
        const isLast = index === parts.length - 1;

        return (
          <div key={fullPath} className="flex items-center gap-1">
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'h-auto p-0',
                isLast
                  ? 'text-foreground font-medium cursor-default'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => !isLast && onNavigate(fullPath)}
              disabled={isLast}
            >
              {part}
            </Button>
          </div>
        );
      })}
    </div>
  );
}
