"use client";

import React from "react";
import NextLink from "next/link";
import {
  Box,
  Container,
  Divider,
  Link as MuiLink,
  Paper,
  Typography,
} from "@mui/material";
import { COLORS } from "@/utils/enums";
import { FONTS } from "@/utils/fonts";
import { COMPANY_INFO } from "@/utils/companyInfo";

interface PolicyPageShellProps {
  title: string;
  lastUpdated?: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}

export const policyHeadingSx = {
  fontFamily: FONTS.OUTFIT,
  fontWeight: 700,
  color: "#1E293B",
  fontSize: { xs: "17px", sm: "19px" },
  mb: 1.2,
};

export const policyBodySx = {
  fontFamily: FONTS.OUTFIT,
  color: "#475569",
  fontSize: { xs: "13.5px", sm: "14.5px" },
  lineHeight: 1.7,
};

export const policyListSx = {
  pl: { xs: 2.5, sm: 3 },
  m: 0,
  color: "#475569",
  fontFamily: FONTS.OUTFIT,
  fontSize: { xs: "13.5px", sm: "14.5px" },
  lineHeight: 1.7,
  "& li": {
    mb: 0.8,
    "&:last-child": { mb: 0 },
  },
};

export function PolicySection({
  title,
  children,
  showDivider = true,
}: {
  title: string;
  children: React.ReactNode;
  showDivider?: boolean;
}) {
  return (
    <>
      <Box>
        <Typography variant="h2" component="h2" sx={policyHeadingSx}>
          {title}
        </Typography>
        {children}
      </Box>
      {showDivider && <Divider sx={{ borderColor: "#F1E5D8" }} />}
    </>
  );
}

export function PolicyContactBox({
  teamName,
  introText,
}: {
  teamName: string;
  introText: string;
}) {
  return (
    <Box>
      <Typography sx={policyBodySx}>{introText}</Typography>
      <Box
        sx={{
          mt: 2,
          p: { xs: 2.2, sm: 3 },
          bgcolor: "#FFF7F0",
          borderRadius: "14px",
          border: "1px solid #FFE4D6",
        }}
      >
        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            fontWeight: 700,
            color: "#1A0B05",
            fontSize: { xs: "14.5px", sm: "15.5px" },
          }}
        >
          {teamName}
        </Typography>

        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            color: "#475569",
            fontSize: { xs: "13.5px", sm: "14px" },
            mt: 0.8,
            lineHeight: 1.6,
          }}
        >
          Email:{" "}
          <MuiLink
            href={`mailto:${COMPANY_INFO.email}`}
            underline="hover"
            sx={{
              color: COLORS.PRIMARY,
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
            }}
          >
            {COMPANY_INFO.email}
          </MuiLink>
        </Typography>

        {COMPANY_INFO.phone ? (
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#475569",
              fontSize: { xs: "13.5px", sm: "14px" },
              mt: 0.5,
              lineHeight: 1.6,
            }}
          >
            Phone:{" "}
            <MuiLink
              href={`tel:${COMPANY_INFO.phone.replace(/\s+/g, "")}`}
              underline="hover"
              sx={{
                color: COLORS.PRIMARY,
                fontWeight: 600,
                fontFamily: FONTS.OUTFIT,
              }}
            >
              {COMPANY_INFO.phone}
            </MuiLink>
          </Typography>
        ) : null}

        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            color: "#475569",
            fontSize: { xs: "13.5px", sm: "14px" },
            mt: 0.5,
            lineHeight: 1.6,
          }}
        >
          Operating Address: <strong>{COMPANY_INFO.operatingAddress}</strong>
        </Typography>

        <Typography
          sx={{
            fontFamily: FONTS.OUTFIT,
            color: "#475569",
            fontSize: { xs: "13.5px", sm: "14px" },
            mt: 0.5,
            lineHeight: 1.6,
          }}
        >
          Support Portal:{" "}
          <MuiLink
            component={NextLink}
            href="/contact"
            underline="hover"
            sx={{
              color: COLORS.PRIMARY,
              fontWeight: 600,
              fontFamily: FONTS.OUTFIT,
            }}
          >
            1Pooja Contact & Help Center
          </MuiLink>
        </Typography>
      </Box>
    </Box>
  );
}

export default function PolicyPageShell({
  title,
  lastUpdated = COMPANY_INFO.lastUpdated,
  intro,
  children,
}: PolicyPageShellProps) {
  return (
    <Box
      sx={{
        bgcolor: "#FFFDF9",
        minHeight: "100vh",
        py: { xs: 3, sm: 5, md: 7 },
      }}
    >
      <Container maxWidth="md" sx={{ px: { xs: 2, sm: 3 } }}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: { xs: "16px", sm: "24px" },
            border: "1.5px solid #F1E5D8",
            bgcolor: "#FFFFFF",
            boxShadow: "0 4px 24px rgba(0, 0, 0, 0.04)",
            p: { xs: 2.5, sm: 4, md: 5 },
          }}
        >
          <Box sx={{ mb: { xs: 2.5, sm: 3 } }}>
            <Typography
              variant="h1"
              component="h1"
              sx={{
                fontFamily: FONTS.OUTFIT,
                fontWeight: 800,
                color: "#1A0B05",
                fontSize: { xs: "24px", sm: "32px", md: "38px" },
                lineHeight: 1.25,
                mb: 1,
              }}
            >
              {title}
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#64748B",
                fontSize: { xs: "12.5px", sm: "13.5px" },
                fontWeight: 500,
                mb: 1.5,
              }}
            >
              Last Updated: {lastUpdated}
            </Typography>
            <Typography
              sx={{
                fontFamily: FONTS.OUTFIT,
                color: "#334155",
                fontSize: { xs: "14px", sm: "15.5px" },
                lineHeight: 1.7,
              }}
            >
              {intro}
            </Typography>
          </Box>

          <Divider sx={{ my: { xs: 2.5, sm: 3.5 }, borderColor: "#F1E5D8" }} />

          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: { xs: 3, sm: 3.5 },
            }}
          >
            {children}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
