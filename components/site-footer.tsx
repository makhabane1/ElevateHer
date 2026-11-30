import Link from "next/link";
import { Logo } from "./ui";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white dark:border-night-line dark:bg-night-surface">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm text-body max-w-xs">
            Elevating Women. Empowering Futures. Her ambition deserves a
            platform.
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-plum mb-3">Platform</h3>
          <ul className="space-y-2 text-sm text-body">
            <li>
              <Link href="/learning-public" className="hover:text-brand">
                Learning Academy
              </Link>
            </li>
            <li>
              <Link href="/pathways-public" className="hover:text-brand">
                Career Pathways
              </Link>
            </li>
            <li>
              <Link href="/mentorship-public" className="hover:text-brand">
                Mentorship
              </Link>
            </li>
            <li>
              <Link href="/community-public" className="hover:text-brand">
                Community
              </Link>
            </li>
            <li>
              <Link href="/opportunities-public" className="hover:text-brand">
                Opportunities
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-plum mb-3">Company</h3>
          <ul className="space-y-2 text-sm text-body">
            <li>
              <Link href="/about" className="hover:text-brand">
                About & Mission
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-brand">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-brand">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/join" className="hover:text-brand">
                Join ElevateHer
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-semibold text-plum mb-3">Get started</h3>
          <p className="text-sm text-body mb-3">
            Create your free account and start building your career in tech
            today.
          </p>
          <Link
            href="/join"
            className="inline-flex rounded-xl bg-brand-gradient px-4 py-2.5 text-sm font-medium text-white shadow-soft hover:opacity-90"
          >
            Join ElevateHer →
          </Link>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-body">
        © {new Date().getFullYear()} ElevateHer. Elevating Women. Empowering
        Futures.
      </div>
    </footer>
  );
}
