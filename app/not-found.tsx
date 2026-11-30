import Link from "next/link";
import { Compass } from "lucide-react";

export const metadata = { title: "Page not found — ElevateHer" };

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center px-4">
      <div className="text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-gradient shadow-soft">
          <Compass className="h-8 w-8 text-white" />
        </span>
        <p className="mt-6 font-display text-sm font-semibold uppercase tracking-widest text-pink-rose">
          404 — page not found
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-plum md:text-4xl">
          This path doesn&apos;t exist — yet.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-body">
          The page you&apos;re looking for may have moved or never existed. But
          your career path is still here, waiting for you.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-gradient-to-r from-pink-rose to-brand px-6 py-3 text-sm font-semibold text-white shadow-soft transition-transform duration-200 hover:scale-[1.04]"
          >
            Back home
          </Link>
          <Link
            href="/pathways-public"
            className="rounded-full border border-line bg-white px-6 py-3 text-sm font-semibold text-plum transition-colors hover:bg-lavender"
          >
            Explore career pathways
          </Link>
        </div>
      </div>
    </main>
  );
}
