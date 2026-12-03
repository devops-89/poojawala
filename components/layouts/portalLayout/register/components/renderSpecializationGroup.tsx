import React from "react";
import { AutocompleteRenderGroupParams, Box } from "@mui/material";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";

/**
 * Shared MUI Autocomplete `renderGroup` helper for category-grouped Specializations.
 */
export function renderSpecializationGroup(params: AutocompleteRenderGroupParams) {
  return (
    <li key={params.key}>
      <Box
        sx={{
          position: "sticky",
          top: -8,
          zIndex: 1,
          bgcolor: "#FFF7ED",
          color: COLORS.PRIMARY,
          fontFamily: FONTS.OUTFIT,
          fontWeight: 700,
          fontSize: "11px",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          px: 1.5,
          py: 0.75,
          borderTop: "1px solid #F3E8DB",
          borderBottom: "1px solid #F3E8DB",
        }}
      >
        {params.group}
      </Box>
      <Box component="ul" sx={{ p: 0, m: 0, listStyle: "none" }}>
        {params.children}
      </Box>
    </li>
  );
}
