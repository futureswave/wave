"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col justify-center px-4 sm:px-6">
      <h1 className="tracking-display text-5xl uppercase leading-[0.9] text-white sm:text-7xl">This page did not load</h1>
      <p className="mt-5 max-w-xl leading-relaxed text-white/75">Something failed on our side. Trying again usually fixes it.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="secondary">
          Go to homepage
        </Button>
      </div>
    </div>
  );
}
