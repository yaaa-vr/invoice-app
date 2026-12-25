"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";

const links = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  },
  { href: "/invoices", label: "Invoices", icon: "M6 3h9l4 4v14H6zM14 3v5h5" },
  {
    href: "/clients",
    label: "Clients",
    icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  },
];

function Icon({ d }: { d: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-4 m-4 hidden h-[calc(100vh-2rem)] w-60 shrink-0 flex-col rounded-3xl bg-sidebar p-5 text-sidebar-text md:flex">
        <p className="font-display px-3 pb-6 text-2xl text-white">
          Invoice App
        </p>

        <nav className="grid gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition-all duration-200 hover:translate-x-1 hover:text-white ${
                isActive(l.href)
                  ? "bg-white/10 text-white"
                  : "hover:bg-white/10"
              }`}
            >
              <Icon d={l.icon} />
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto grid gap-4">
          <div className="rounded-2xl border border-white/15 p-4 text-sm transition-colors duration-200 hover:border-white/40">
            <p className="font-semibold text-white">Upgrade to Pro</p>
            <p className="mt-1">Unlimited invoices, no watermark.</p>
          </div>
          <UserButton />
        </div>
      </aside>

      {/* Mobile top bar */}
      <nav className="flex items-center gap-1 overflow-x-auto bg-sidebar p-2 text-sidebar-text md:hidden">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-xl px-3 py-2 text-sm ${
              isActive(l.href) ? "bg-white/10 text-white" : ""
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </>
  );
}