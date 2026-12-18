import { Metadata } from "next";
import PricingContent from "@/components/layouts/userPages/PricingContent";

export const metadata: Metadata = {
  title: "Pricing Policy & Service Packages | 1Pooja",
  description:
    "View 1Pooja transparent INR pricing structure for offline/online poojas, verified astrology consultations, and sacred pooja samagri products.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    url: "/pricing",
  },
};

export default function PricingPage() {
  return <PricingContent />;
}
