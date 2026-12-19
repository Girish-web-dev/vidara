import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiSearch } from "react-icons/fi";

const SearchBar = ({ initialValue = "", compact = false }) => {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = query.trim();

    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex w-full items-center overflow-hidden rounded-xl border border-neutral-300/80 bg-neutral-100/75 transition focus-within:border-cyan-500/60 focus-within:bg-white focus-within:ring-4 focus-within:ring-cyan-500/[0.07] dark:border-white/[0.09] dark:bg-white/[0.04] dark:focus-within:bg-white/[0.06] ${
        compact ? "h-10" : "h-12"
      }`}
    >
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search videos, channels, topics..."
        aria-label="Search videos"
        className="h-full min-w-0 flex-1 bg-transparent px-4 text-sm text-neutral-950 outline-none placeholder:text-neutral-500 dark:text-neutral-50"
      />
      <button
        type="submit"
        aria-label="Search"
        className="focus-ring grid h-full w-12 flex-none place-items-center border-l border-neutral-300/80 text-neutral-500 transition hover:bg-cyan-50 hover:text-cyan-700 dark:border-white/[0.08] dark:text-neutral-300 dark:hover:bg-cyan-300/10 dark:hover:text-cyan-200"
      >
        <FiSearch />
      </button>
    </form>
  );
};

export default SearchBar;
