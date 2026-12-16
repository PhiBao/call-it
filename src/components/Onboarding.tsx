"use client";

import { useEffect, useState } from "react";

const KEY = "callit:onboarded:v1";

export function Onboarding() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      setShow(!localStorage.getItem(KEY));
    } catch {
      setShow(false);
    }
  }, []);

  if (!show) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // private mode: just hide it
    }
    setShow(false);
  };

  return (
    <section aria-label="How to play" className="border border-rule bg-card px-4 py-3">
      <div className="flex items-start justify-between gap-3">
        <ol className="flex flex-col gap-1 text-sm text-ink-2">
          <li>
            <span className="micro mr-2 text-ink-3">01</span>Read the call. The trader is hidden.
          </li>
          <li>
            <span className="micro mr-2 text-ink-3">02</span>Follow or fade it, then set conviction.
          </li>
          <li>
            <span className="micro mr-2 text-ink-3">03</span>The file opens: who it was, their record, the outcome.
          </li>
        </ol>
        <button
          type="button"
          data-action="onboarding-dismiss"
          onClick={dismiss}
          className="micro shrink-0 text-ink-3 underline decoration-rule-2 underline-offset-4 hover:text-ink"
        >
          Got it
        </button>
      </div>
    </section>
  );
}
