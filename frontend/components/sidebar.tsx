"use client";

import type React from "react";

import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Calendar,
  MessageSquare,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

interface SidebarProps {
  role?: "student" | "teacher" | "admin";
}

export function Sidebar({ role = "student" }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  const studentNav: NavSection[] = [
    {
      title: "Main",
      items: [
        {
          label: "Dashboard",
          href: "/student/dashboard",
          icon: <LayoutDashboard className="w-4 h-4" />,
          badge: 0,
        },
        {
          label: "Assignments",
          href: "/student/assignments/list",
          icon: <FileText className="w-4 h-4" />,
          badge: 0,
        },
      ],
    },
    {
      title: "Collaborate",
      items: [
        {
          label: "Groups",
          href: "/student/groups/list",
          icon: <Users className="w-4 h-4" />,
        },
        {
          label: "Chat",
          href: "/student/chat/group/1",
          icon: <MessageSquare className="w-4 h-4" />,
        },
        {
          label: "Forums",
          href: "/student/forums/list",
          icon: <BookOpen className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Learning",
      items: [
        {
          label: "Seminars",
          href: "/student/seminars/list",
          icon: <Calendar className="w-4 h-4" />,
        },
        {
          label: "Resources",
          href: "/student/resources/library",
          icon: <BookOpen className="w-4 h-4" />,
        },
        {
          label: "AI Recommendations",
          href: "/student/ai-recommendations",
          icon: <BarChart3 className="w-4 h-4" />,
        },
      ],
    },
  ];

  const teacherNav: NavSection[] = [
    {
      title: "Main",
      items: [
        {
          label: "Dashboard",
          href: "/teacher/dashboard",
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          label: "Assignments",
          href: "/teacher/assignments/list",
          icon: <FileText className="w-4 h-4" />,
        },
        {
          label: "Resources",
          href: "/teacher/resources",
          icon: <BookOpen className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Manage",
      items: [
        {
          label: "Groups",
          href: "/teacher/groups/list",
          icon: <Users className="w-4 h-4" />,
        },
        {
          label: "Seminars",
          href: "/teacher/seminars/list",
          icon: <Calendar className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Analytics",
      items: [
        {
          label: "Students",
          href: "/teacher/analytics/students",
          icon: <BarChart3 className="w-4 h-4" />,
        },
        {
          label: "Engagement",
          href: "/teacher/analytics/engagement",
          icon: <BarChart3 className="w-4 h-4" />,
        },
        {
          label: "Risk Report",
          href: "/teacher/analytics/risk-report",
          icon: <BarChart3 className="w-4 h-4" />,
        },
      ],
    },
  ];

  const adminNav: NavSection[] = [
    {
      title: "System",
      items: [
        {
          label: "Dashboard",
          href: "/admin/dashboard",
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          label: "Users",
          href: "/admin/users",
          icon: <Users className="w-4 h-4" />,
        },
        {
          label: "Logs",
          href: "/admin/logs",
          icon: <FileText className="w-4 h-4" />,
        },
      ],
    },
    {
      title: "Monitoring",
      items: [
        {
          label: "Analytics",
          href: "/admin/analytics",
          icon: <BarChart3 className="w-4 h-4" />,
        },
        {
          label: "Services",
          href: "/admin/services",
          icon: <Settings className="w-4 h-4" />,
        },
      ],
    },
  ];

  const navSections =
    role === "teacher" ? teacherNav : role === "admin" ? adminNav : studentNav;

  const toggleSection = (title: string) => {
    setExpandedSections((prev) =>
      prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]
    );
  };

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href);

  const NavLink = ({ item }: { item: NavItem }) => (
    <Link href={item.href}>
      <Button
        variant={isActive(item.href) ? "secondary" : "ghost"}
        className="w-full justify-start gap-3 text-sm"
        onClick={() => setIsOpen(false)}
      >
        {item.icon}
        <span className="flex-1 text-left">{item.label}</span>
        {item.badge ? (
          <span className="ml-auto bg-primary text-primary-foreground text-xs rounded-full px-2 py-0.5">
            {item.badge}
          </span>
        ) : null}
      </Button>
    </Link>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 left-4 z-50">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-md"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed md:relative md:flex flex-col w-64 h-screen bg-card border-r border-border transition-all duration-300 ease-in-out z-40 ${
          isOpen ? "left-0" : "-left-64 md:left-0"
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg text-foreground">TeamMind</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-6">
          {navSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-xs font-semibold text-muted-foreground px-3 mb-3 uppercase">
                {section.title}
              </h3>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <NavLink key={item.href} item={item} />
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-4 space-y-2">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-sm"
            onClick={() => router.push("/profile/settings")}
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-sm text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => router.push("/auth/login")}
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </Button>
        </div>
      </aside>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
