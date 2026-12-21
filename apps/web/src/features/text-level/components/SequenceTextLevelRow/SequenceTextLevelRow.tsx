// La fila «Text de les targetes» de la columna de la vista: el nivell del text
// de la seqüència del bloc seleccionat. És de la seqüència, no del bloc: el
// text és igual a tots els blocs on surt. Cada canvi es pot desfer amb el
// snackbar de l'estil. Si el motor no ha sabut fer la frase d'alguna targeta i
// n'ha posat una de més senzilla, ho diu (i es llegeix amb el lector).
import React from "react";
import { Typography } from "@mui/material";
import { useIntl } from "react-intl";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import TextLevelFields from "../TextLevelFields";
import useLexic from "../../hooks/useLexic";
import useTextLevelOffered from "../../hooks/useTextLevelOffered";
import { selectSequenceTextLevel } from "../../store/textLevelSelectors";
import { changeSequenceTextLevelThunk } from "../../store/textLevelThunks";
import { proposalFor } from "../../utils/generateText";
import messages from "../../textLevel.lang";

interface SequenceTextLevelRowProps {
  sequenceKey: number;
}

const SequenceTextLevelRow = ({
  sequenceKey,
}: SequenceTextLevelRowProps): React.ReactElement | null => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const offered = useTextLevelOffered(sequenceKey);
  const textLevel = useAppSelector((state) =>
    selectSequenceTextLevel(state, sequenceKey),
  );
  const pictograms = useAppSelector(
    (state) => state.document.content[sequenceKey],
  );
  const lexic = useLexic(textLevel !== undefined);

  if (!offered) return null;

  // Les targetes amb el text automàtic que han quedat per sota del nivell
  // perquè no se n'ha sabut fer la frase. Un nom no compta: no en té mai, i
  // avisar-ne cada vegada només faria soroll
  const lowered =
    textLevel && lexic
      ? (pictograms ?? []).filter((pict) => {
          if (pict.text || !pict.img.searched.word) return false;
          const proposal = proposalFor(
            pict.img.searched.word,
            pict.img.category,
            textLevel,
            lexic,
          );
          return (
            proposal.nivell !== textLevel.level &&
            !proposal.avisos.includes("no-es-verb")
          );
        }).length
      : 0;

  return (
    <>
      <TextLevelFields
        idPrefix={`view-level-text-${sequenceKey}`}
        value={textLevel ?? null}
        onChange={(value) =>
          dispatch(changeSequenceTextLevelThunk(sequenceKey, value))
        }
        helper={intl.formatMessage(messages.sequenceHelp)}
      />
      <Typography variant="body2" role="status">
        {lowered > 0 &&
          intl.formatMessage(messages.lowered, { count: lowered })}
      </Typography>
    </>
  );
};

export default SequenceTextLevelRow;
