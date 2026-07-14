"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Settings2, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface WorkspaceSettingsNavProps {
  workspaceSlug: string;
}

const TABS = [
  {
    href: (slug: string) => `/workspace/${slug}/settings`,
    label: "General",
    icon: Settings2,
    match: (pathname: string, slug: string) =>
      pathname === `/workspace/${slug}/settings`,
  },
  {
    href: (slug: string) => `/workspace/${slug}/settings/members`,
    label: "Members",
    icon: Users,
    match: (pathname: string, slug: string) =>
      pathname.startsWith(`/workspace/${slug}/settings/members`),
  },
] as const;

export function WorkspaceSettingsNav({
  workspaceSlug,
}: WorkspaceSettingsNavProps) {
  const pathname = usePathname();

  return (
    <div className="space-y-4">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 h-8 gap-1.5 text-muted-foreground hover:text-foreground"
        render={<Link href={`/workspace/${workspaceSlug}/projects`} />}
      >
        <ArrowLeft className="size-3.5" />
        Back to projects
      </Button>

      <nav
        aria-label="Settings sections"
        className="flex w-fit items-center gap-1 rounded-lg border bg-muted/40 p-1"
      >
        {TABS.map((tab) => {
          const href = tab.href(workspaceSlug);
          const active = tab.match(pathname, workspaceSlug);
          const Icon = tab.icon;

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                active
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="size-3.5" />
              {tab.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default WorkspaceSettingsNav;
