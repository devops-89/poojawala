import { Metadata } from "next";
import ShippingPolicyContent from "@/components/layouts/userPages/ShippingPolicyContent";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy | 1Pooja",
  description:
    "View 1Pooja shipping and delivery timelines across India (minimum 2-3 business days, maximum 7-10 business days) for pooja samagri and fulfillment details for online/offline rituals.",
  alternates: {
    canonical: "/shipping-policy",
  },
  openGraph: {
    url: "/shipping-policy",
  },
};

export default function ShippingPolicyPage() {
  return <ShippingPolicyContent />;
}
