"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { control } from "./ui";

const MAX_TAGS = 20;
const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase().slice(0, 30).trim();

/**
 * Chips with autocomplete. The value is submitted with the surrounding form as JSON,
 * including text that was typed but not yet turned into a chip.
 */
export function TagInput({
  label,
  name,
  defaultValue = [],
  suggestions,
  autoFocus,
}: {
  label: string;
  name: string;
  defaultValue?: string[];
  suggestions: string[];
  autoFocus?: boolean;
}) {
  const id = useId();
  const [tags, setTags] = useState(defaultValue);
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapper = useRef<HTMLDivElement>(null);

  // Closed on click, not blur: the list is part of the layout, and collapsing it on
  // mousedown would move the dialog buttons before the click landed.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (wrapper.current && !event.composedPath().includes(wrapper.current)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const typed = normalize(draft);
  const options = suggestions.filter((s) => !tags.includes(s) && s.includes(typed)).slice(0, 8);
  const expanded = open && options.length > 0;
  const full = tags.length >= MAX_TAGS;
  const value = typed && !full && !tags.includes(typed) ? [...tags, typed] : tags;

  function add(...values: string[]) {
    const next = values.map(normalize).filter(Boolean);
    setTags((current) => [...new Set([...current, ...next])].slice(0, MAX_TAGS));
    setDraft("");
    setActive(-1);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Tab") {
      setOpen(false);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (options.length ? (Math.max(i, step > 0 ? -1 : 0) + step + options.length) % options.length : -1));
    } else if (event.key === "Enter") {
      const choice = expanded && active >= 0 ? options[active] : typed;
      // With nothing to add, Enter submits the form as usual.
      if (!choice) return;
      event.preventDefault();
      add(choice);
    } else if (event.key === "Escape" && expanded) {
      // Close the list, not the whole dialog.
      event.preventDefault();
      setOpen(false);
    } else if (event.key === "Backspace" && !draft) {
      setTags((current) => current.slice(0, -1));
    }
  }

  return (
    <div ref={wrapper}>
      <label htmlFor={id}>{label}</label>
      <input type="hidden" name={name} value={JSON.stringify(value)} />
      {tags.length > 0 && (
        <ul className="mt-1 flex flex-wrap gap-1">
          {tags.map((t) => (
            <li key={t} className="flex items-center gap-1 rounded-full bg-accent py-0.5 pl-2 pr-1 text-xs text-accent-foreground">
              {t}
              <button
                type="button"
                aria-label={`Remove tag ${t}`}
                onClick={() => setTags(tags.filter((x) => x !== t))}
                className="rounded-full px-1 hover:bg-accent-strong"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div>
        <input
          id={id}
          role="combobox"
          aria-expanded={expanded}
          aria-controls={`${id}-list`}
          aria-activedescendant={expanded && active >= 0 ? `${id}-${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          autoFocus={autoFocus}
          disabled={full}
          placeholder={full ? `${MAX_TAGS} tags is the limit` : "Type and press Enter"}
          value={draft}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            // A comma, typed or pasted, ends a tag.
            const parts = event.target.value.split(",");
            const rest = parts.pop() ?? "";
            if (parts.length) add(...parts);
            setDraft(rest);
            setOpen(true);
            setActive(-1);
          }}
          className={control}
        />
        {expanded && (
          <ul id={`${id}-list`} role="listbox" className="mt-1 max-h-32 overflow-auto rounded-md border border-border bg-card py-1 font-normal shadow-sm">
            {options.map((option, i) => (
              <li
                key={option}
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === active}
                // Keeps focus in the input while clicking.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => add(option)}
                className={`cursor-pointer px-3 py-1 ${i === active ? "bg-accent-strong" : "hover:bg-muted"}`}
              >
                {option}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
