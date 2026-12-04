import { Box } from "@mui/material";
import React from "react";
import TabPanelSequence from "../TabPanelSecuence/TabPanelSecuence";
import { useAppSelector } from "@/app/hooks";
import SequenceHeader from "@features/sequence/components/SequenceHeader/SequenceHeader";

interface TabsSequencesProps {
  /**
   * La pantalla d'edició nova (pas 8 del pla dels estils), amb la capçalera
   * compacta. Al mòbil sempre; a l'escriptori, si l'usuari la tria (pas 10,
   * `useEditLayout`)
   */
  newLayout?: boolean;
}

/**
 * La seqüència oberta a l'edició: la capçalera i la graella.
 *
 * Ja no hi ha pestanyes, ni fletxes, ni lliscament per passar de seqüència: les
 * seqüències del document es trien i s'afegeixen al menú lateral
 * (`AppNavigationDrawer`), com les converses d'un xat.
 */
const TabsSequences = ({
  newLayout = false,
}: TabsSequencesProps): React.ReactElement => {
  const value = useAppSelector((state) => state.document.activeSAAC);

  return (
    <Box sx={{ width: "100%", minHeight: newLayout ? "50vh" : undefined }}>
      <SequenceHeader sequenceKey={value} compact={newLayout} />
      <TabPanelSequence index={value} />
    </Box>
  );
};

export default TabsSequences;
