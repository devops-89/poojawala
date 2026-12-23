"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useUserStore } from "@/stores/userStore";
import {
  hasUserCompletedWelcomeLocation,
  isAnyUserAuthenticated,
} from "@/utils/welcomeLocationStorage";

const WelcomeLocationModal = dynamic(
  () => import("@/components/widgets/WelcomeLocationModal"),
  { ssr: false },
);

export default function WelcomeLocationModalTrigger() {
  const [shouldLoad, setShouldLoad] = useState(false);
  const { profile } = useUserStore();

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (profile || isAnyUserAuthenticated()) {
      setShouldLoad(false);
      return;
    }

    if (hasUserCompletedWelcomeLocation()) {
      setShouldLoad(false);
      return;
    }

    const timer = setTimeout(() => {
      if (
        !isAnyUserAuthenticated() &&
        !useUserStore.getState().profile &&
        !hasUserCompletedWelcomeLocation()
      ) {
        setShouldLoad(true);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [profile]);

  if (!shouldLoad || profile) return null;
  return <WelcomeLocationModal />;
}
