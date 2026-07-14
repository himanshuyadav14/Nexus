"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

/** Project root always lands on the Kanban / tasks board. */
export default function ProjectIndexPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceSlug = params.workspaceSlug as string;
  const projectId = params.projectId as string;

  useEffect(() => {
    router.replace(
      `/workspace/${workspaceSlug}/projects/${projectId}/tasks`
    );
  }, [router, workspaceSlug, projectId]);

  return null;
}
