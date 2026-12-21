"use client";

import { useCallback, useEffect, useState } from "react";
import { api, toApiError } from "@/lib/api";
import type { Collection } from "@/lib/types";

/** Collections and a counter to bump after a change, shared by the AI Workspace pages. */
export function useWorkspace() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    api<{ items: Collection[] }>("GET", "/collections")
      .then((data) => setCollections(data.items))
      .catch((err) => setError(toApiError(err).message));
  }, [version]);

  return { collections, projects: collections.filter((c) => c.type === "project"), error, version, reload };
}
