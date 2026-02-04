"use client";

import { useState, useEffect } from "react";
import { LogOut, User, Shield, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { handleAuthError, getAuthHeaders } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface HeaderProps {
  userName?: string;
  userEmail?: string;
  role?: "student" | "teacher" | "admin";
}

export function Header({
  userName: propUserName,
  userEmail: propUserEmail,
  role: propRole,
}: HeaderProps) {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const userName = user?.username || propUserName || "User";
  const userEmail = user?.email || propUserEmail || "user@example.com";
  const role = user?.role || propRole;

  const handleLogout = () => {
    router.push("/auth/login");
  };

  return (
    <header className="border-b border-border bg-card sticky top-0 z-40">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left - Search/Title */}
        <div className="flex-1">
          <h1 className="text-sm font-semibold text-muted-foreground">
            Dashboard
          </h1>
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-4">
          {/* Profile */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="w-8 h-8">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userName}`}
                  />
                  <AvatarFallback>
                    {userName
                      ? userName
                          .split(" ")
                          .map((n: any[]) => n[0])
                          .join("")
                      : "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex flex-col gap-1">
                <span>{userName || "User"}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {userEmail || "user@example.com"}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => router.push("/profile/settings")}
              >
                <User className="w-4 h-4 mr-2" />
                <span>View Profile</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
              >
                <LogOut className="w-4 h-4 mr-2" />
                <span>Logout</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
