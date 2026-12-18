import { Metadata } from "next";
import RefundPolicyContent from "@/components/layouts/userPages/RefundPolicyContent";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy | 1Pooja",
  description:
    "Read 1Pooja cancellation and refund policy for offline/online pooja bookings, astrology consultations, and pooja samagri orders, including 5-7 working days bank credit timelines.",
  alternates: {
    canonical: "/refund-policy",
  },
  openGraph: {
    url: "/refund-policy",
  },
};

export default function RefundPolicyPage() {
  return <RefundPolicyContent />;
}
