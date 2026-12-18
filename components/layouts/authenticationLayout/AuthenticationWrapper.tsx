import React from "react";
import signUpbackgroundImage from "@/images/signup-bg1.png";
import {
  Box,
  Card,
  Container,
  Grid,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Typography,
} from "@mui/material";
import { COLORS } from "@/utils/enums";
import logo from "@/images/logo.webp";
import Image from "next/image";
import { AUTHENTICATION_WRAPPER_PROPS } from "@/utils/types";
import FONTS from "@/utils/fonts";

const AuthenticationWrapper = ({
  bg,
  heading,
  description,
  list,
  children,
}: AUTHENTICATION_WRAPPER_PROPS) => {
  const bgUrl = bg || signUpbackgroundImage.src;

  return (
    <Box
      sx={{
        backgroundImage: `url(${bgUrl})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: { xs: 2.5, sm: 4 },
        px: { xs: 0.5, sm: 2 },
      }}
    >
      <Container maxWidth="lg">
        <Grid container>
          <Grid size={{ xs: 12, lg: 10 }} sx={{ margin: "auto" }}>
            <Card
              elevation={0}
              sx={{
                backgroundColor: { xs: "#FFFFFF", md: COLORS.BG_CREAM },
                p: { xs: 2.25, sm: 3.5, md: 4 },
                borderRadius: { xs: "20px", md: "22px" },
                border: "1px solid #EFE0D1",
                boxShadow: "0 16px 48px rgba(26, 11, 5, 0.12)",
              }}
            >
              {/* Compact Mobile Header */}
              <Box
                sx={{
                  display: { xs: "flex", md: "none" },
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  pb: 2,
                  mb: 2.25,
                  borderBottom: "1px solid #F3E8DB",
                }}
              >
                <Image
                  src={logo}
                  alt="1Pooja"
                  width={88}
                  style={{ height: "auto" }}
                />
                <Typography
                  sx={{
                    fontSize: "19px",
                    color: COLORS.BLACK,
                    fontWeight: 700,
                    fontFamily: FONTS.OUTFIT_ONLY,
                    lineHeight: 1.25,
                    mt: 1,
                    mb: 0.5,
                  }}
                >
                  {heading}
                </Typography>
                <Typography
                  sx={{
                    fontSize: "12.5px",
                    fontFamily: FONTS.OUTFIT_ONLY,
                    color: "#6B5A4E",
                    lineHeight: 1.45,
                    maxWidth: 320,
                  }}
                >
                  {description}
                </Typography>
              </Box>

              <Grid container spacing={{ xs: 0, md: 4 }} sx={{ alignItems: "center" }}>
                {/* Desktop Branding Column */}
                <Grid
                  size={{ xs: 12, md: 5 }}
                  sx={{ display: { xs: "none", md: "block" } }}
                >
                  <Image
                    src={logo}
                    alt="1Pooja"
                    width={100}
                    style={{ height: "auto" }}
                  />
                  <Typography
                    sx={{
                      fontSize: 34,
                      color: COLORS.BLACK,
                      fontWeight: 700,
                      fontFamily: FONTS.PRIMARY,
                      width: "90%",
                      lineHeight: 1.18,
                      my: 2,
                    }}
                  >
                    {heading}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 15.5,
                      color: "#4A3E36",
                      lineHeight: 1.6,
                      mb: 2,
                    }}
                  >
                    {description}
                  </Typography>
                  <List disablePadding>
                    {list?.map((val, i) => (
                      <ListItem key={i} disableGutters sx={{ py: 0.75 }}>
                        <ListItemAvatar
                          sx={{
                            fontFamily: FONTS.PRIMARY,
                            width: 32,
                            height: 32,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            minWidth: 36,
                          }}
                        >
                          <val.icon sx={{ color: COLORS.PRIMARY }} />
                        </ListItemAvatar>
                        <ListItemText
                          primary={val.label}
                          slotProps={{
                            primary: {
                              sx: {
                                fontSize: 15,
                                fontFamily: FONTS.PRIMARY,
                                fontWeight: 600,
                              },
                            },
                          }}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Grid>

                {/* Form Content */}
                <Grid size={{ xs: 12, md: 7 }}>{children}</Grid>
              </Grid>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default AuthenticationWrapper;
