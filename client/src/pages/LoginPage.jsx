import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiArrowUpRight, FiLogIn, FiPlay } from "react-icons/fi";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const LoginPage = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login(form);
      showToast("Welcome back.", "success");
      const destination = location.state?.from;
      navigate(destination ? `${destination.pathname}${destination.search || ""}${destination.hash || ""}` : "/", { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-backdrop grid min-h-screen place-items-center bg-neutral-50 px-4 py-8 text-neutral-950 dark:bg-[#080a0f] dark:text-neutral-50 sm:px-6">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-neutral-200/80 bg-white shadow-2xl shadow-neutral-950/10 dark:border-white/[0.08] dark:bg-[#10141c] dark:shadow-black/35 lg:min-h-[660px] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#0b111b] p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-28 -top-28 h-96 w-96 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="absolute -bottom-36 -left-24 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl" />
          <Link to="/" className="focus-ring relative flex w-max items-center gap-3 rounded-xl">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 font-black text-neutral-950">
            V
          </span>
            <span className="text-xl font-extrabold tracking-tight">vidara<span className="text-cyan-400">.</span></span>
          </Link>
          <div className="relative my-12 max-w-lg">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200/15 bg-cyan-100/[0.07] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-200"><FiPlay /> A better video rabbit hole</span>
            <h1 className="text-5xl font-black leading-[1.05] tracking-tight xl:text-6xl">Find the videos you didn’t know you needed.</h1>
            <p className="mt-5 max-w-md text-base leading-7 text-slate-300">A personal place for the topics you love, the channels you follow, and the things you’re about to discover.</p>
          </div>
          <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-400/15 text-lg text-cyan-300"><FiArrowUpRight /></span>
            <div><p className="text-sm font-semibold">Made for your curiosity</p><p className="mt-0.5 text-xs text-slate-400">Your interests shape what comes next.</p></div>
          </div>
        </section>

        <section className="flex items-center justify-center p-5 sm:p-10 lg:p-12">
          <div className="w-full max-w-md">
            <Link to="/" className="focus-ring mb-8 flex w-max items-center gap-2 rounded-xl lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 font-black text-neutral-950">V</span>
              <span className="text-xl font-extrabold tracking-tight">vidara<span className="text-cyan-500">.</span></span>
            </Link>
            <form onSubmit={handleSubmit}>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Welcome back</p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Sign in to Vidara</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">Your next favorite video is right where you left it.</p>
          <div className="mt-6">
            <ErrorMessage message={error} />
          </div>
          <div className="mt-6 grid gap-5">
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Email</span>
              <input
                type="email"
                className="control"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Password</span>
              <input
                type="password"
                className="control"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                minLength={8}
                required
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="focus-ring mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 text-sm font-bold text-neutral-950 shadow-lg shadow-cyan-950/10 transition hover:-translate-y-0.5 hover:bg-cyan-300 disabled:translate-y-0 disabled:opacity-60"
          >
            <FiLogIn />
            <span>{loading ? "Signing in" : "Login"}</span>
          </button>
          <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
            New here?{" "}
            <Link to="/register" className="font-semibold text-cyan-600 dark:text-cyan-400">
              Create an account
            </Link>
          </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
};

export default LoginPage;
