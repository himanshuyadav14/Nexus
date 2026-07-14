"use client";

import { AppTopbar } from "@/components/layout/app-topbar";
import { CommandPalette } from "@/components/command/command-palette";
import { ProductTour } from "@/components/onboarding/product-tour";
import { useSocketSync } from "@/hooks/use-socket-sync";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useSocketSync();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <AppTopbar />
      <main className="flex-1">{children}</main>
      <CommandPalette />
      <ProductTour />
    </div>
  );
}
