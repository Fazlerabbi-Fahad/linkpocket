"use client";

import { useEffect, useState } from "react";
import { useFilters } from "./useFilters";

const DEBOUNCE_MS = 300;

export function SearchBar() {
  const { filters, update } = useFilters();
  const [value, setValue] = useState(filters.q);
  const [seen, setSeen] = useState(filters.q);

  // Back, forward and "clear filters" change the URL; the box follows.
  if (filters.q !== seen) {
    setSeen(filters.q);
    if (filters.q !== value.trim()) setValue(filters.q);
  }

  useEffect(() => {
    const q = value.trim();
    if (q === filters.q) return;
    // Starting a search adds a history entry; refining it does not.
    const timer = setTimeout(() => update({ q, view: undefined }, filters.q ? "replace" : "push"), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, filters.q, update]);

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="order-last w-full sm:order-none sm:w-auto sm:max-w-md sm:flex-1">
      <input
        type="search"
        aria-label="Search links"
        placeholder="Search your links"
        maxLength={200}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="w-full rounded-md border border-input bg-card px-3 py-2 text-base outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
      />
    </form>
  );
}
