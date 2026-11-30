import Link from "next/link";
import type { ReactNode } from "react";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
const sizes = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};
const variants = {
  primary: "bg-brand text-white hover:bg-brand-deep shadow-soft",
  secondary: "bg-white text-brand border border-line hover:bg-brand-light",
  pink: "bg-pink-blush text-plum hover:bg-pink-rose hover:text-white",
  outline: "border border-brand text-brand hover:bg-brand-light",
  ghost: "text-body hover:text-plum hover:bg-brand-light",
  danger: "bg-rose-600 text-white hover:bg-rose-700",
};

type Props = {
  children: ReactNode;
  href?: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  children,
  href,
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: Props) {
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
