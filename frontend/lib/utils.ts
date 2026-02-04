import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Authentication utilities
export async function validateToken(): Promise<boolean> {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    // Try to validate token with auth service
    const response = await fetch(`http://localhost:8001/validate-token?token=${token}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    return response.ok;
  } catch (error) {
    console.error("Token validation failed:", error);
    return false;
  }
}

export function handleAuthError(error: any, router: any) {
  if (error?.response?.status === 401 || error?.status === 401) {
    // Token is invalid, clear storage and redirect to login
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/auth/login");
    return true; // Indicates auth error was handled
  }
  return false; // Not an auth error
}

export function getAuthHeaders() {
  const token = localStorage.getItem("token");
  if (!token || token === "null" || token === "undefined") {
    return {
      "Content-Type": "application/json",
    };
  }
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}
