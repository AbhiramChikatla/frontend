"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  GraduationCap,
  UserCircle,
  BookOpen,
  Puzzle,
  CreditCard,
  Ticket,
  DollarSign,
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Students", href: "/students", icon: GraduationCap },
  { label: "Profiles", href: "/profiles", icon: UserCircle },
  { label: "Courses", href: "/courses", icon: BookOpen },
  { label: "Modules", href: "/modules", icon: Puzzle },
  { label: "Payments", href: "/payments", icon: CreditCard },
  { label: "Coupons", href: "/coupons", icon: Ticket },
  { label: "Currency Rates", href: "/currency-rates", icon: DollarSign },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      <div className="flex h-16 items-center gap-3 px-6 border-b border-sidebar-border">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-primary">
          <BookOpen className="h-4 w-4 text-sidebar-primary-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-semibold tracking-tight text-sidebar-foreground">
            LearnHub
          </h1>
          <p className="text-[11px] text-sidebar-foreground/50">
            Admin Panel
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4">
        <div className="mb-2 px-3">
          <span className="text-[11px] font-medium uppercase tracking-wider text-sidebar-foreground/40">
            Navigation
          </span>
        </div>
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-primary"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <div className="rounded-md bg-sidebar-accent px-3 py-2">
          <p className="text-[11px] text-sidebar-foreground/50">Backend API</p>
          <p className="text-xs font-mono text-sidebar-foreground/70 truncate">
            localhost:8080
          </p>
        </div>
      </div>
    </aside>
  );
}
