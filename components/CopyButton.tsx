"use client";
import { useState } from "react";

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch { /* clipboard blocked: the link above still works */ }
  };
  return (
    <button type="button" className="ct-copy" onClick={copy} aria-label={`Copy ${label}`}>
      {done ? "Copied ✓" : "Copy"}
    </button>
  );
}