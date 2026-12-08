"use client";

const WELCOME_SHOWN_KEYS = [
  "1pooja_welcome_modal_shown",
  "poojawala_welcome_modal_shown",
];

const AUTH_STORAGE_KEYS = [
  "accessToken",
  "user",
  "role",
  "activeRole",
  "csrfToken",
  "purohitcsrftoken",
  "astrologercsrftoken",
  "admincsrftoken",
  "customercsrftoken",
  "poojawala-purohit-csrf-token",
  "poojawala-astrologer-csrf-token",
  "poojawala-admin-csrf-token",
  "poojawala-customer-csrf-token",
];

export const hasUserCompletedWelcomeLocation = (): boolean => {
  if (typeof window === "undefined") return false;

  try {
    const hasShownFlag = WELCOME_SHOWN_KEYS.some(
      (key) => Boolean(localStorage.getItem(key) || sessionStorage.getItem(key)),
    );
    if (hasShownFlag) return true;

    const savedState =
      localStorage.getItem("user_selected_state") ||
      sessionStorage.getItem("user_selected_state");
    const savedCity =
      localStorage.getItem("user_selected_city") ||
      sessionStorage.getItem("user_selected_city");

    return Boolean(savedState && savedCity);
  } catch {
    return false;
  }
};

export const getSavedWelcomeLocation = (): {
  state: string;
  city: string;
  country: string;
} => {
  if (typeof window === "undefined") return { state: "", city: "", country: "" };

  try {
    const state =
      localStorage.getItem("user_selected_state") ||
      sessionStorage.getItem("user_selected_state") ||
      "";
    const city =
      localStorage.getItem("user_selected_city") ||
      sessionStorage.getItem("user_selected_city") ||
      "";
    const country =
      localStorage.getItem("user_selected_country") ||
      sessionStorage.getItem("user_selected_country") ||
      "";
    return { state, city, country };
  } catch {
    return { state: "", city: "", country: "" };
  }
};

export const saveWelcomeLocationSelection = (
  state: string,
  city: string,
  country?: string,
): void => {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem("1pooja_welcome_modal_shown", "true");
    sessionStorage.setItem("1pooja_welcome_modal_shown", "true");
    localStorage.setItem("user_selected_state", state);
    localStorage.setItem("user_selected_city", city);
    sessionStorage.setItem("user_selected_state", state);
    sessionStorage.setItem("user_selected_city", city);
    if (country) {
      localStorage.setItem("user_selected_country", country);
      sessionStorage.setItem("user_selected_country", country);
    }
    window.dispatchEvent(
      new CustomEvent("location-updated", { detail: { state, city, country } }),
    );
  } catch (e) {
    console.error("Failed to save welcome location selection:", e);
  }
};

export const openWelcomeLocationModal = (): void => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("open-welcome-location-modal"));
};

export const isAnyUserAuthenticated = (): boolean => {
  if (typeof window === "undefined") return false;

  try {
    return AUTH_STORAGE_KEYS.some(
      (key) => Boolean(sessionStorage.getItem(key) || localStorage.getItem(key)),
    );
  } catch {
    return false;
  }
};
