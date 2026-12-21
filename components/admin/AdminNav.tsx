"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ canSeeAdminPages }: { canSeeAdminPages: boolean }) {
  const path = usePathname();
  const tabs = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/users", label: "Users" },
    ...(canSeeAdminPages
      ? [
          { href: "/admin/staff", label: "Staff" },
          { href: "/admin/audit", label: "Audit log" },
        ]
      : []),
  ];
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-1 border-b border-border">
      {tabs.map((tab) => {
        const current = path === tab.href;
        return (
          <NextLink
            key={tab.href}
            href={tab.href}
            aria-current={current ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${
              current ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </NextLink>
        );
      })}
    </nav>
  );
}
