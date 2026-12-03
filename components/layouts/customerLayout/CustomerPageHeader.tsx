"use client";

import PortalPageHeader, {
  PortalPageHeaderProps,
} from "@/components/widgets/PortalPageHeader";

/** Customer portal wrapper around shared responsive PortalPageHeader. */
export default function CustomerPageHeader(props: PortalPageHeaderProps) {
  return <PortalPageHeader fallbackHref="/customer/dashboard" {...props} />;
}
