// «Text: _nivell_ — Canvia…» del «⋯» de la seqüència: tria com s'escriu el
// text de les targetes d'aquesta seqüència. La paraula d'ARASAAC no canvia:
// el text es calcula a partir d'ella, i el que s'ha escrit a mà no es toca.
// En aplicar, el snackbar ofereix «Desfés», com en triar un estil.
import React, { useEffect, useId, useState } from "react";
import type { TextLevel } from "@sequence-arasaac/shared-types";
import { useIntl } from "react-intl";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useFeedback } from "@/context/FeedbackContext";
import StyledButton from "@/style/StyledButton";
import { AppDialog, AppDialogActions } from "@components/AppDialog";
import confirmMessages from "@components/ConfirmDialog/ConfirmDialog.lang";
import TextLevelFields from "../TextLevelFields";
import { selectSequenceTextLevel } from "../../store/textLevelSelectors";
import { changeSequenceTextLevelThunk } from "../../store/textLevelThunks";
import { sameTextLevel } from "../../utils/textLevelName";
import messages from "../../textLevel.lang";

interface SequenceTextLevelDialogProps {
  sequenceKey: number;
  /** El nom de la seqüència, per al títol */
  name: string;
  open: boolean;
  onClose: () => void;
}

const SequenceTextLevelDialog = ({
  sequenceKey,
  name,
  open,
  onClose,
}: SequenceTextLevelDialogProps): React.ReactElement => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const { showSnackbar } = useFeedback();
  const titleId = useId();
  const saved =
    useAppSelector((state) => selectSequenceTextLevel(state, sequenceKey)) ??
    null;
  const [draft, setDraft] = useState<TextLevel | null>(saved);

  // Cada vegada que s'obre, parteix del que té la seqüència
  useEffect(() => {
    if (open) setDraft(saved);
  }, [open, saved]);

  const handleApply = () => {
    onClose();
    if (sameTextLevel(draft, saved)) {
      showSnackbar({
        message: intl.formatMessage(messages.unchanged),
        severity: "info",
      });
      return;
    }
    // El snackbar amb «Desfés» és el de l'estil
    dispatch(changeSequenceTextLevelThunk(sequenceKey, draft));
  };

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title={intl.formatMessage(messages.dialogTitle, { name })}
      titleId={titleId}
      maxWidth="sm"
      actions={
        <AppDialogActions>
          <StyledButton color="inherit" onClick={onClose}>
            {intl.formatMessage(confirmMessages.cancel)}
          </StyledButton>
          <StyledButton variant="contained" onClick={handleApply}>
            {intl.formatMessage(messages.apply)}
          </StyledButton>
        </AppDialogActions>
      }
    >
      <TextLevelFields
        idPrefix={`${titleId}-fields`}
        value={draft}
        onChange={setDraft}
      />
    </AppDialog>
  );
};

export default SequenceTextLevelDialog;
