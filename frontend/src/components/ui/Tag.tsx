import { cn } from "@/lib/utils";

interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  color?: string;
}

export function Tag({ color = "#6B7280", className, ...props }: TagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
        "bg-dark-surface-2 text-dark-text-secondary border border-dark-border",
        "hover:border-hover cursor-pointer transition-colors",
        className
      )}
      style={{
        borderColor: `${color}33`,
        color: color,
      }}
      {...props}
    />
  );
}
