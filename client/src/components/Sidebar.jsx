import { NavLink } from "react-router-dom";
import { FiGrid } from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";

const Sidebar = () => {
  const { user, bootstrapping } = useAuth();
  const interests = user?.preferredCategories || [];

  return (
  <aside className="sticky top-[4.5rem] hidden h-[calc(100vh-4.5rem)] w-60 shrink-0 overflow-y-auto border-r border-neutral-200/70 bg-white/35 px-3 py-6 dark:border-white/[0.07] dark:bg-white/[0.012] xl:block">
    <div className="mb-4 flex items-center gap-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
        <FiGrid />
        <span>Your interests</span>
      </div>
      {!bootstrapping && (
        <nav aria-label="Your interests" className="grid gap-1">
          {interests.map((interest) => (
            <NavLink
              key={interest}
              to={`/category/${encodeURIComponent(interest)}`}
              className={({ isActive }) =>
                `focus-ring rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                    : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-white"
                }`
              }
            >
              {interest}
            </NavLink>
          ))}
          <NavLink
            to={user ? "/profile" : "/login"}
            className="focus-ring rounded-lg px-3 py-2 text-sm font-medium text-cyan-700 hover:bg-neutral-100 dark:text-cyan-400 dark:hover:bg-neutral-800"
          >
            {user ? "Edit interests" : "Sign in to set interests"}
          </NavLink>
        </nav>
      )}
    </aside>
  );
};

export default Sidebar;
