import { secondary } from "../library/ui";

export function Pager({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-4 text-sm">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)} className={secondary}>
        Previous
      </button>
      <span>
        Page {page} of {totalPages}
      </span>
      <button disabled={page >= totalPages} onClick={() => onPage(page + 1)} className={secondary}>
        Next
      </button>
    </div>
  );
}

export const Alert = ({ children }: { children: React.ReactNode }) => (
  <p role="alert" className="rounded-md bg-danger-soft p-3 text-sm text-danger">
    {children}
  </p>
);

export const tableWrap = "overflow-x-auto rounded-xl border border-border bg-card";
export const th = "px-3 py-2 font-medium";
export const td = "px-3 py-2";
