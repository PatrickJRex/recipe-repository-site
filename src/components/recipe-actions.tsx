"use client";

import { useState } from "react";
import { Icon } from "@/components/icon";

export function RecipeActions() {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const url = window.location.href;
    const ok = await copyText(url);
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="relative flex items-center gap-3 print:hidden">
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="text-white"
          onClick={() => void copyLink()}
        >
          <Icon icon="fa-solid fa-share-from-square" className="size-6" />
          <span className="sr-only">
            {copied ? "Link copied" : "Copy recipe link"}
          </span>
        </button>
        <button
          type="button"
          className="text-white"
          onClick={() => window.print()}
        >
          <Icon icon="fa-solid fa-print" className="size-6" />
          <span className="sr-only">Print recipe</span>
        </button>
      </div>
      <p className="font-outfit text-sm text-white" aria-live="polite">
        {copied ? "Link copied" : ""}
      </p>
    </div>
  );
}

async function copyText(text: string) {
  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => {
        window.setTimeout(() => reject(new Error("clipboard timeout")), 400);
      }),
    ]);
    return true;
  } catch {
    return fallbackCopy(text);
  }
}

function fallbackCopy(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}
