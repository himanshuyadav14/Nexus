"use client";

import { api } from "@/lib/api";
import { useAuthStore } from "@/store/auth.store";
import { ApiSuccessResponse } from "@/types/api.types";
import { User } from "@/types/auth.types";
import {
  peekAuthNext,
  safeNextPath,
  stashAuthNext,
} from "@/lib/auth-redirect";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";

interface AuthProviderProps {
  children: React.ReactNode;
}

// Routes that don't require authentication
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { clearAuth, setAuth, isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState(true);

  // Check user session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res =
          await api.get<ApiSuccessResponse<{ user: User }>>("/user/me");
        if (res.data.success && res.data.data.user) {
          setAuth(res.data.data.user);
        }
      } catch {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, [setAuth, clearAuth]);

  // Keep ?next= stashed while on auth pages
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!["/login", "/register"].includes(pathname)) return;
    stashAuthNext(new URLSearchParams(window.location.search).get("next"));
  }, [pathname]);

  // Listen for unauthorized events from Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      clearAuth();
      const isPublic =
        PUBLIC_ROUTES.includes(pathname) || pathname.startsWith("/invite/");
      if (!isPublic) {
        router.push("/login");
      }
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [clearAuth, router, pathname]);

  // Client-side route guarding
  useEffect(() => {
    if (loading) return;

    const isPublicRoute =
      PUBLIC_ROUTES.includes(pathname) || pathname.startsWith("/invite/");

    if (!isAuthenticated && !isPublicRoute) {
      router.push("/login");
    } else if (
      isAuthenticated &&
      PUBLIC_ROUTES.includes(pathname) &&
      pathname !== "/"
    ) {
      const fromQuery =
        typeof window !== "undefined"
          ? safeNextPath(
              new URLSearchParams(window.location.search).get("next")
            )
          : null;
      const next = fromQuery || peekAuthNext();
      router.replace(next || "/onboarding");
    }
  }, [isAuthenticated, pathname, loading, router]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
