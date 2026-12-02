"use client";
import { FONTS } from "@/utils/fonts";
import { COLORS } from "@/utils/enums";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Grid,
  Typography,
} from "@mui/material";
import { useState } from "react";

interface Props {
  serviceName: string;
  faqItems?: Array<{ id: string; question: string; answer: string }>;
}

export default function ServiceDetailsFaqSection({ serviceName, faqItems: customFaqItems }: Props) {
  const [expanded, setExpanded] = useState<string | false>(false);

  const handleChange =
    (panel: string) => (event: React.SyntheticEvent, isExpanded: boolean) => {
      setExpanded(isExpanded ? panel : false);
    };

  const defaultFaqItems = [
    {
      id: "panel1",
      question: "What do I need to arrange before the Purohit arrives?",
      answer:
        "Our Purohit arrives fully prepared with essential pooja samagri. You only need to arrange basic household items like fresh flowers, fruits, clean water, and a comfortable seating arrangement for the rituals.",
    },
    {
      id: "panel2",
      question: "How many family members can participate?",
      answer:
        "All family members can participate in the pooja ceremony. The Purohit will guide everyone through the Sankalp, sacred mantras, Aarti, and Prasad distribution step by step.",
    },
    {
      id: "panel3",
      question: "What is the price range and what does it depend on?",
      answer:
        "The final price depends on the Purohit who accepts your booking request. Once a Purohit accepts, the final amount is confirmed based on ritual scope, duration, and custom requirements.",
    },
    {
      id: "panel4",
      question: "Can the pooja be conducted in English?",
      answer:
        "Yes! Our experienced Purohits are multilingual and can conduct and explain all Vedic rituals in Hindi, Sanskrit, or English as per your family's preference.",
    },
  ];
  const faqList = customFaqItems || defaultFaqItems;

  return (
    <Box sx={{ py: { xs: 2, md: 3 }, mb: { xs: 3, md: 4 } }}>
      <Grid container spacing={{ xs: 3, md: 5 }} sx={{ alignItems: "flex-start" }}>
        {/* Left Column: Questions Header */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontSize: "12px",
              fontWeight: 700,
              letterSpacing: "1.2px",
              color: COLORS.PRIMARY,
              textTransform: "uppercase",
              mb: 1.5,
            }}
          >
            QUESTIONS
          </Typography>

          <Typography
            variant="h3"
            sx={{
              fontFamily: FONTS.OUTFIT,
              fontWeight: 800,
              color: "#2C1810",
              fontSize: { xs: "24px", sm: "30px", md: "36px" },
              lineHeight: 1.2,
              mb: { xs: 1.5, sm: 2.25 },
            }}
          >
            Before you book
          </Typography>

          <Typography
            sx={{
              fontFamily: FONTS.OUTFIT,
              color: "#5C4A40",
              fontSize: { xs: "14px", sm: "15px" },
              lineHeight: 1.65,
              maxWidth: 420,
            }}
          >
            Common questions about the {serviceName || "service"} service, answered clearly.
          </Typography>
        </Grid>

        {/* Right Column: Accordion list */}
        <Grid size={{ xs: 12, md: 7 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {faqList.map((item) => (
              <Accordion
                key={item.id}
                expanded={expanded === item.id}
                onChange={handleChange(item.id)}
                elevation={0}
                disableGutters
                sx={{
                  bgcolor: "#FFFBF7",
                  border: "1px solid #EADCCF",
                  borderRadius: "14px !important",
                  overflow: "hidden",
                  "&:before": { display: "none" },
                  transition: "all 0.2s ease",
                  boxShadow: expanded === item.id ? "0 4px 16px rgba(44, 24, 16, 0.06)" : "none",
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: COLORS.PRIMARY, fontSize: 22 }} />}
                  sx={{
                    px: { xs: 2, sm: 3 },
                    py: { xs: 0.5, sm: 1 },
                    "& .MuiAccordionSummary-content": {
                      my: { xs: 1.1, sm: 1.5 },
                    },
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      fontWeight: 700,
                      color: "#2C1810",
                      fontSize: { xs: "14.5px", sm: "16px" },
                    }}
                  >
                    {item.question}
                  </Typography>
                </AccordionSummary>

                <AccordionDetails sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2.25, sm: 3 }, pt: 0 }}>
                  <Typography
                    sx={{
                      fontFamily: FONTS.OUTFIT,
                      color: "#5C4A40",
                      fontSize: "14px",
                      lineHeight: 1.65,
                    }}
                  >
                    {item.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
