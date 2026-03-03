"use client";

import { useRef } from "react";

// Date input with a custom white icon (native picker still used)
export default function DateInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const ref = useRef<HTMLInputElement | null>(null);

  function openPicker() {
    const el = ref.current;
    if (!el) return;

    // Chrome/Edge support showPicker; fallback to focus
    if (typeof (el as any).showPicker === "function") (el as any).showPicker();
    else el.focus();
  }

  return (
    <div className="date-wrap">
      <input
        ref={ref}
        className="input date-input"
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={openPicker} // opens picker when user clicks field/icon area
      />

      {/* White calendar icon overlay */}
      <svg className="date-icon" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="currentColor"
          d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h1V3a1 1 0 0 1 1-1Zm12 8H5v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10ZM6 6a1 1 0 0 0-1 1v1h14V7a1 1 0 0 0-1-1H6Z"
        />
      </svg>
    </div>
  );
}