import { useState } from "react";
import { FiPlus, FiX } from "react-icons/fi";

const MAX_PREFERENCES = 10;

const cleanPreference = (value) =>
  value
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 40);

const PreferenceEditor = ({ value = [], onChange }) => {
  const [draft, setDraft] = useState("");

  const addPreference = (rawPreference) => {
    const preference = cleanPreference(rawPreference);

    if (!preference || preference.length < 2 || value.length >= MAX_PREFERENCES) {
      return;
    }

    const exists = value.some((item) => item.toLowerCase() === preference.toLowerCase());

    if (!exists) {
      onChange([...value, preference]);
    }

    setDraft("");
  };

  const removePreference = (preference) => {
    onChange(value.filter((item) => item !== preference));
  };

  const handleAddClick = () => {
    addPreference(draft);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addPreference(draft);
    }
  };

  const handlePaste = (event) => {
    const pasted = event.clipboardData.getData("text");

    if (!pasted.includes(",")) {
      return;
    }

    event.preventDefault();
    const next = [...value];
    const seen = new Set(next.map((item) => item.toLowerCase()));

    for (const rawPreference of pasted.split(",")) {
      const preference = cleanPreference(rawPreference);
      const key = preference.toLowerCase();

      if (preference.length >= 2 && !seen.has(key) && next.length < MAX_PREFERENCES) {
        seen.add(key);
        next.push(preference);
      }
    }

    onChange(next);
    setDraft("");
  };

  return (
    <div className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold">Your interests</p>
          <p className="mt-1 text-xs leading-5 text-neutral-500">
            Add up to {MAX_PREFERENCES} interests of your choice. Press Enter or + to add one.
          </p>
        </div>
        <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-xs font-bold tabular-nums text-cyan-800 dark:bg-cyan-300/10 dark:text-cyan-200">
          {value.length}/{MAX_PREFERENCES}
        </span>
      </div>

      <div className="flex gap-2">
        <input
          className="control min-w-0 flex-1"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onBlur={() => addPreference(draft)}
          aria-label="Add an interest"
          maxLength={40}
          placeholder="Add AI, React, cricket, cooking..."
          disabled={value.length >= MAX_PREFERENCES}
        />
        <button
          type="button"
          onClick={handleAddClick}
          disabled={value.length >= MAX_PREFERENCES}
          className="focus-ring grid h-11 w-11 flex-none place-items-center rounded-xl bg-cyan-400 text-neutral-950 shadow-sm transition hover:-translate-y-0.5 hover:bg-cyan-300 disabled:translate-y-0 disabled:opacity-50"
          aria-label="Add preference"
          title="Add preference"
        >
          <FiPlus />
        </button>
      </div>

      {value.length > 0 && (
        <div className="grid gap-3">
          <div className="flex flex-wrap gap-2">
          {value.map((preference) => (
            <span
              key={preference}
              className="inline-flex h-9 max-w-full items-center gap-2 rounded-xl border border-cyan-500/20 bg-cyan-50 px-3 text-sm font-semibold text-cyan-950 shadow-sm dark:border-cyan-300/15 dark:bg-cyan-300/[0.08] dark:text-cyan-100"
            >
              <span className="truncate">{preference}</span>
              <button
                type="button"
                onClick={() => removePreference(preference)}
                className="focus-ring grid h-6 w-6 place-items-center rounded-lg text-current transition hover:bg-cyan-200/70 dark:hover:bg-white/10"
                aria-label={`Remove ${preference}`}
                title="Remove"
              >
                <FiX className="h-4 w-4" />
              </button>
            </span>
          ))}
          </div>
          <button
            type="button"
            onClick={() => { onChange([]); setDraft(""); }}
            className="focus-ring w-max rounded-lg px-2 py-1 text-xs font-semibold text-neutral-500 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-400/10 dark:hover:text-rose-300"
          >
            Clear all interests
          </button>
        </div>
      )}

    </div>
  );
};

export default PreferenceEditor;
