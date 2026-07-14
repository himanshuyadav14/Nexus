"use client";

import { useRouter } from "next/navigation";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { useWorkspaces } from "@/hooks/use-workspace";
import { useWorkspaceStore } from "@/store/workspace.store";
import { getInitials, cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export function WorkspaceSwitcher() {
  const router = useRouter();
  const { data: workspaces, isLoading } = useWorkspaces();
  const { currentWorkspace, setWorkspace, setRole, setProject } =
    useWorkspaceStore();

  const handleSwitch = (slug: string) => {
    if (currentWorkspace?.slug === slug) return;
    setWorkspace(null);
    setRole(null);
    setProject(null);
    router.push(`/workspace/${slug}/projects`);
  };

  if (isLoading) {
    return <Skeleton className="h-9 w-full rounded-lg" />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            className="w-full justify-between gap-2 px-2 font-normal"
            data-tour="workspace-switcher"
          />
        }
      >
        <span className="flex min-w-0 items-center gap-2">
          <Avatar size="sm" className="rounded-md">
            {currentWorkspace?.logoUrl ? (
              <AvatarImage
                src={currentWorkspace.logoUrl}
                alt={currentWorkspace.name}
              />
            ) : null}
            <AvatarFallback className="rounded-md text-[10px]">
              {getInitials(currentWorkspace?.name || "WS")}
            </AvatarFallback>
          </Avatar>
          <span className="truncate text-sm font-medium">
            {currentWorkspace?.name || "Select workspace"}
          </span>
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 opacity-50" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          {(workspaces || []).map((ws) => {
            const isActive = currentWorkspace?._id === ws._id;
            return (
              <DropdownMenuItem
                key={ws._id}
                onClick={() => handleSwitch(ws.slug)}
                className="gap-2"
              >
                <Avatar size="sm" className="rounded-md">
                  {ws.logoUrl ? (
                    <AvatarImage src={ws.logoUrl} alt={ws.name} />
                  ) : null}
                  <AvatarFallback className="rounded-md text-[10px]">
                    {getInitials(ws.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="flex-1 truncate">{ws.name}</span>
                <Check
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "opacity-100" : "opacity-0"
                  )}
                />
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => router.push("/onboarding")}
            className="gap-2"
          >
            <Plus className="size-4" />
            Create workspace
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default WorkspaceSwitcher;
