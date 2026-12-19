import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FiBookmark,
  FiClock,
  FiHome,
  FiLogIn,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSun,
  FiUser,
  FiX
} from "react-icons/fi";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import SearchBar from "./SearchBar.jsx";

const navItems = [
  { to: "/", label: "Home", icon: FiHome },
  { to: "/saved", label: "Saved", icon: FiBookmark },
  { to: "/history", label: "History", icon: FiClock },
  { to: "/profile", label: "Profile", icon: FiUser }
];

const navClass = ({ isActive }) =>
  `focus-ring flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
    isActive
      ? "bg-cyan-400/15 text-cyan-800 dark:text-cyan-200"
      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
  }`;

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/70 bg-white/85 shadow-sm shadow-neutral-950/[0.02] backdrop-blur-2xl dark:border-white/[0.07] dark:bg-[#090c12]/85 dark:shadow-black/10">
      <div className="mx-auto flex h-[4.5rem] max-w-[1680px] items-center gap-3 px-4 sm:gap-5 sm:px-6">
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
          className="focus-ring grid h-10 w-10 place-items-center rounded-xl text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-white/[0.07] xl:hidden"
        >
          {open ? <FiX /> : <FiMenu />}
        </button>

        <NavLink to="/" className="focus-ring flex shrink-0 items-center gap-2 rounded-lg">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 via-cyan-400 to-blue-500 text-base font-black text-neutral-950 shadow-md shadow-cyan-950/20 ring-1 ring-white/30">
            V
          </span>
          <span className="text-lg font-extrabold tracking-tight">vidara<span className="text-cyan-500">.</span></span>
        </NavLink>

        <div className="hidden max-w-lg flex-1 xl:block">
          <SearchBar compact />
        </div>

        <nav className="ml-auto hidden items-center gap-1 xl:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={navClass}>
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          aria-label="Toggle theme"
          onClick={toggleTheme}
          className="focus-ring grid h-10 w-10 flex-none place-items-center rounded-xl text-neutral-700 transition hover:bg-neutral-100 dark:text-neutral-200 dark:hover:bg-white/[0.07]"
        >
          {theme === "dark" ? <FiSun /> : <FiMoon />}
        </button>

        {user ? (
          <button
            type="button"
            onClick={handleLogout}
            className="focus-ring hidden h-10 items-center gap-2 rounded-xl border border-neutral-200 px-3 text-sm font-semibold text-neutral-700 transition hover:border-neutral-300 hover:bg-neutral-100 dark:border-white/10 dark:text-neutral-200 dark:hover:border-white/20 dark:hover:bg-white/[0.07] sm:flex"
          >
            <FiLogOut />
            <span>Logout</span>
          </button>
        ) : (
          <NavLink
            to="/login"
            className="focus-ring hidden h-10 items-center gap-2 rounded-xl bg-cyan-400 px-4 text-sm font-bold text-neutral-950 shadow-sm shadow-cyan-950/15 transition hover:bg-cyan-300 sm:flex"
          >
            <FiLogIn />
            <span>Login</span>
          </NavLink>
        )}
      </div>

      <div className="border-t border-neutral-200/70 px-4 py-3 dark:border-white/[0.07] xl:hidden">
        <SearchBar compact />
      </div>

      {open && (
        <div className="border-t border-neutral-200/70 bg-white/95 px-4 py-3 dark:border-white/[0.07] dark:bg-[#090c12]/95 xl:hidden">
          <nav className="grid gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={navClass}
                  onClick={() => setOpen(false)}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            {user ? (
              <button type="button" onClick={() => { setOpen(false); handleLogout(); }} className={navClass({ isActive: false })}>
                <FiLogOut className="h-4 w-4" /> Logout
              </button>
            ) : (
              <NavLink to="/login" className={navClass} onClick={() => setOpen(false)}>
                <FiLogIn className="h-4 w-4" /> Login
              </NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
