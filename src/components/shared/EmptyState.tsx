import { Code2, LucideIcon } from "lucide-react";
import { ReactNode } from "react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Code2,
  title,
  description,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`text-center text-muted-foreground ${className}`}>
      <Icon className="w-16 h-16 mx-auto mb-4 opacity-30 animate-pulse" />
      <p className="text-lg font-medium mb-2">{title}</p>
      {description && <div className="text-sm mt-2">{description}</div>}
    </div>
  );
}
