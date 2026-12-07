"use client";

import { useState } from "react";

export function CopyLinkButton() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2500);
  };

  return (
    <>
      <button type="button" className="retro-button retro-paper copy-link" onClick={copy}>
        انسخ الرابط
      </button>
      <span className="copy-status" role="status">
        {state === "copied" && "تم نسخ الرابط ✓"}
        {state === "failed" && "انسخه من شريط العنوان"}
      </span>
    </>
  );
}