import { FiBookmark, FiClock, FiHeart } from "react-icons/fi";

const stats = [
  { key: "savedCount", label: "Saved", icon: FiBookmark },
  { key: "likedCount", label: "Liked", icon: FiHeart },
  { key: "watchedCount", label: "Watched", icon: FiClock }
];

const ProfileCard = ({ profile }) => (
  <div className="surface h-max overflow-hidden rounded-3xl p-6 sm:p-7">
    <div className="mb-6 h-24 rounded-2xl bg-[radial-gradient(circle_at_15%_10%,rgba(34,211,238,.30),transparent_45%),linear-gradient(125deg,#111827,#172d3a_55%,#164e63)]" />
    <div className="-mt-12 flex items-end gap-4">
      <div className="grid h-[4.5rem] w-[4.5rem] flex-none place-items-center overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-br from-cyan-300 to-blue-600 text-2xl font-black text-neutral-950 shadow-lg dark:border-[#11151d]">
        {profile.avatar ? (
          <img src={profile.avatar} alt="" className="h-full w-full object-cover" />
        ) : (
          profile.name?.charAt(0) || "V"
        )}
      </div>
      <div className="min-w-0">
        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-300">Your account</p>
        <h1 className="truncate text-xl font-extrabold tracking-tight">{profile.name}</h1>
        <p className="mt-0.5 truncate text-xs text-neutral-600 dark:text-neutral-400">{profile.email}</p>
      </div>
    </div>
    <div className="mt-7 grid grid-cols-3 gap-2">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.key}
            className="rounded-2xl border border-neutral-200/80 bg-neutral-50/80 p-3 text-center transition hover:border-cyan-300/60 hover:bg-cyan-50/50 dark:border-white/[0.07] dark:bg-white/[0.025] dark:hover:bg-cyan-300/[0.04]"
          >
            <Icon className="mx-auto h-4 w-4 text-cyan-600 dark:text-cyan-300" />
            <p className="mt-1.5 text-xl font-extrabold tabular-nums">{profile[stat.key] || 0}</p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-neutral-500">{stat.label}</p>
          </div>
        );
      })}
    </div>
  </div>
);

export default ProfileCard;
