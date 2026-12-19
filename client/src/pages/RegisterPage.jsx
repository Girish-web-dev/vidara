import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowUpRight, FiPlay, FiUserPlus } from "react-icons/fi";
import ErrorMessage from "../components/ErrorMessage.jsx";
import PreferenceEditor from "../components/PreferenceEditor.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";

const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    preferredCategories: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await register(form);
      showToast("Your Vidara account is ready.", "success");
      navigate("/");
    } catch (registerError) {
      setError(registerError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-backdrop grid min-h-screen place-items-center bg-neutral-50 px-4 py-8 text-neutral-950 dark:bg-[#080a0f] dark:text-neutral-50 sm:px-6">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-neutral-200/80 bg-white shadow-2xl shadow-neutral-950/10 dark:border-white/[0.08] dark:bg-[#10141c] dark:shadow-black/35 lg:min-h-[700px] lg:grid-cols-[0.9fr_1.1fr]">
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
            <h1 className="text-5xl font-black leading-[1.05] tracking-tight xl:text-6xl">Your interests. Your next obsession.</h1>
            <p className="mt-5 max-w-md text-base leading-7 text-slate-300">Make your own list, follow your curiosity, and let Vidara bring your next watch to you.</p>
          </div>
          <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] p-4 backdrop-blur">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-cyan-400/15 text-lg text-cyan-300"><FiArrowUpRight /></span>
            <div><p className="text-sm font-semibold">Start with what you love</p><p className="mt-0.5 text-xs text-slate-400">You can change your interests any time.</p></div>
          </div>
        </section>

        <section className="flex items-center justify-center p-5 sm:p-9 lg:p-11">
          <div className="w-full max-w-xl">
            <Link to="/" className="focus-ring mb-7 flex w-max items-center gap-2 rounded-xl lg:hidden">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-blue-500 font-black text-neutral-950">V</span>
              <span className="text-xl font-extrabold tracking-tight">vidara<span className="text-cyan-500">.</span></span>
            </Link>
            <form onSubmit={handleSubmit}>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Make yourself at home</p>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Create your account</h2>
          <p className="mt-2 text-sm leading-6 text-neutral-600 dark:text-neutral-400">Pick up to 10 topics to shape your first feed.</p>
          <div className="mt-5">
            <ErrorMessage message={error} />
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="text-sm font-semibold">Name</span>
              <input
                className="control"
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                minLength={2}
                required
              />
            </label>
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
            <label className="grid gap-2 sm:col-span-2">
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

          <div className="mt-6 rounded-2xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.07] dark:bg-white/[0.025] sm:p-5">
            <PreferenceEditor
              value={form.preferredCategories}
              onChange={(preferredCategories) =>
                setForm((current) => ({ ...current, preferredCategories }))
              }
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="focus-ring mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 text-sm font-bold text-neutral-950 shadow-lg shadow-cyan-950/10 transition hover:-translate-y-0.5 hover:bg-cyan-300 disabled:translate-y-0 disabled:opacity-60"
          >
            <FiUserPlus />
            <span>{loading ? "Creating" : "Register"}</span>
          </button>
          <p className="mt-6 text-center text-sm text-neutral-600 dark:text-neutral-400">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-cyan-600 dark:text-cyan-400">
              Login
            </Link>
          </p>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
};

export default RegisterPage;
