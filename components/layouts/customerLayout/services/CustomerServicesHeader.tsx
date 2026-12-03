"use client";
import CustomerPageHeader from "../CustomerPageHeader";

interface Props {
  isOffline?: boolean;
  isOnline?: boolean;
}

export default function CustomerServicesHeader({ isOffline, isOnline }: Props) {
  const title = isOffline
    ? "Offline Pooja Services"
    : isOnline
    ? "Online Pooja Services"
    : "Explore Pooja Services";

  const subtitle = isOffline
    ? "Browse and book verified Vedic purohits for authentic in-person poojas at your home, office, or venue."
    : isOnline
    ? "Experience authentic sacred rituals performed live via interactive digital video by experienced Purohits."
    : "Browse and book verified Vedic purohits for your sacred ceremonies.";

  return (
    <CustomerPageHeader
      title={title}
      subtitle={subtitle}
      backHref="/customer/dashboard"
      titleSx={{
        color: "#2C1810",
        fontSize: { xs: "22px", sm: "28px", md: "32px" },
      }}
      subtitleSx={{
        color: "#7C6A60",
        fontSize: { xs: "13.5px", sm: "15px" },
        maxWidth: "750px",
      }}
      sx={{ mb: { xs: 2.5, md: 3.5 } }}
    />
  );
}
