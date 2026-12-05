import {
  Tab,
  Tabs,
  Tooltip,
  Box,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import React, { SyntheticEvent } from "react";
import TabPanelSequence from "../TabPanelSecuence/TabPanelSecuence";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { changeActiveSAACActionCreator } from "@features/sequence/store/documentSlice";
import useAddSequence from "@features/sequence/hooks/useAddSequence";
import { BsFileEarmarkPlus } from "react-icons/bs";
import StyledIconButton from "@/style/StyledIconButton";
import { useIntl } from "react-intl";
import messages from "./TabsSequences.lang";
import SequenceHeader from "@features/sequence/components/SequenceHeader/SequenceHeader";

interface TabsSequencesProps {
  /**
   * La pantalla d'edició nova (pas 8 del pla dels estils): una seqüència per
   * pantalla, amb la capçalera, i sense pestanyes: les seqüències es trien al
   * menú lateral. Al mòbil sempre; a l'escriptori, si l'usuari la tria (pas 10,
   * `useEditLayout`)
   */
  newLayout?: boolean;
}

const TabsSequences = ({
  newLayout = false,
}: TabsSequencesProps): React.ReactElement => {
  const dispatch = useAppDispatch();
  const intl = useIntl();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const value = useAppSelector((state) => state.document.activeSAAC);
  // Nombre de tabs derivat de les claus de content (estat persistat en Redux)
  const amount = useAppSelector(
    (state) => Object.keys(state.document.content).length,
  );

  const handleChange = (event: SyntheticEvent, newValue: number) => {
    dispatch(changeActiveSAACActionCreator(newValue));
  };

  // Amb el límit de seqüències del document (`useAddSequence`)
  const handleAddSequence = useAddSequence();

  /**
   * El número de la seqüència activa el diu la tinta del tema, no el verd: com a
   * color de text, el verd de la casa es queda a 2,1:1 sobre el full. El verd es
   * queda a la barra de l'indicador, que és decoració i no l'única senyal.
   */
  const sequenceTabsSx = {
    "& .MuiTab-root": { color: "text.secondary" },
    "& .MuiTab-root.Mui-selected": { color: "text.primary" },
  };

  const tabs = [...Array(amount)].map((_, index) => (
    <Tab
      key={`tab-${index}`}
      label={`${index + 1}`}
      id={`vertical-tab-${index}`}
      aria-controls={`vertical-tabpanel-${index}`}
      sx={isMobile ? { minHeight: 36, minWidth: 40 } : undefined}
    />
  ));

  const addButton = (
    <Tooltip title={intl.formatMessage(messages.addSequence)}>
      <span>
        <StyledIconButton
          color="inherit"
          onClick={handleAddSequence}
          size="small"
          aria-label={intl.formatMessage(messages.addSequence)}
        >
          <BsFileEarmarkPlus size={isMobile ? 20 : 24} />
        </StyledIconButton>
      </span>
    </Tooltip>
  );

  // La pantalla nova (pas 8 del pla dels estils): una seqüència per pantalla.
  // Sense pestanyes, ni fletxes, ni lliscament: les seqüències es trien i
  // s'afegeixen al menú lateral (`AppNavigationDrawer`), com les converses
  if (newLayout)
    return (
      <Box sx={{ width: "100%", minHeight: "50vh" }}>
        <SequenceHeader sequenceKey={value} compact />
        {/* La seqüència, al mig de l'espai */}
        <TabPanelSequence index={value} centered />
      </Box>
    );

  // L'edició d'abans: tabs verticals a l'esquerra + panel a la dreta
  return (
    <div style={{ display: "flex", flexDirection: "row" }}>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <Tabs
          orientation="vertical"
          variant="scrollable"
          value={value}
          onChange={handleChange}
          aria-label={intl.formatMessage(messages.sequenceNumber)}
          sx={{
            borderRight: 1,
            borderColor: "divider",
            width: 100,
            ...sequenceTabsSx,
          }}
        >
          {tabs}
        </Tabs>
        {addButton}
      </div>
      {/* També a l'escriptori, amb les pestanyes de sempre (D23) */}
      <div style={{ flexGrow: 1, minWidth: 0 }}>
        <SequenceHeader sequenceKey={value} />
        <TabPanelSequence index={value} />
      </div>
    </div>
  );
};

export default TabsSequences;
