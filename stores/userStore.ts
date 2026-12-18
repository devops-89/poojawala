import { getMeAPI } from "@/api/authControllers";
import { create } from "zustand";

const SESSION_USER_KEYS = [
  "id",
  "_id",
  "userId",
  "role",
  "status",
  "isAdminCreated",
  "is_admin_created",
  "isVerified",
  "onboardingStep",
  "firstName",
  "lastName",
  "name",
  "username",
  "email",
  "profileImage",
  "avatar",
  "phone",
  "phoneNumber",
  "countryCode",
  "purohitFirstName",
  "purohitLastName",
] as const;

/**
 * Trim full backend user payload down to minimal session/UI identity fields before persisting to Web Storage.
 */
export function sanitizeSessionUser<T extends Record<string, any>>(
  rawUser: T,
): Partial<T> {
  if (!rawUser || typeof rawUser !== "object") return rawUser;
  const minimal: Record<string, any> = {};
  for (const key of SESSION_USER_KEYS) {
    if (rawUser[key] !== undefined && rawUser[key] !== null) {
      minimal[key] = rawUser[key];
    }
  }
  return minimal as Partial<T>;
}

interface UserState {
  profile: any | null;
  hasFetchedFromServer: boolean;
  loading: boolean;
  error: string | null;
  fetchProfile: (force?: boolean) => Promise<any>;
  clearProfile: () => void;
  setProfile: (data: any, fromServer?: boolean) => void;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  hasFetchedFromServer: false,
  loading: false,
  error: null,
  fetchProfile: async (force = false) => {
    // 1. Consistency check with client sessionStorage
    if (typeof window !== "undefined") {
      const sessionUserStr = sessionStorage.getItem("user");
      if (!sessionUserStr) {
        // If session was cleared (logged out), immediately reset in-memory profile
        if (get().profile || get().hasFetchedFromServer) {
          set({ profile: null, hasFetchedFromServer: false });
        }
      } else {
        try {
          const sessionUser = JSON.parse(sessionUserStr);
          const currentProfile = get().profile;
          // If in-memory profile has different user identity than current session, sync & force refresh
          if (
            currentProfile &&
            sessionUser &&
            ((sessionUser.id &&
              currentProfile.id &&
              sessionUser.id !== currentProfile.id) ||
              (sessionUser.email &&
                currentProfile.email &&
                sessionUser.email !== currentProfile.email))
          ) {
            set({ profile: sessionUser, hasFetchedFromServer: false });
            force = true;
          } else if (!currentProfile && sessionUser) {
            set({ profile: sessionUser });
          }
        } catch (e) {}
      }
    }

    if (!force && get().profile && get().hasFetchedFromServer)
      return get().profile;
    if (get().loading) {
      while (get().loading) {
        await new Promise((res) => setTimeout(res, 50));
      }
      return get().profile;
    }

    set({ loading: true, error: null });
    try {
      const res = await getMeAPI();
      const fetchedUser =
        res?.user || res?.data?.user || res?.data?.data || res?.data || res;

      const sessionUserStr =
        typeof window !== "undefined" ? sessionStorage.getItem("user") : null;
      let localUser: any = null;
      if (sessionUserStr) {
        try {
          localUser = JSON.parse(sessionUserStr);
        } catch (e) {}
      }

      const isValidFetchedUser =
        fetchedUser &&
        typeof fetchedUser === "object" &&
        (fetchedUser.id ||
          fetchedUser.email ||
          fetchedUser.firstName ||
          fetchedUser.name);

      let finalProfile: any = null;
      if (isValidFetchedUser) {
        // Only merge with localUser if both belong to the exact same user
        const isSameUser =
          !localUser ||
          (localUser.id && fetchedUser.id && localUser.id === fetchedUser.id) ||
          (localUser.email &&
            fetchedUser.email &&
            localUser.email === fetchedUser.email);

        finalProfile = isSameUser
          ? { ...(localUser || {}), ...fetchedUser }
          : fetchedUser;

        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem(
              "user",
              JSON.stringify(sanitizeSessionUser(finalProfile)),
            );
            if (finalProfile.role) {
              sessionStorage.setItem("role", finalProfile.role);
              sessionStorage.setItem("activeRole", finalProfile.role);
            }
          } catch (e) {}
        }
      } else if (localUser) {
        finalProfile = localUser;
      }

      set({
        profile: finalProfile,
        hasFetchedFromServer: Boolean(isValidFetchedUser),
        loading: false,
      });
      return finalProfile;
    } catch (error: any) {
      if (error?.response?.status === 401) {
        if (typeof window !== "undefined") {
          try {
            sessionStorage.removeItem("user");
            sessionStorage.removeItem("role");
            sessionStorage.removeItem("activeRole");
            localStorage.removeItem("user");
            localStorage.removeItem("role");
            localStorage.removeItem("activeRole");
          } catch (e) {}
        }
        set({
          profile: null,
          hasFetchedFromServer: false,
          loading: false,
          error: "Unauthorized",
        });
        return null;
      }
      try {
        const userStr =
          typeof window !== "undefined" ? sessionStorage.getItem("user") : null;
        if (userStr) {
          const localUser = JSON.parse(userStr);
          set({ profile: localUser, loading: false });
          return localUser;
        }
      } catch (e) {}
      set({
        error: error.message || "Failed to fetch profile",
        loading: false,
      });
      return null;
    }
  },
  clearProfile: () =>
    set({
      profile: null,
      hasFetchedFromServer: false,
      error: null,
      loading: false,
    }),
  setProfile: (data: any, fromServer = false) => {
    if (typeof window !== "undefined" && data) {
      try {
        const serializedUser = JSON.stringify(sanitizeSessionUser(data));
        sessionStorage.setItem("user", serializedUser);
        localStorage.setItem("user", serializedUser);
        if (data.role) {
          sessionStorage.setItem("role", data.role);
          sessionStorage.setItem("activeRole", data.role);
        }
      } catch (e) {}
    }
    set((state) => ({
      profile: data,
      hasFetchedFromServer: fromServer ? true : state.hasFetchedFromServer,
      loading: false,
    }));
  },
}));
