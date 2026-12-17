import { Download } from "lucide-react";
import { cn } from "@/lib/cn";

const steps = [
  ["Download and unzip", "Keep the folder somewhere safe. Chrome reads your wallet from it, so do not move it later."],
  ["Open chrome://extensions", "Turn on Developer mode at the top right."],
  ["Press Load unpacked", "Pick the zetora-extension folder. Then open Zetora from the toolbar."],
];

export default function GetExtension({ heading, pill }) {
  return (
    <section id="extension" className="scroll-mt-16 border-t border-line bg-surface px-4 py-16 md:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className={heading}>Use it on any Gno.land site.</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">
            The Chrome extension connects to sites and checks every transaction they ask for. It is not on the Chrome Web Store yet, so you add it by hand.
          </p>
          <a href="/zetora-extension.zip" download className={cn(pill, "mt-8 gap-2 bg-ink text-bg")}><Download size={18} /> Download extension</a>
        </div>
        <ol className="space-y-6">
          {steps.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span className="wheel-n shrink-0" aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1 leading-relaxed text-muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
