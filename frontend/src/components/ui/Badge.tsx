import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "accent" | "success" | "danger" | "info";
}

export function Badge({ variant = "default", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
        {
          "bg-dark-surface-2 text-dark-text-secondary border border-dark-border":
            variant === "default",
          "bg-accent-muted text-accent": variant === "accent",
          "bg-success/10 text-success": variant === "success",
          "bg-danger/10 text-danger": variant === "danger",
          "bg-info/10 text-info": variant === "info",
        },
        className
      )}
      {...props}
    />
  );
}
