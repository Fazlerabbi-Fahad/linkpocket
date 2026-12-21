"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toApiError, type ApiError } from "@/lib/api";
import type { Collection } from "@/lib/types";
import { primary, secondary } from "./styles";
import { inTreeOrder } from "./tree";

export { button, primary, secondary } from "./styles";

export const control =
  "mt-1 w-full rounded-md border border-input bg-card px-3 py-2 text-base font-normal outline-none focus:border-primary focus:ring-2 focus:ring-ring/30";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // showModal gives focus trapping, Escape to close and an inert background.
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-xl bg-card p-6 text-foreground shadow-xl backdrop:bg-black/50"
    >
      <h2 id={titleId} className="mb-4 text-xl font-bold">
        {title}
      </h2>
      {children}
    </dialog>
  );
}

type FormProps = {
  submitLabel: string;
  pendingLabel?: string;
  onSubmit: (values: Record<string, string>) => Promise<void>;
  onCancel: () => void;
  extra?: ReactNode;
  children: (fieldError: (name: string) => ReactNode) => ReactNode;
};

/** A dialog form that shows server errors, per field when the API names one. */
export function Form({ submitLabel, pendingLabel = "Saving…", onSubmit, onCancel, extra, children }: FormProps) {
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>);
    } catch (err) {
      setError(toApiError(err));
      setPending(false);
    }
  }

  const fieldError = (name: string) => {
    const message = error?.fields[name]?.[0];
    return message && <span className="mt-1 block font-normal text-danger">{message}</span>;
  };

  return (
    <form onSubmit={submit} className="space-y-3 text-sm font-medium">
      {error && (
        <p role="alert" className="rounded-md bg-danger-soft p-3 font-normal text-danger">
          {error.message}
        </p>
      )}
      {children(fieldError)}
      <div className="flex items-center gap-2 pt-2">
        {extra}
        <button type="button" onClick={onCancel} className={`${secondary} ml-auto`}>
          Cancel
        </button>
        <button type="submit" disabled={pending} className={primary}>
          {pending ? pendingLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}

export function CollectionSelect({ collections, defaultValue }: { collections: Collection[]; defaultValue?: string }) {
  return (
    <label className="block">
      Collection
      <select name="collectionId" defaultValue={defaultValue} className={control}>
        {inTreeOrder(collections).map(({ collection, depth }) => (
          <option key={collection.id} value={collection.id}>
            {depth ? "— " : ""}
            {collection.icon} {collection.name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ConfirmDialog({
  title,
  message,
  onConfirm,
  onClose,
}: {
  title: string;
  message: string;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <Form submitLabel="Delete" pendingLabel="Deleting…" onSubmit={onConfirm} onCancel={onClose}>
        {() => <p className="font-normal text-muted-foreground">{message}</p>}
      </Form>
    </Modal>
  );
}
