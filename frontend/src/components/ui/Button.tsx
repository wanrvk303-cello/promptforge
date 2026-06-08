import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 cursor-pointer",
        "focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-offset-2 focus:ring-offset-dark-bg",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        {
          "bg-accent text-dark-bg hover:bg-accent-hover": variant === "primary",
          "surface border text-dark-text hover:border-hover": variant === "secondary",
          "text-dark-text-secondary hover:text-dark-text hover:bg-dark-surface-2":
            variant === "ghost",
          "bg-danger/10 text-danger hover:bg-danger/20": variant === "danger",
        },
        {
          "text-xs px-2.5 py-1.5": size === "sm",
          "text-sm px-4 py-2": size === "md",
          "text-base px-6 py-3": size === "lg",
        },
        className
      )}
      {...props}
    />
  );
}
