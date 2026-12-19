import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const CategoryBar = () => {
  const { user, bootstrapping } = useAuth();
  const interests = user?.preferredCategories || [];

  if (bootstrapping) return null;

  return (
    <nav aria-label="Your interests" className="-mx-4 mb-8 overflow-x-auto px-4 pb-1">
      <div className="flex w-max items-center gap-2">
        {interests.map((interest) => (
          <NavLink
            key={interest}
            to={`/category/${encodeURIComponent(interest)}`}
            className={({ isActive }) =>
              `focus-ring h-9 rounded-full border px-4 text-[13px] font-semibold leading-9 transition ${
                isActive
                  ? "border-cyan-400/40 bg-cyan-400/15 text-cyan-800 dark:text-cyan-200"
                  : "border-neutral-200 bg-white/65 text-neutral-700 hover:border-neutral-300 hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.025] dark:text-neutral-300 dark:hover:border-white/15 dark:hover:bg-white/[0.06]"
              }`
            }
          >
            {interest}
          </NavLink>
        ))}
        <NavLink
          to={user ? "/profile" : "/login"}
          className="focus-ring h-9 rounded-full border border-dashed border-neutral-300 px-4 text-[13px] font-semibold leading-9 text-neutral-600 transition hover:border-cyan-500 hover:text-cyan-700 dark:border-white/15 dark:text-neutral-400 dark:hover:text-cyan-200"
        >
          {user ? "Edit interests" : "Sign in to set interests"}
        </NavLink>
      </div>
    </nav>
  );
};

export default CategoryBar;
