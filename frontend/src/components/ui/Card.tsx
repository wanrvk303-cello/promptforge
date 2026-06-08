import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
}

export function Card({ hover = false, className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "surface rounded-xl border p-4",
        hover && "transition-colors duration-150 hover:border-hover cursor-pointer",
        className
      )}
      {...props}
    />
  );
}
