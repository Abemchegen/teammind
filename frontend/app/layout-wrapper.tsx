"use client";

import type React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { validateToken } from "@/lib/utils";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { Toaster } from "@/components/ui/toaster";

export function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const isAuthPage = pathname.startsWith("/auth") || pathname === "/";

  const role = pathname.startsWith("/teacher")
    ? "teacher"
    : pathname.startsWith("/admin")
    ? "admin"
    : "student";

  // Check authentication for protected routes
  useEffect(() => {
    if (!isAuthPage) {
      const token = localStorage.getItem("token");
      const user = localStorage.getItem("user");

      if (!token || !user) {
        router.push("/auth/login");
        return;
      }

      // Validate token on app load
      validateToken().then((isValid) => {
        if (!isValid) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          router.push("/auth/login");
        }
      });
    }
  }, [pathname, router, isAuthPage]);

  if (isAuthPage) {
    return (
      <>
        {children}
        <Toaster />
      </>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar role={role} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
