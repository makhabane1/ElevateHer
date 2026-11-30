"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  Users,
  MessageCircle,
  Briefcase,
  BookOpen,
  Home,
  Info,
  Mail,
  HelpCircle,
  Compass,
  ChevronDown,
} from "lucide-react";
const explore = [
  {
    href: "/learning-public",
    label: "Learning Academy",
    icon: BookOpen,
    desc: "Courses & skill tracks",
  },
  {
    href: "/pathways-public",
    label: "Career Pathways",
    icon: Compass,
    desc: "Find your route into tech",
  },
  {
    href: "/mentorship-public",
    label: "Mentorship Hub",
    icon: Users,
    desc: "Get matched with mentors",
  },
  {
    href: "/community-public",
    label: "Community",
    icon: MessageCircle,
    desc: "Connect & share",
  },
  {
    href: "/opportunities-public",
    label: "Opportunities Hub",
    icon: Briefcase,
    desc: "Jobs, gigs & events",
  },
];

const links = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About", icon: Info },
  { href: "/faq", label: "FAQ", icon: HelpCircle },
  { href: "/contact", label: "Contact", icon: Mail },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
function exploreActive(pathname: string) {
  return explore.some((e) => pathname.startsWith(e.href));
}

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false); // mobile drawer
  const [dd, setDd] = useState(false); // explore dropdown
  const ddRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // navbar shadow on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close dropdown on outside click / Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node))
        setDd(false);
    };
    const onKey = (e: KeyboardEvent) =>
      e.key === "Escape" && (setDd(false), setOpen(false));
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // close drawer on route change
  useEffect(() => {
    setOpen(false);
    setDd(false);
  }, [pathname]);

  // lock scroll while drawer open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const underline = (active: boolean) => (
    <span
      className={`absolute inset-x-3 bottom-0.5 h-0.5 origin-left rounded-full bg-rose transition-transform duration-200 ${
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      }`}
    />
  );

  const NavLink = ({ href, label }: { href: string; label: string }) => {
    const active = isActive(pathname, href);
    return (
      <Link
        href={href}
        className={`nav-link group relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
          active ? "text-rose" : "text-plum/80 hover:text-plum"
        }`}
        aria-current={active ? "page" : undefined}
      >
        {label}
        {underline(active)}
      </Link>
    );
  };

  return (
    <header
      className={`sticky top-0 z-50 transition-shadow duration-300 ${
        scrolled ? "shadow-nav" : "shadow-none"
      }`}
    >
      {/* glassmorphism bar */}
      <div className="border-b border-line/70 bg-white/90 backdrop-blur-[12px] dark:border-night-line/70 dark:bg-night-bg/90">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 lg:px-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2"
            aria-label="ElevateHer home"
          >
            <Image
              src="/logo.svg"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 rounded-xl shadow-soft"
              priority
            />
            <span className="font-display text-lg font-bold tracking-tight text-plum">
              Elevate<span className="text-rose">Her</span>
            </span>
          </Link>

          {/* Desktop nav — centered */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            <NavLink href="/" label="Home" />
            <NavLink href="/about" label="About" />

            {/* Explore dropdown */}
            <div ref={ddRef} className="relative">
              <button
                className={`nav-link group relative flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                  exploreActive(pathname)
                    ? "text-rose"
                    : "text-plum/80 hover:text-plum"
                }`}
                aria-expanded={dd}
                aria-haspopup="menu"
                onClick={() => setDd((v) => !v)}
              >
                Explore
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${dd ? "rotate-180" : ""}`}
                />
                {underline(exploreActive(pathname))}
              </button>

              {/* dropdown panel */}
              <div
                className={`dd-panel absolute left-1/2 top-full z-50 mt-3 w-80 -translate-x-1/2 rounded-2xl border border-line bg-white p-2 shadow-nav ${
                  dd ? "dd-open" : "dd-closed pointer-events-none"
                }`}
                role="menu"
              >
                <div className="rounded-xl bg-lavender px-4 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-plum/60">
                    Explore ElevateHer
                  </p>
                </div>
                {explore.map((e) => (
                  <Link
                    key={e.href}
                    href={e.href}
                    role="menuitem"
                    className={`group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-200 ${
                      isActive(pathname, e.href)
                        ? "bg-lavender/70"
                        : "hover:bg-lavender/60"
                    }`}
                  >
                    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-lavender text-plum transition-colors duration-200 group-hover:bg-rose group-hover:text-white">
                      <e.icon className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-plum">
                        {e.label}
                      </span>
                      <span className="block text-xs text-plum/60">
                        {e.desc}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <NavLink href="/faq" label="FAQ" />
          </nav>

          {/* Desktop CTAs — right */}
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              href="/signin"
              className="rounded-full px-4 py-2 text-sm font-semibold text-plum/80 transition-colors duration-200 hover:bg-lavender hover:text-plum"
            >
              Sign In
            </Link>
            <Link
              href="/join"
              className="cta-glow rounded-full bg-gradient-to-r from-rose to-purple px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-transform duration-200 hover:scale-[1.04] active:scale-95"
            >
              Join Free
            </Link>
          </div>

          {/* Mobile toggle + theme */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              className="rounded-lg p-2 text-plum transition-colors hover:bg-lavender lg:hidden"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-label="Toggle menu"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* mobile backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-plum/40 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* mobile drawer */}
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-[86%] max-w-sm flex-col bg-white shadow-nav transition-transform duration-300 ease-out lg:hidden dark:bg-night-surface ${
          open ? "translate-x-0" : "translate-x-full"
        } ${mounted ? "" : "no-transition"}`}
        aria-label="Mobile menu"
        aria-hidden={!open}
      >
        {/* drawer header + CTA at top */}
        <div className="flex items-center justify-between border-b border-line px-4 py-3 dark:border-night-line">
          <span className="font-display text-lg font-bold text-plum">
            Elevate<span className="text-rose">Her</span>
          </span>
          <button
            className="rounded-lg p-2 text-plum hover:bg-lavender"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="border-b border-line p-4 dark:border-night-line">
          <Link
            href="/join"
            onClick={() => setOpen(false)}
            className="cta-glow block rounded-full bg-gradient-to-r from-rose to-purple py-3 text-center text-base font-semibold text-white shadow-soft transition-transform duration-200 hover:scale-[1.02] active:scale-95"
          >
            Join Free
          </Link>
          <Link
            href="/signin"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-full py-2.5 text-center text-sm font-semibold text-plum/80 hover:bg-lavender"
          >
            Sign In
          </Link>
        </div>

        {/* large touch-friendly items */}
        <nav className="flex-1 overflow-y-auto p-3" aria-label="Mobile">
          {[
            links[0],
            links[1],
            { href: "#", label: "Explore", icon: Compass, explore: true },
            links[2],
            links[3],
          ].map((l) =>
            (l as { explore?: boolean }).explore ? (
              <details key="explore" className="group rounded-xl">
                <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl px-4 py-3.5 text-base font-semibold text-plum transition-colors hover:bg-lavender dark:text-night-heading dark:hover:bg-night-line [&::-webkit-details-marker]:hidden">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-lavender text-plum">
                    <Compass className="h-4 w-4" />
                  </span>
                  Explore
                  <ChevronDown className="ml-auto h-4 w-4 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="ml-4 border-l border-line pl-2">
                  {explore.map((e) => (
                    <Link
                      key={e.href}
                      href={e.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                        isActive(pathname, e.href)
                          ? "text-rose"
                          : "text-plum/80 hover:bg-lavender"
                      }`}
                    >
                      <e.icon className="h-4 w-4" />
                      {e.label}
                    </Link>
                  ))}
                </div>
              </details>
            ) : (
              <Link
                key={l.href}
                href={l.href!}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-base font-semibold transition-colors ${
                  isActive(pathname, l.href!)
                    ? "text-rose"
                    : "text-plum hover:bg-lavender"
                }`}
              >
                <span
                  className={`grid h-9 w-9 place-items-center rounded-lg ${
                    isActive(pathname, l.href!)
                      ? "bg-rose text-white"
                      : "bg-lavender text-plum"
                  }`}
                >
                  <l.icon className="h-4 w-4" />
                </span>
                {l.label}
              </Link>
            ),
          )}
        </nav>
      </aside>
    </header>
  );
}
