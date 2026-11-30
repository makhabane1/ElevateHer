"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-[70vh] place-items-center px-4">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-plum">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-md text-body">
          An unexpected error occurred. Please try again — if it keeps
          happening, we&apos;re already on it.
        </p>
        <button
          onClick={reset}
          className="mt-8 rounded-full bg-gradient-to-r from-pink-rose to-brand px-6 py-3 text-sm font-semibold text-white shadow-soft transition-transform duration-200 hover:scale-[1.04]"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
