import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-accent text-black font-semibold hover:bg-accent-2",
  secondary: "border border-line bg-card text-ink hover:bg-elevated",
  ghost: "text-muted hover:text-ink hover:bg-elevated",
  danger: "border border-danger/40 text-danger hover:bg-danger/10",
};
const sizes = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export default function Button({ as: Tag = "button", variant = "primary", size = "md", className, ...props }) {
  return (
    <Tag
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}