export default function SuggestedPrompts({ prompts, onPick, disabled, centered }) {
  return (
    <div className={`flex flex-wrap gap-2 ${centered ? "justify-center" : ""}`}>
      {prompts.map((p) => (
        <button
          key={p}
          disabled={disabled}
          onClick={() => onPick(p)}
          className="rounded-full border border-line bg-card px-3 py-1.5 text-left text-xs text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-50"
        >
          {p}
        </button>
      ))}
    </div>
  );
}