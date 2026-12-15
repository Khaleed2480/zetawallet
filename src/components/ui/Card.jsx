import { cn } from "@/lib/cn";

export default function Card({ as: Tag = "div", className, ...props }) {
  return <Tag className={cn("card-surface rounded-2xl border border-line bg-card", className)} {...props} />;
}