import {
  Box,
  CardMedia,
  Divider,
  Link as MuiLink,
  Stack,
  Typography,
} from "@mui/material";

import { FormattedMessage, useIntl } from "react-intl";
import { messages } from "./WelcomePage.lang";
import { Link } from "react-router-dom";
import React from "react";
import NewsCarousel from "../../components/NewsCarousel/NewsCarousel";
import WelcomeFooter from "../../components/WelcomeFooter/WelcomeFooter";
import HeaderControls from "../../components/HeaderControls/HeaderControls";
import StyledButton from "@/style/StyledButton";
import visuallyHidden from "@/style/visuallyHidden";
import usePageMeta from "@shared/hooks/usePageMeta";
import { helpPath } from "@/configs/siteConfig";
import seoMessages from "@shared/messages/seo.lang";

const WelcomePage = (): React.ReactElement => {
  const intl = useIntl();
  const isLandScape = window.screen.orientation.type === "landscape-primary";

  // El títol i la descripció de la portada, els mateixos que l'HTML estàtic
  usePageMeta({
    title: intl.formatMessage(seoMessages.homeTitle),
    description: intl.formatMessage(seoMessages.homeDescription),
    indexable: true,
    path: "/",
  });

  const linkArcadeGuide = isLandScape
    ? intl.formatMessage({ ...messages.arcadeLink })
    : "https://demo.arcade.software/UwL1a1HrJ0olTvKdVHlG?embed";

  return (
    <>
      <Box bgcolor={"primary.main"} height={"1em"} width={"100wv"}></Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          px: 2,
          py: 1,
        }}
      >
        <HeaderControls />
      </Box>
      <Box component="main" id="main-content">
        <Stack
          display={"flex"}
          flexDirection={"column"}
          alignItems={"center"}
          justifyContent={"center"}
          height={"70vh"}
          width={"100vw"}
          gap={2}
        >
          <Stack
            display={"flex"}
            alignItems={"center"}
            flexDirection={{ xs: "column", sm: "row" }}
            gap={2}
          >
            <img src="/img/logo.svg" alt="logo" height={50} width={70} />
            <Typography component={"h1"} variant={"h3"} fontWeight={800}>
              SequenciAAC
            </Typography>
          </Stack>
          <Typography component="h2" fontWeight={800} textAlign={"center"}>
            <FormattedMessage {...messages.liveMotive} />
          </Typography>
          <Link to={"create-sequence"}>
            {/* El botó de la casa: és l'única acció verda de la pàgina, i al
                costat d'un «Registra't» arrodonit no pot ser un rectangle en
                majúscules. Sense `aria-label`: el text amagat diu on porta */}
            <StyledButton variant="contained" sx={{ marginTop: 3 }}>
              <FormattedMessage {...messages.start} />
              <Box component="span" sx={visuallyHidden}>
                {" "}
                <FormattedMessage {...messages.startHint} />
              </Box>
            </StyledButton>
          </Link>
        </Stack>

        <NewsCarousel />

        <Box
          sx={{
            width: "80%",
            mx: "auto",
            py: 4,
            display: "flex",
            flexDirection: "column",
            height: "80vh",
            gap: 4,
          }}
        >
          <Divider textAlign="left">
            <Typography
              variant="h4"
              component="h3"
              fontWeight={700}
              sx={{ px: 2 }}
            >
              <FormattedMessage {...messages.learning} />
            </Typography>
          </Divider>
          {/* L'ajuda escrita, per a qui no pot o no vol seguir la guia
              interactiva. És una pàgina estàtica: enllaç normal */}
          <MuiLink href={helpPath(intl.locale)} color="text.primary">
            <FormattedMessage {...messages.helpLink} />
          </MuiLink>
          <CardMedia
            title="SequenciAAC"
            src={linkArcadeGuide}
            component={"iframe"}
            loading="lazy"
            sx={{
              flexGrow: 1,
              width: "100%",
              colorScheme: "light",
              borderRadius: 4,
            }}
          ></CardMedia>
        </Box>
      </Box>

      <WelcomeFooter />
    </>
  );
};

export default WelcomePage;
