"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Users,
  MessageCircle,
  BriefcaseBusiness,
  FolderKanban,
  Award,
  Bell,
  Settings,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  FileText,
} from "lucide-react";
import type { UserRole } from "@/lib/types";

const learnerNav = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/learning", label: "My Learning", icon: BookOpen },
  { href: "/pathways", label: "Career Pathways", icon: Compass },
  { href: "/mentorship", label: "Mentorship", icon: Users },
  { href: "/community", label: "Community", icon: MessageCircle },
  { href: "/career-centre", label: "Career Centre", icon: FileText },
  { href: "/portfolio", label: "Portfolio", icon: FolderKanban },
  { href: "/opportunities", label: "Opportunities", icon: BriefcaseBusiness },
  { href: "/achievements", label: "Achievements", icon: Award },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

const mentorNav = [
  { href: "/mentorship", label: "Mentorship", icon: Users },
  { href: "/community", label: "Community", icon: MessageCircle },
  { href: "/opportunities", label: "Opportunities", icon: BriefcaseBusiness },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

const adminNav = [
  { href: "/admin", label: "Admin Overview", icon: ShieldCheck },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/mentors", label: "Mentor Applications", icon: Users },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  {
    href: "/admin/opportunities",
    label: "Opportunities",
    icon: BriefcaseBusiness,
  },
  { href: "/admin/community", label: "Moderation", icon: MessageCircle },
  {
    href: "/admin/opportunities",
    label: "Opportunities Hub",
    icon: BriefcaseBusiness,
  },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({
  role,
  name,
  avatarUrl,
  unread = 0,
  children,
}: {
  role: UserRole;
  name: string;
  avatarUrl: string | null;
  unread?: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav =
    role === "admin" ? adminNav : role === "mentor" ? mentorNav : learnerNav;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-line px-5 py-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-gradient text-white font-bold">
            E
          </span>
          <span className="font-display font-bold text-plum">
            Elevate<span className="text-pink-rose">Her</span>
          </span>
        </Link>
      </div>
      <nav
        className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4"
        aria-label="Dashboard"
      >
        {nav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/dashboard" &&
              item.href !== "/admin" &&
              pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.label + item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-brand text-white shadow-soft"
                  : "text-body hover:bg-brand-light hover:text-brand-deep"
              }`}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
              <span className="flex-1">{item.label}</span>
              {item.href === "/notifications" && unread > 0 && (
                <span className="rounded-full bg-pink-coral px-2 py-0.5 text-[10px] font-bold text-white">
                  {unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-line p-4">
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt=""
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <div className="grid h-9 w-9 place-items-center rounded-full bg-pink-baby font-semibold text-pink-rose">
              {name.charAt(0).toUpperCase() || "H"}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-plum">
              {name || "Welcome"}
            </p>
            <p className="text-xs capitalize text-body">{role}</p>
          </div>
          <form action="/auth/signout" method="post">
            <button
              className="rounded-lg p-2 text-body hover:bg-pink-baby hover:text-pink-rose"
              aria-label="Sign out"
              type="submit"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-warm">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-white lg:block">
        {sidebar}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-white px-4 py-3 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-gradient text-white font-bold">
            E
          </span>
          <span className="font-display font-bold text-plum">ElevateHer</span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          className="p-2 text-plum"
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-plum/40"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            {sidebar}
          </aside>
        </div>
      )}

      <main className="px-4 py-6 lg:ml-64 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
