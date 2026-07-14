import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-black px-4 py-12">
      {/* Brand Header */}
      <div className="mb-8 flex flex-col items-center text-center">
        <Link href="/" className="mb-2">
          <BrandLogo
            size="lg"
            showWordmark
            priority
            wordmarkClassName="text-2xl font-bold text-white"
          />
        </Link>
        <p className="text-sm text-neutral-500">
          Collaborative Workspace for Modern Teams
        </p>
      </div>

      {/* Auth Card */}
      <main className="w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-950 p-6 sm:p-8">
        {children}
      </main>

      <footer className="mt-8 text-center text-xs text-neutral-600">
        &copy; {new Date().getFullYear()} Nexus Inc. All rights reserved.
      </footer>
    </div>
  );
}
