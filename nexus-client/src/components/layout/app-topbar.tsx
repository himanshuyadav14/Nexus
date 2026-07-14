"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  Compass,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/auth.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import { useUIStore } from "@/store/ui.store";
import { getInitials, cn } from "@/lib/utils";
import { requestProductTour } from "@/lib/product-tour";
import { WorkspaceSwitcher } from "@/components/layout/workspace-switcher";
import { NotificationBell } from "@/components/notification/notification-bell";
import { ChatPanel } from "@/components/shared/chat-panel";
import { BrandLogo } from "@/components/shared/brand-logo";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppTopbar() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const workspaceSlug = params.workspaceSlug as string | undefined;
  const { user } = useAuthStore();
  const { currentWorkspace } = useWorkspaceStore();
  const { logout, isLoggingOut } = useAuth();
  const setCommandPaletteOpen = useUIStore((s) => s.setCommandPaletteOpen);
  const [chatOpen, setChatOpen] = useState(false);

  const slug = workspaceSlug || currentWorkspace?.slug;
  const base = slug ? `/workspace/${slug}` : null;

  const nav = base
    ? [
        {
          href: base,
          label: "Dashboard",
          icon: LayoutDashboard,
          match: "dashboard",
        },
        {
          href: `${base}/projects`,
          label: "Projects",
          icon: FolderKanban,
          match: "/projects",
        },
        {
          href: `${base}/settings`,
          label: "Settings",
          icon: Settings,
          match: "/settings",
        },
        {
          href: `${base}/settings/members`,
          label: "Members",
          icon: Users,
          match: "/settings/members",
        },
      ]
    : [];

  return (
    <>
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80">
        <Link
          href={base ? base : "/onboarding"}
          className="flex shrink-0 items-center gap-2"
        >
          <BrandLogo size="md" />
        </Link>

        {base && (
          <>
            <div className="hidden w-48 sm:block md:w-56">
              <WorkspaceSwitcher />
            </div>

            <nav className="ml-1 flex items-center gap-0.5 overflow-x-auto">
              {nav.map((item) => {
                const active =
                  item.match === "dashboard"
                    ? pathname === base || pathname === `${base}/`
                    : item.match === "/settings"
                      ? pathname.endsWith("/settings")
                      : pathname.includes(item.match);
                const Icon = item.icon;
                const tourId =
                  item.match === "/projects"
                    ? "nav-projects"
                    : item.match === "/settings/members"
                      ? "nav-members"
                      : undefined;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-tour={tourId}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors",
                      active
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    )}
                  >
                    <Icon className="size-3.5" />
                    <span className="hidden md:inline">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </>
        )}

        <div className="ml-auto flex items-center gap-2">
          {base ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Open workspace chat"
                data-tour="workspace-chat-header"
                onClick={() => setChatOpen(true)}
              >
                <MessageCircle className="size-4" />
              </Button>
              <NotificationBell />
            </>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden gap-2 text-muted-foreground sm:inline-flex"
            data-tour="command-search"
            onClick={() => setCommandPaletteOpen(true)}
          >
            <Search className="size-3.5" />
            <span className="text-xs">Search</span>
            <kbd className="pointer-events-none rounded border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="sm:hidden"
            data-tour="command-search"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Open command palette"
          >
            <Search className="size-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 px-1.5 sm:px-2"
                />
              }
            >
              <Avatar size="sm">
                {user?.avatarUrl ? (
                  <AvatarImage src={user.avatarUrl} alt={user.name} />
                ) : null}
                <AvatarFallback>
                  {getInitials(user?.name || "U")}
                </AvatarFallback>
              </Avatar>
              <span className="hidden max-w-28 truncate text-sm sm:inline">
                {user?.name || "Account"}
              </span>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="min-w-48">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{user?.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {user?.email}
                    </span>
                  </div>
                </DropdownMenuLabel>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              {base && (
                <>
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={() => router.push(`${base}/projects`)}
                    >
                      <FolderKanban className="size-4" />
                      Projects
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push(`${base}/settings`)}
                    >
                      <Settings className="size-4" />
                      Workspace settings
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => router.push(`${base}/settings/members`)}
                    >
                      <Users className="size-4" />
                      Members
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuGroup>
                <DropdownMenuItem
                  onClick={() => requestProductTour()}
                >
                  <Compass className="size-4" />
                  Take a tour
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  disabled={isLoggingOut}
                  onClick={() => logout()}
                >
                  <LogOut className="size-4" />
                  {isLoggingOut ? "Logging out..." : "Log out"}
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {base ? (
        <>
          <button
            type="button"
            aria-label="Open workspace chat"
            data-tour="workspace-chat"
            onClick={() => setChatOpen(true)}
            className={cn(
              "fixed right-5 bottom-5 z-40 flex size-12 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-foreground shadow-md transition hover:border-emerald-500/50 hover:bg-muted hover:text-emerald-500 focus-visible:ring-3 focus-visible:ring-emerald-500/40 focus-visible:outline-none",
              chatOpen && "pointer-events-none opacity-0"
            )}
          >
            <MessageCircle className="size-5" />
            <span
              aria-hidden
              className="pointer-events-none absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full border border-border bg-card text-sm shadow-sm animate-[chat-fab-wave_0.9s_ease-in-out_4,chat-fab-fade_0.4s_ease-out_4s_forwards]"
            >
              👋
            </span>
          </button>
          <ChatPanel open={chatOpen} onOpenChange={setChatOpen} />
        </>
      ) : null}
    </>
  );
}

export default AppTopbar;
