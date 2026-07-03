"use client";

import { useMemo, useState } from "react";

type ChipInputProps = {
  label: string;
  name: string;
  initialValues: string[];
  placeholder: string;
  helperText?: string;
  suggestions?: string[];
};

export function ChipInput({
  label,
  name,
  initialValues,
  placeholder,
  helperText,
  suggestions = [],
}: ChipInputProps) {
  const [items, setItems] = useState<string[]>(() => initialValues);
  const [draft, setDraft] = useState("");

  const serialized = useMemo(() => JSON.stringify(items), [items]);

  function addItem(value: string) {
    const trimmed = value.trim();
    if (!trimmed) {
      return;
    }

    setItems((current) => {
      if (current.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
        return current;
      }

      return [...current, trimmed];
    });
    setDraft("");
  }

  function removeItem(value: string) {
    setItems((current) => current.filter((item) => item !== value));
  }

  return (
    <div className="field">
      <label htmlFor={`${name}-draft`}>{label}</label>
      <div className="stack">
        <div className="pill-row">
          {items.length ? (
            items.map((item) => (
              <button
                key={item}
                type="button"
                className="pill"
                onClick={() => removeItem(item)}
                aria-label={`Remove ${item}`}
              >
                {item} <span aria-hidden="true">×</span>
              </button>
            ))
          ) : (
            <span className="help">ยังไม่มีรายการ</span>
          )}
        </div>

        <input
          id={`${name}-draft`}
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              addItem(draft);
            }
          }}
          onBlur={() => addItem(draft)}
          placeholder={placeholder}
        />

        <input type="hidden" name={name} value={serialized} />

        {suggestions.length ? (
          <div className="pill-row">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="pill"
                onClick={() => addItem(suggestion)}
              >
                + {suggestion}
              </button>
            ))}
          </div>
        ) : null}

        {helperText ? <div className="help">{helperText}</div> : null}
      </div>
    </div>
  );
}
