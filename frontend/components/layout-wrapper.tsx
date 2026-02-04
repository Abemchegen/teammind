"use client";

import type { ReactNode } from "react";
import { useState, useEffect } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";

interface LayoutWrapperProps {
  children: ReactNode;
  role?: "student" | "teacher" | "admin";
  userName?: string;
  userEmail?: string;
}

export function LayoutWrapper({
  children,
  role,
  userName,
  userEmail,
}: LayoutWrapperProps) {
  const [user, setUser] = useState<{
    username: string;
    email: string;
    role: string;
  } | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const displayName = user?.username || userName || "User";
  const displayEmail = user?.email || userEmail || "user@example.com";
  const displayRole =
    (user?.role as "student" | "teacher" | "admin") || role || "student";

  return (
    <div className="flex h-screen bg-background">
      <Sidebar role={displayRole} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          role={displayRole}
          userName={displayName}
          userEmail={displayEmail}
        />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
