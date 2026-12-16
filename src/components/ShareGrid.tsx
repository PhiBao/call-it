"use client";

import { useState } from "react";

export function ShareGrid({ outcomes, text }: { outcomes: { profitable: boolean }[]; text: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="flex gap-1 text-2xl"
        role="img"
        aria-label={`${outcomes.filter((o) => o.profitable).length} of ${outcomes.length} calls profitable`}
      >
        {outcomes.map((o, i) => (
          <span key={i} aria-hidden>
            {o.profitable ? "🟩" : "🟥"}
          </span>
        ))}
      </div>
      <button
        type="button"
        data-action="copy"
        onClick={copy}
        className="h-11 w-full max-w-[280px] border border-ink bg-ink text-xs font-medium uppercase tracking-[0.1em] text-paper transition-colors hover:bg-ink-2"
      >
        {copied ? "Copied" : "Copy share text"}
      </button>
    </div>
  );
}
