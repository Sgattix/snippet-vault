import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface ActionButtonProps {
  icon: LucideIcon;
  onClick: () => void;
  title?: string;
  variant?: "outline" | "ghost" | "destructive" | "default";
  className?: string;
}

export function ActionButton({
  icon: Icon,
  onClick,
  title,
  variant = "outline",
  className = "",
}: ActionButtonProps) {
  return (
    <Button
      variant={variant}
      size="icon"
      onClick={onClick}
      title={title}
      className={className}
    >
      <Icon className="w-4 h-4" />
    </Button>
  );
}
