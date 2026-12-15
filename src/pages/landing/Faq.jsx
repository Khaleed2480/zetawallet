import { ChevronDown } from "lucide-react";
import { faqs } from "./content";

export default function Faq() {
  return (
    <div className="border-t border-line">
      {faqs.map(([question, answer]) => (
        <details key={question} name="faq" className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {question}
            <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="max-w-prose pb-5 leading-relaxed text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
