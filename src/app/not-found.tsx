"use client";

import { NotFoundGlitch } from "@/components/motion/not-found/glitch";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <NotFoundGlitch
        title="Page not found"
        description="That route moved, vanished, or never existed in Sukli."
        homeHref="/dashboard"
        homeLabel="Back to dashboard"
        browseHref="/"
        browseLabel="Home"
      />
    </div>
  );
}
