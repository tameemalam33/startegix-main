import { supabase } from "./supabase";

const PROFILE_COLUMNS = "id, name, email, role, created_at";

export const getSafeRole = (value) => (value === "admin" ? "admin" : "viewer");

export const getDashboardPathForRole = (role) =>
  getSafeRole(role) === "admin" ? "/admin" : "/dashboard";

const buildProfilePayload = (user, fallback = {}) => ({
  id: user.id,
  name: fallback.name || user.user_metadata?.name || user.email || "User",
  email: fallback.email || user.email || "",
  role: getSafeRole(fallback.role || user.user_metadata?.role),
  created_at: new Date().toISOString(),
});

const fetchProfileById = async (userId) =>
  supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

export async function ensureProfileForUser(user, fallback = {}) {
  if (!user?.id) {
    return { profile: null, error: new Error("User not found") };
  }

  const { data: existingProfile, error: readError } = await fetchProfileById(user.id);
  if (readError && readError.code !== "PGRST116") {
    return { profile: null, error: readError };
  }

  if (existingProfile) {
    return { profile: existingProfile, error: null };
  }

  const payload = buildProfilePayload(user, fallback);
  const { data: insertedProfile, error: insertError } = await supabase
    .from("profiles")
    .insert(payload)
    .select(PROFILE_COLUMNS)
    .single();

  if (insertError) {
    // Handle concurrent insert race across tabs by re-reading the profile.
    if (insertError.code === "23505") {
      const { data: racedProfile, error: raceReadError } = await fetchProfileById(
        user.id
      );
      if (!raceReadError && racedProfile) {
        return { profile: racedProfile, error: null };
      }
    }
    return { profile: null, error: insertError };
  }

  return { profile: insertedProfile, error: null };
}

