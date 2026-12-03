"use client";

import PortalPageHeader, {
  PortalPageHeaderProps,
} from "@/components/widgets/PortalPageHeader";

/** Partner portal wrapper around shared responsive PortalPageHeader. */
export default function PartnerPageHeader(props: PortalPageHeaderProps) {
  return <PortalPageHeader fallbackHref="/partner/dashboard" {...props} />;
}
