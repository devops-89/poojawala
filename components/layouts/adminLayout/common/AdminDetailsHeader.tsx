"use client";
import React from "react";
import PortalPageHeader from "@/components/widgets/PortalPageHeader";
import { BreadcrumbItem, AdminDetailsHeaderProps } from "@/utils/types";
export type { BreadcrumbItem, AdminDetailsHeaderProps };

export default function AdminDetailsHeader({
  title,
  breadcrumbs,
  backHref,
  backLabel,
  onBack,
  showBackButton = true,
  actionButton,
  children,
}: AdminDetailsHeaderProps) {
  const parentBreadcrumb = breadcrumbs?.find((b) => Boolean(b.href));
  const resolvedBackHref = backHref || parentBreadcrumb?.href;
  const resolvedBackLabel =
    backLabel ||
    (parentBreadcrumb?.label ? `Back to ${parentBreadcrumb.label}` : "Back");
  const shouldRenderBack =
    showBackButton && Boolean(resolvedBackHref || onBack);

  return (
    <PortalPageHeader
      breadcrumbs={breadcrumbs}
      title={title}
      backHref={resolvedBackHref}
      backLabel={resolvedBackLabel}
      fallbackHref="/admin/dashboard"
      onBack={onBack}
      showBackButton={shouldRenderBack}
      actionButton={actionButton}
      titleSx={{
        color: "#0f172a",
        letterSpacing: "-0.02em",
        fontSize: { xs: "1.25rem", sm: "1.5rem", md: "1.75rem" },
        lineHeight: 1.25,
      }}
    >
      {children}
    </PortalPageHeader>
  );
}
