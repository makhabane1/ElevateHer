import Link from "next/link";
import type { ReactNode } from "react";
import Image from "next/image";

export function Logo({
  href = "/",
  light = false,
}: {
  href?: string;
  light?: boolean;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2"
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
      <span
        className={`font-display font-bold text-lg ${light ? "text-white" : "text-plum"}`}
      >
        Elevate<span className="text-pink-rose">Her</span>
      </span>
    </Link>
  );
}

export function Badge({
  children,
  tone = "brand",
  className = "",
}: {
  children: ReactNode;
  tone?: "brand" | "pink" | "neutral" | "success" | "warn";
  className?: string;
}) {
  const tones: Record<string, string> = {
    brand: "bg-brand-light text-brand-deep",
    pink: "bg-pink-baby text-pink-rose",
    neutral: "bg-gray-100 text-gray-600",
    success: "bg-emerald-50 text-emerald-700",
    warn: "bg-amber-50 text-amber-700",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`bg-white rounded-2xl border border-line shadow-card p-6 dark:bg-night-surface dark:border-night-line dark:text-night-text ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-8 max-w-2xl">
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-wider text-brand mb-2">
          {eyebrow}
        </p>
      )}
      <h2 className="text-2xl md:text-3xl font-bold">{title}</h2>
      {description && <p className="mt-3 text-body">{description}</p>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white/60 py-14 px-6 text-center dark:border-night-line dark:bg-night-surface/60">
      {icon && <div className="mb-3 text-brand">{icon}</div>}
      <h3 className="font-semibold text-plum">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-body">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ProgressBar({
  value,
  className = "",
}: {
  value: number;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div
      className={`h-2 w-full rounded-full bg-brand-light overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-brand-gradient transition-all"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <Card className="flex items-center gap-4">
      {icon && (
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-light text-brand">
          {icon}
        </div>
      )}
      <div>
        <p className="text-sm text-body">{label}</p>
        <p className="text-2xl font-bold text-plum font-display">{value}</p>
        {hint && <p className="text-xs text-body/80">{hint}</p>}
      </div>
    </Card>
  );
}
