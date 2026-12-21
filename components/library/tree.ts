import type { Collection } from "@/lib/types";

/** Flattens the one-level tree into display order, each parent followed by its children. */
export function inTreeOrder(collections: Collection[]) {
  return collections
    .filter((c) => !c.parentId)
    .flatMap((parent) => [
      { collection: parent, depth: 0 },
      ...collections.filter((c) => c.parentId === parent.id).map((child) => ({ collection: child, depth: 1 })),
    ]);
}
