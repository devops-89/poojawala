import { Metadata } from "next";
import PublicProductsContent from "@/components/layouts/userPages/PublicProductsContent";

export const metadata: Metadata = {
  title: "Pooja Products & Samagri | 1Pooja",
  description:
    "Browse authentic pooja samagri, pure ghee diyas, dhoop, and complete ritual kits with transparent INR pricing and pan-India delivery on 1Pooja.",
  alternates: {
    canonical: "/products",
  },
  openGraph: {
    url: "/products",
  },
};

export default function ProductsPage() {
  return <PublicProductsContent />;
}
