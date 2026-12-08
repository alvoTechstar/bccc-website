import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

/**
 * Input-styled dropdown — mirrors the prepaid-customer-portal SelectInput
 * (label above, white input box, custom menu) without pulling in MUI.
 * Used for the Bible version / book / chapter pickers.
 */
export interface PortalSelectOption {
  value: string;
  label: string;
  /** Renders a group header row when the group changes (like optgroup). */
  group?: string;
}

export function PortalSelect({
  label,
  placeholder = "Select…",
  value,
  options,
  onChange,
  testId,
  ariaLabel,
  className,
}: {
  label: string;
  placeholder?: string;
  value: string;
  options: PortalSelectOption[];
  onChange: (value: string) => void;
  testId?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open ]);

  let lastGroup: string | undefined;
  const rows: { type: "group"; key: string; label: string } | { type: "option"; option: PortalSelectOption }[] = [];
  for (const o of options) {
    if (o.group && o.group !== lastGroup) {
      lastGroup = o.group;
      rows.push({ type: "group", key: `group-${o.group}`, label: o.group });
    }
    rows.push({ type: "option", option: o });
  }

  return (
    <div ref={ref} className={`relative ${className ?? ""}`}>
      <span className="mb-1 block text-xs font-semibold lowercase tracking-wide text-slate-500 first-letter:uppercase">
        {label}
      </span>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ?? label}
        data-testid={testId}
        className="flex w-full items-center justify-between gap-2 rounded-[5px] border border-[#DDE0E2] bg-white px-3 py-[14px] text-left text-sm font-bold text-slate-800 transition-colors hover:border-accent focus:border-accent focus:outline-none"
      >
        <span className={`truncate ${selected ? "" : "font-normal text-slate-400"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel ?? label}
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-60 overflow-auto rounded-[5px] border border-[#DDE0E2] bg-white py-1 shadow-lg"
        >
          {rows.map((row) =>
            row.type === "group" ? (
              <li
                key={row.key}
                aria-hidden
                className="px-3 pb-1 pt-2 text-[11px] font-black uppercase tracking-[0.14em] text-slate-400"
              >
                {row.label}
              </li>
            ) : (
              <li key={row.option.value} role="option" aria-selected={row.option.value === value}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(row.option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-accent/10 hover:text-primary ${
                    row.option.value === value ? "font-bold text-primary" : "text-slate-700"
                  }`}
                >
                  <span className="truncate">{row.option.label}</span>
                  {row.option.value === value && <Check size={15} className="shrink-0" />}
                </button>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
}

export default PortalSelect;
