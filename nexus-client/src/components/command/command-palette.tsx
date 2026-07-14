"use client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { useAuth } from "@/hooks/use-auth";
import {
  getRecentSearches,
  pushRecentSearch,
  useCommandPalette,
} from "@/hooks/use-command-palette";
import { useWorkspace } from "@/hooks/use-workspace";
import SearchService, { SearchResults } from "@/services/search.service";
import { useUIStore } from "@/store/ui.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import {
  FileText,
  FolderKanban,
  LogOut,
  Moon,
  Plus,
  Search,
  Settings,
  SquareCheckBig,
  Sun,
  User,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

function useDebouncedValue<T>(value: T, delay = 250): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function CommandPalette() {
  const router = useRouter();
  const params = useParams();
  const { setTheme, resolvedTheme } = useTheme();
  const { logout, isLoggingOut } = useAuth();
  const { open, setOpen, openModal } = useCommandPalette();
  const { currentWorkspace } = useWorkspaceStore();
  const workspaceSlugParam = params.workspaceSlug as string | undefined;
  const workspaceSlug = workspaceSlugParam || currentWorkspace?.slug;
  const { data: workspaceFromSlug } = useWorkspace(workspaceSlug);
  const workspaceId = currentWorkspace?._id || workspaceFromSlug?._id;
  const projectId = params.projectId as string | undefined;
  const base = workspaceSlug ? `/workspace/${workspaceSlug}` : null;

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const debouncedQuery = useDebouncedValue(query.trim(), 280);

  useEffect(() => {
    if (open) {
      setRecent(getRecentSearches());
    } else {
      setQuery("");
      setResults(null);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !workspaceId || !debouncedQuery) {
      setResults(null);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);

    SearchService.search(workspaceId, debouncedQuery)
      .then((data) => {
        if (cancelled) return;
        setResults(data);
        setRecent(pushRecentSearch(debouncedQuery));
      })
      .catch(() => {
        if (!cancelled) setResults({ projects: [], tasks: [], documents: [] });
      })
      .finally(() => {
        if (!cancelled) setSearching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, open, workspaceId]);

  const hasHits = useMemo(() => {
    if (!results) return false;
    return (
      results.projects.length +
        results.tasks.length +
        results.documents.length >
      0
    );
  }, [results]);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Command Palette"
      description="Search and run shortcuts"
    >
      <CommandInput
        placeholder="Search projects, tasks, documents…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>
          {searching
            ? "Searching…"
            : debouncedQuery
              ? "No results found."
              : "Type to search or pick a shortcut."}
        </CommandEmpty>

        {!debouncedQuery && (
          <>
            <CommandGroup heading="Quick Navigation">
              {base && (
                <CommandItem
                  onSelect={() => run(() => router.push(`${base}/projects`))}
                >
                  <FolderKanban />
                  Go to Projects
                  <CommandShortcut>P</CommandShortcut>
                </CommandItem>
              )}
              {base && (
                <CommandItem
                  onSelect={() => run(() => router.push(`${base}/settings`))}
                >
                  <Settings />
                  Go to Settings
                </CommandItem>
              )}
              {base && projectId && (
                <CommandItem
                  onSelect={() =>
                    run(() =>
                      router.push(`${base}/projects/${projectId}/tasks`),
                    )
                  }
                >
                  <SquareCheckBig />
                  Go to Project Tasks
                </CommandItem>
              )}
              <CommandItem
                onSelect={() => run(() => openModal("createProject"))}
                disabled={!workspaceId}
              >
                <Plus />
                Create Project
              </CommandItem>
              <CommandItem
                onSelect={() =>
                  run(() => {
                    if (projectId && base) {
                      router.push(`${base}/projects/${projectId}/tasks`);
                    }
                    useUIStore.getState().openModal("createTask", {
                      projectId,
                    });
                  })
                }
                disabled={!workspaceId}
              >
                <Plus />
                Create Task
              </CommandItem>
              <CommandItem
                onSelect={() => run(() => openModal("createDocument"))}
                disabled={!workspaceId}
              >
                <FileText />
                Create Document
              </CommandItem>
            </CommandGroup>

            {recent.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Recent Searches">
                  {recent.map((term) => (
                    <CommandItem
                      key={term}
                      value={`recent ${term}`}
                      onSelect={() => setQuery(term)}
                    >
                      <Search />
                      {term}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}

            <CommandSeparator />
            <CommandGroup heading="Shortcuts">
              <CommandItem
                onSelect={() =>
                  run(() =>
                    setTheme(resolvedTheme === "dark" ? "light" : "dark"),
                  )
                }
              >
                {resolvedTheme === "dark" ? <Sun /> : <Moon />}
                Toggle {resolvedTheme === "dark" ? "Light" : "Dark"} Mode
                <CommandShortcut>T</CommandShortcut>
              </CommandItem>
              <CommandItem
                onSelect={() => run(() => router.push("/onboarding"))}
              >
                <User />
                Profile / Onboarding
              </CommandItem>
              <CommandItem
                disabled={isLoggingOut}
                onSelect={() => run(() => logout())}
              >
                <LogOut />
                Log out
              </CommandItem>
            </CommandGroup>
          </>
        )}

        {debouncedQuery && hasHits && results && (
          <>
            {results.projects.length > 0 && (
              <CommandGroup heading={`Projects (${results.projects.length})`}>
                {results.projects.map((p) => (
                  <CommandItem
                    key={p._id}
                    value={`project ${p.name}`}
                    onSelect={() =>
                      run(() => {
                        if (!base) return;
                        router.push(`${base}/projects/${p._id}/tasks`);
                      })
                    }
                  >
                    <span className="text-base">{p.emoji || "📁"}</span>
                    {p.name}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.tasks.length > 0 && (
              <CommandGroup heading={`Tasks (${results.tasks.length})`}>
                {results.tasks.map((t) => (
                  <CommandItem
                    key={t._id}
                    value={`task ${t.title}`}
                    onSelect={() =>
                      run(() => {
                        if (!base) return;
                        router.push(
                          `${base}/projects/${t.projectId}/tasks?task=${t._id}`,
                        );
                      })
                    }
                  >
                    <SquareCheckBig />
                    <span className="truncate">{t.title}</span>
                    <CommandShortcut>{t.status}</CommandShortcut>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}

            {results.documents.length > 0 && (
              <CommandGroup heading={`Documents (${results.documents.length})`}>
                {results.documents.map((d) => (
                  <CommandItem
                    key={d._id}
                    value={`document ${d.title}`}
                    onSelect={() =>
                      run(() => {
                        if (!base) return;
                        router.push(
                          `${base}/projects/${d.projectId}/documents`,
                        );
                      })
                    }
                  >
                    <span className="text-base">{d.emoji || "📄"}</span>
                    {d.title}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}

export default CommandPalette;
