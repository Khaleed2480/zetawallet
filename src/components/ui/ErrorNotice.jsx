import { TriangleAlert } from "lucide-react";
import Button from "./Button";

export default function ErrorNotice({ message = "Could not load this data.", onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 p-6 text-center">
      <TriangleAlert size={20} className="text-danger" />
      <p className="text-sm text-muted">{message}</p>
      {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>Try again</Button>}
    </div>
  );
}