"use client";

import { useMediaQuery } from "@mui/material";
import React from "react";
import MobileHomeLayout from "./mobile/MobileHomeLayout";

interface HomeContentProps {
  children: React.ReactNode;
}

const HomeContent = ({ children }: HomeContentProps) => {
  const isMobile = useMediaQuery("(max-width:600px)");

  if (isMobile) {
    return <MobileHomeLayout />;
  }

  return <>{children}</>;
};

export default HomeContent;
