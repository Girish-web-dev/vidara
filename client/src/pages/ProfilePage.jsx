import { useEffect, useState } from "react";
import ErrorMessage from "../components/ErrorMessage.jsx";
import LoadingSkeleton from "../components/LoadingSkeleton.jsx";
import PreferenceEditor from "../components/PreferenceEditor.jsx";
import ProfileCard from "../components/ProfileCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import api from "../services/api.js";

const ProfilePage = () => {
  const { setUser } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: "",
    avatar: "",
    preferredCategories: []
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get("/users/profile");
        setProfile(data.data);
        setForm({
          name: data.data.name || "",
          avatar: data.data.avatar || "",
          preferredCategories: data.data.preferredCategories || []
        });
      } catch (profileError) {
        setError(profileError.message);
        showToast(profileError.message, "error");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [showToast]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);

    try {
      const { data } = await api.put("/users/profile", form);
      setProfile(data.data);
      setUser((current) =>
        current
          ? {
              ...current,
              name: data.data.name,
              avatar: data.data.avatar,
              preferredCategories: data.data.preferredCategories,
              savedCount: data.data.savedCount,
              likedCount: data.data.likedCount,
              watchedCount: data.data.watchedCount
            }
          : current
      );
      showToast("Profile updated.", "success");
    } catch (saveError) {
      showToast(saveError.message, "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSkeleton count={6} />;
  }

  if (error || !profile) {
    return <ErrorMessage message={error || "Profile could not be loaded"} />;
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-8">
      <ProfileCard profile={profile} />

      <form onSubmit={handleSubmit} className="surface rounded-3xl p-5 sm:p-8">
        <div className="mb-7 flex items-start justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-300">Make it yours</p>
            <h2 className="text-2xl font-extrabold tracking-tight">Profile &amp; interests</h2>
            <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">Shape the videos you see. You can update this any time.</p>
          </div>
          <span className="hidden rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-500 dark:border-white/10 sm:block">Your account</span>
        </div>
        <div className="grid gap-5">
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
            <span className="text-sm font-semibold">Avatar URL</span>
            <input
              className="control"
              value={form.avatar}
              onChange={(event) => setForm((current) => ({ ...current, avatar: event.target.value }))}
              placeholder="https://..."
            />
          </label>

          <PreferenceEditor
            value={form.preferredCategories}
            onChange={(preferredCategories) =>
              setForm((current) => ({ ...current, preferredCategories }))
            }
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="focus-ring mt-7 h-12 rounded-xl bg-cyan-400 px-6 text-sm font-bold text-neutral-950 shadow-md shadow-cyan-950/10 transition hover:-translate-y-0.5 hover:bg-cyan-300 disabled:translate-y-0 disabled:opacity-60"
        >
          {saving ? "Saving" : "Save Changes"}
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
