import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// A password box with a button to show or hide what was typed.
export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="h-11 w-full rounded-xl border border-line bg-surface pl-3 pr-12 text-sm outline-none focus:border-accent"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-xl text-muted hover:text-ink"
      >
        <Icon size={18} />
      </button>
    </div>
  );
}
