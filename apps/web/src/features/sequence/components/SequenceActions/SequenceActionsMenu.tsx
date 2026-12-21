// El «⋯» d'una seqüència al menú lateral (`SequenceNavList`): «Estil: _nom_ —
// Canvia…» (la Galeria d'estils), «Text: _nivell_ — Canvia…» (el nivell del
// text, si s'ofereix), «Canvia el nom», «Duplica», «Restableix els
// pictogrames» (només si n'hi ha de retocats) i «Elimina la seqüència», que
// és sola i l'última (`feedback-i-accions.md`). Abans era el «⋯» de la
// capçalera de l'edició, que l'edició d'abans conserva.
import React, { useState } from "react";
import {
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  MdContentCopy,
  MdOutlineDriveFileRenameOutline,
  MdOutlinePalette,
  MdOutlineRemoveCircleOutline,
  MdOutlineShortText,
  MdSettingsBackupRestore,
} from "react-icons/md";
import { useIntl } from "react-intl";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { useFeedback } from "@/context/FeedbackContext";
import { APP_TOUCH_TARGET_MIN } from "@/style/appShape";
import ConfirmDialog from "@components/ConfirmDialog/ConfirmDialog";
import { removeSequenceActionCreator } from "@features/sequence/store/documentSlice";
import { resetSequencePictogramsThunk } from "@features/sequence/store/styleSlice";
import StyleGallery from "@features/sequence/components/StyleGallery/StyleGallery";
import messages from "@features/sequence/components/SequenceHeader/SequenceHeader.lang";
import { useDuplicateSequence } from "@features/sequence/hooks/useAddSequence";
import SequenceTextLevelDialog from "@features/text-level/components/SequenceTextLevelDialog";
import useTextLevelOffered from "@features/text-level/hooks/useTextLevelOffered";
import { selectSequenceTextLevel } from "@features/text-level/store/textLevelSelectors";
import { textLevelNameMessage } from "@features/text-level/utils/textLevelName";
import textLevelMessages from "@features/text-level/textLevel.lang";
import RenameSequenceDialog from "./RenameSequenceDialog";
import useSequenceStyleInfo from "./useSequenceStyleInfo";

interface SequenceActionsMenuProps {
  sequenceKey: number;
  /** On s'obre el menú; `null`, tancat (els diàlegs que ha obert continuen) */
  anchorEl: HTMLElement | null;
  /** L'id del botó «⋯», que dona nom al menú */
  buttonId: string;
  menuId: string;
  onCloseMenu: () => void;
}

const SequenceActionsMenu = ({
  sequenceKey,
  anchorEl,
  buttonId,
  menuId,
  onCloseMenu,
}: SequenceActionsMenuProps): React.ReactElement => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const { showSnackbar } = useFeedback();
  const { name, shownStyleName, customized } =
    useSequenceStyleInfo(sequenceKey);
  const amount = useAppSelector(
    (state) => Object.keys(state.document.content).length,
  );
  // Quants pictogrames amb contingut té: és el que es perdria en treure-la.
  // Els buits no compten: tornar-los a posar és un clic
  const filled = useAppSelector(
    (state) =>
      (state.document.content[sequenceKey] ?? []).filter(
        (pict) => pict.img.selectedId > 0 || pict.img.url || pict.text,
      ).length,
  );

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [textLevelOpen, setTextLevelOpen] = useState(false);
  const textLevelOffered = useTextLevelOffered(sequenceKey);
  const textLevel = useAppSelector((state) =>
    selectSequenceTextLevel(state, sequenceKey),
  );
  const [confirmRemove, setConfirmRemove] = useState(false);

  const run = (action: () => void) => {
    // El menú es tanca primer: així el focus torna al «⋯» abans que l'acció
    // obri un diàleg, que en tancar-se hi tornarà
    onCloseMenu();
    action();
  };

  const removeSequence = () => {
    setConfirmRemove(false);
    dispatch(removeSequenceActionCreator(sequenceKey));
    showSnackbar({
      message: intl.formatMessage(messages.removed, { name }),
      severity: "success",
    });
  };

  const duplicate = useDuplicateSequence();

  // Treure una seqüència s'endú els seus pictogrames i no es pot desfer. Si no
  // en té cap, no hi ha res a perdre i la confirmació només seria fricció.
  // L'única no es pot treure: l'acció hi és igualment i diu per què
  const handleRemove = () => {
    if (amount <= 1)
      showSnackbar({
        message: intl.formatMessage(messages.onlyOne),
        severity: "info",
      });
    else if (filled > 0) setConfirmRemove(true);
    else removeSequence();
  };

  return (
    <>
      <Menu
        id={menuId}
        anchorEl={anchorEl}
        open={anchorEl !== null}
        onClose={onCloseMenu}
        slotProps={{ list: { "aria-labelledby": buttonId } }}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
          onClick={() => run(() => setGalleryOpen(true))}
        >
          <ListItemIcon>
            <MdOutlinePalette aria-hidden />
          </ListItemIcon>
          <ListItemText>
            {intl.formatMessage(messages.changeStyle, { name: shownStyleName })}
          </ListItemText>
        </MenuItem>
        {textLevelOffered && (
          <MenuItem
            sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
            onClick={() => run(() => setTextLevelOpen(true))}
          >
            <ListItemIcon>
              <MdOutlineShortText aria-hidden />
            </ListItemIcon>
            <ListItemText>
              {intl.formatMessage(textLevelMessages.menuEntry, {
                name: intl.formatMessage(textLevelNameMessage(textLevel)),
              })}
            </ListItemText>
          </MenuItem>
        )}
        <MenuItem
          sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
          onClick={() => run(() => setRenaming(true))}
        >
          <ListItemIcon>
            <MdOutlineDriveFileRenameOutline aria-hidden />
          </ListItemIcon>
          <ListItemText>{intl.formatMessage(messages.rename)}</ListItemText>
        </MenuItem>
        <MenuItem
          sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
          onClick={() => run(() => duplicate(sequenceKey, name))}
        >
          <ListItemIcon>
            <MdContentCopy aria-hidden />
          </ListItemIcon>
          <ListItemText>{intl.formatMessage(messages.duplicate)}</ListItemText>
        </MenuItem>
        {/* Només si hi ha retocs, com «Restableix l'estil» del pictograma */}
        {customized && (
          <MenuItem
            sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
            onClick={() =>
              run(() => dispatch(resetSequencePictogramsThunk(sequenceKey)))
            }
          >
            <ListItemIcon>
              <MdSettingsBackupRestore aria-hidden />
            </ListItemIcon>
            <ListItemText>
              {intl.formatMessage(messages.resetPictograms)}
            </ListItemText>
          </MenuItem>
        )}
        {/* L'acció que treu, sola i l'última */}
        <Divider />
        <MenuItem
          sx={{ minHeight: APP_TOUCH_TARGET_MIN, color: "error.main" }}
          onClick={() => run(handleRemove)}
        >
          <ListItemIcon sx={{ color: "inherit" }}>
            <MdOutlineRemoveCircleOutline aria-hidden />
          </ListItemIcon>
          <ListItemText>{intl.formatMessage(messages.remove)}</ListItemText>
        </MenuItem>
      </Menu>

      {galleryOpen && (
        <StyleGallery
          open
          onClose={() => setGalleryOpen(false)}
          target={{ kind: "sequence", sequenceKey, name }}
        />
      )}

      <SequenceTextLevelDialog
        sequenceKey={sequenceKey}
        name={name}
        open={textLevelOpen}
        onClose={() => setTextLevelOpen(false)}
      />

      <RenameSequenceDialog
        sequenceKey={sequenceKey}
        open={renaming}
        onClose={() => setRenaming(false)}
      />

      <ConfirmDialog
        open={confirmRemove}
        title={intl.formatMessage(messages.confirmRemoveTitle, { name })}
        body={intl.formatMessage(messages.confirmRemoveBody, {
          count: filled,
        })}
        confirmLabel={intl.formatMessage(messages.confirmRemove)}
        onConfirm={removeSequence}
        onCancel={() => setConfirmRemove(false)}
      />
    </>
  );
};

export default SequenceActionsMenu;
