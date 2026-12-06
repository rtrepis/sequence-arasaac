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
import { FLOATING_INSET_VARIABLE } from "@components/FloatingLayer";
import { FLOATING_BOTTOM_INSET } from "@/style/appShape";
import useSpaceBelow from "./useSpaceBelow";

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
  // A la pantalla nova, l'espai fins al peu de la finestra
  const [spaceRef, spaceBelow] = useSpaceBelow();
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
      <Box
        ref={spaceRef}
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          // Fins on comença l'espai que el contingut deixa a baix per a la
          // barra de baix i el que hi sura (el mateix de `AppShell`): sense
          // passar-se'n, perquè la pàgina no es desplaci per res
          minHeight:
            spaceBelow > 0
              ? `calc(${spaceBelow}px - max(${FLOATING_BOTTOM_INSET}px, var(${FLOATING_INSET_VARIABLE}, 0px)))`
              : "50vh",
        }}
      >
        <SequenceHeader sequenceKey={value} compact />
        {/* La seqüència, al mig de l'espai que queda: d'amplada i d'alçada */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            minHeight: 0,
          }}
        >
          <TabPanelSequence index={value} centered />
        </Box>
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
