"use client";
import { useState } from "react";

export default function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
      setStatus("copied");
    } catch {
      const input = document.createElement("textarea");
      input.value = text;
      input.setAttribute("readonly", "");
      input.style.position = "fixed";
      input.style.opacity = "0";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      let copied = false;
      try {
        input.focus();
        input.select();
        copied = document.execCommand("copy");
      } catch {
        copied = false;
      } finally {
        input.remove();
      }
      setStatus(copied ? "copied" : "failed");
    }
    window.setTimeout(() => setStatus("idle"), 2000);
  };
  return (
    <button
      type="button"
      className="ct-copy"
      onClick={copy}
      aria-label={status === "copied" ? `${label} copied` : status === "failed" ? `Could not copy ${label}` : `Copy ${label}`}
    >
      {status === "copied" ? "Copied ✓" : status === "failed" ? "Copy failed" : "Copy"}
    </button>
  );
}