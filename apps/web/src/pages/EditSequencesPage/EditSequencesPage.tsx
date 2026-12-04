import { Divider, Stack } from "@mui/material";
import PictogramAmount from "../../components/PictogramAmount/PictogramAmount";
import MagicSearch from "@features/pictogram/components/MagicSearch";
import React, { useState } from "react";
import TabsSequences from "../../components/TabsSequences/TabsSequences";
import { FeedbackProgress } from "@/context/FeedbackContext";
import useArasaacKeywords from "../../features/pictogram/hooks/useArasaacKeywords";
import EditBottomBar from "@features/sequence/components/EditBottomBar/EditBottomBar";
import EditLayoutSwitch from "@features/sequence/components/EditLayoutSwitch/EditLayoutSwitch";
import useEditLayout from "@features/sequence/hooks/useEditLayout";

const EditSequencesPage = (): React.ReactElement => {
  const [info, setInfo] = useState(false);
  const { isNew, canChoose, choose } = useEditLayout();

  // Manté les paraules clau de l'ARASAAC sincronitzades amb l'idioma de cerca
  useArasaacKeywords();

  const toggleValue = () => {
    setInfo((previous) => !previous);
  };
  // La pantalla nova (pas 8 del pla dels estils): la capçalera de la
  // seqüència, la graella i la barra de baix. Al mòbil sempre; a l'escriptori,
  // si l'usuari la tria, amb el botó per tornar a la d'abans (pas 10) a la
  // barra de baix, al costat de la cerca
  if (isNew)
    return (
      <>
        <FeedbackProgress />
        <TabsSequences newLayout />
        <EditBottomBar
          endAction={
            canChoose ? (
              <EditLayoutSwitch current="new" onChoose={choose} />
            ) : undefined
          }
        />
      </>
    );

  return (
    <>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        justifyContent={"space-around"}
        marginBlockEnd={1}
      >
        <PictogramAmount info={{ value: info, toggleValue: toggleValue }} />
        <MagicSearch showHelperText={info} />
        {/* A l'escriptori, la pantalla nova es prova d'aquí (pas 10) */}
        {canChoose && (
          <Stack justifyContent="flex-start" flexShrink={0}>
            <EditLayoutSwitch current="classic" onChoose={choose} />
          </Stack>
        )}
      </Stack>
      <Divider />
      <FeedbackProgress />
      {/* Sense pestanyes: les seqüències es trien al menú lateral */}
      <TabsSequences />
    </>
  );
};

export default EditSequencesPage;
