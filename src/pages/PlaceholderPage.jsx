import Card from "@/components/ui/Card";

export default function PlaceholderPage({ title, description }) {
  return (
    <Card className="p-8">
      <p className="text-xs text-accent">Coming next</p>
      <h2 className="mt-1 text-xl font-semibold">{title}</h2>
      {description && <p className="mt-2 max-w-xl text-sm text-muted">{description}</p>}
    </Card>
  );
}