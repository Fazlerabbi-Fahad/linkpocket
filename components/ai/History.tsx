"use client";

import { Timeline } from "./Timeline";
import { useWorkspace } from "./useWorkspace";

export function History() {
  const { projects, version } = useWorkspace();
  return (
    <>
      <h1>AI work history</h1>
      <Timeline path="/ai/timeline" version={version} projects={projects} />
    </>
  );
}
