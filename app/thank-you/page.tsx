import type { Metadata } from "next";
import { Suspense } from "react";
import { Box, CircularProgress } from "@mui/material";
import ThankYouContent from "@/components/layouts/userPages/ThankYouContent";
import { COLORS } from "@/utils/enums";

export const metadata: Metadata = {
  title: "Thank You | 1Pooja",
  description:
    "Your submission has been received by 1Pooja. Our team will get back to you shortly.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ThankYouPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "#FAF8F5",
          }}
        >
          <CircularProgress sx={{ color: COLORS.PRIMARY }} />
        </Box>
      }
    >
      <ThankYouContent />
    </Suspense>
  );
}
