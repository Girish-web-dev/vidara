import { FiCompass } from "react-icons/fi";

const EmptyState = ({ title = "Nothing here yet", message = "Your videos will appear here." }) => (
  <div className="grid min-h-72 place-items-center rounded-3xl border border-dashed border-neutral-300/80 bg-white/45 p-8 text-center dark:border-white/10 dark:bg-white/[0.015]">
    <div className="max-w-sm">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-[1.35rem] bg-cyan-100 text-cyan-700 dark:bg-cyan-300/10 dark:text-cyan-200">
        <FiCompass className="h-7 w-7" />
      </span>
      <h2 className="mt-5 text-lg font-bold tracking-tight">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">{message}</p>
    </div>
  </div>
);

export default EmptyState;
