import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <div className="grid min-h-[65vh] place-items-center text-center">
    <div>
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-cyan-100 text-lg font-black text-cyan-800 dark:bg-cyan-300/10 dark:text-cyan-200">404</span>
      <h1 className="mt-5 text-3xl font-extrabold tracking-tight">This page wandered off</h1>
      <p className="mt-2 text-neutral-600 dark:text-neutral-400">
        This Vidara route does not exist.
      </p>
      <Link
        to="/"
        className="focus-ring mt-6 inline-flex h-12 items-center rounded-xl bg-cyan-400 px-5 text-sm font-bold text-neutral-950 transition hover:bg-cyan-300"
      >
        Go Home
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
