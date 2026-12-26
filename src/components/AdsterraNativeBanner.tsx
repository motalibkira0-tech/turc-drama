"use client";

import { useEffect } from "react";

const SCRIPT_URL = "https://bancadeltempoidea.org/21/2f7cf9e9fcb83dbba669dee8f15bba8d";
const CONTAINER_ID = "container-2f7cf9e9fcb83dbba669dee8f15bba8d";

export function AdsterraNativeBanner() {
  useEffect(() => {
    const container = document.getElementById(CONTAINER_ID);
    if (!container || container.dataset.loaded === "true") return;

    container.dataset.loaded = "true";
    const script = document.createElement("script");
    script.async = true;
    script.src = SCRIPT_URL;
    script.setAttribute("fetchpriority", "high");
    script.setAttribute("data-cfasync", "false");
    script.onerror = () => {
      container.dataset.loaded = "error";
    };

    // Keep the loader next to its target element, matching the supplied Adsterra snippet.
    container.insertAdjacentElement("afterend", script);

    return () => {
      script.remove();
      container.replaceChildren();
      delete container.dataset.loaded;
    };
  }, []);

  return (
    <section className="container-shell py-5" aria-label="مساحة إعلانية">
      <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] p-3 text-center">
        <p className="mb-2 text-[10px] font-medium text-zinc-500">إعلان</p>
        <div id={CONTAINER_ID} className="mx-auto min-h-[90px] w-full" />
      </div>
    </section>
  );
}
