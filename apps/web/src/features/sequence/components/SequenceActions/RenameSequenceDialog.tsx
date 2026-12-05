import React, { FormEvent, useEffect, useId, useState } from "react";
import { DialogContentText, TextField } from "@mui/material";
import { useIntl } from "react-intl";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useFeedback } from "@/context/FeedbackContext";
import StyledButton from "@/style/StyledButton";
import { AppDialog, AppDialogActions } from "@components/AppDialog";
import confirmMessages from "@components/ConfirmDialog/ConfirmDialog.lang";
import { sequenceRenamedActionCreator } from "@features/sequence/store/documentSlice";
import freeLayoutMessages from "@features/free-layout/components/FreeLayoutPages/FreeLayoutPages.lang";
import messages from "@features/sequence/components/SequenceHeader/SequenceHeader.lang";

interface RenameSequenceDialogProps {
  sequenceKey: number;
  open: boolean;
  onClose: () => void;
}

/**
 * «Canvia el nom» d'una seqüència: el nom és per a qui edita i no s'imprimeix.
 * L'obren el nom de la capçalera (`SequenceHeader`) i el «⋯» del menú lateral.
 */
const RenameSequenceDialog = ({
  sequenceKey,
  open,
  onClose,
}: RenameSequenceDialogProps): React.ReactElement => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const { showSnackbar } = useFeedback();
  const titleId = useId();
  const savedName = useAppSelector(
    (state) => state.document.sequenceNames?.[sequenceKey],
  );
  const [draftName, setDraftName] = useState("");

  // Cada vegada que s'obre, parteix del nom desat
  useEffect(() => {
    if (open) setDraftName(savedName ?? "");
  }, [open, savedName]);

  const handleRename = (event: FormEvent) => {
    event.preventDefault();
    dispatch(
      sequenceRenamedActionCreator({ key: sequenceKey, name: draftName }),
    );
    onClose();
    showSnackbar({
      message: intl.formatMessage(messages.renamed),
      severity: "success",
    });
  };

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      title={intl.formatMessage(messages.rename)}
      titleId={titleId}
      maxWidth="xs"
      actions={
        <AppDialogActions>
          <StyledButton color="inherit" onClick={onClose}>
            {intl.formatMessage(confirmMessages.cancel)}
          </StyledButton>
          <StyledButton
            variant="contained"
            type="submit"
            form={`${titleId}-form`}
          >
            {intl.formatMessage(messages.renameSave)}
          </StyledButton>
        </AppDialogActions>
      }
    >
      <DialogContentText variant="body2" sx={{ mb: 2 }}>
        {intl.formatMessage(messages.renameHelp, {
          number: sequenceKey + 1,
        })}
      </DialogContentText>
      <form id={`${titleId}-form`} onSubmit={handleRename}>
        <TextField
          autoFocus
          fullWidth
          value={draftName}
          onChange={(event) => setDraftName(event.target.value)}
          label={intl.formatMessage(messages.nameField)}
          placeholder={intl.formatMessage(freeLayoutMessages.sequenceName, {
            number: sequenceKey + 1,
          })}
        />
      </form>
    </AppDialog>
  );
};

export default RenameSequenceDialog;
