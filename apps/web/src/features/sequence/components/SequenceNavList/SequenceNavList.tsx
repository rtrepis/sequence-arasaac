// Les seqüències del document, al menú lateral (`AppNavigationDrawer`), com
// les converses d'un xat: el nom i quants pictogrames té cadascuna, i l'oberta
// marcada. Triar-ne una l'obre a l'edició. Cadascuna té el seu «⋯» amb les
// accions de la seqüència (`SequenceActionsMenu`).
//
// És l'única manera de passar d'una seqüència a una altra: ja no hi ha
// pestanyes, ni fletxes, ni lliscament.
import React, { useId, useState } from "react";
import {
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Tooltip,
} from "@mui/material";
import { MdMoreHoriz } from "react-icons/md";
import { useIntl } from "react-intl";
import { shallowEqual } from "react-redux";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { changeActiveSAACActionCreator } from "@features/sequence/store/documentSlice";
import { selectSequenceKeys } from "@features/free-layout/store/freeLayoutThunks";
import { useSequenceName } from "@features/free-layout/components/FreeLayoutPages/useSequenceName";
import SequenceActionsMenu from "@features/sequence/components/SequenceActions/SequenceActionsMenu";
import headerMessages from "@features/sequence/components/SequenceHeader/SequenceHeader.lang";
import { APP_TOUCH_TARGET_MIN } from "@/style/appShape";
import messages from "./SequenceNavList.lang";

interface SequenceNavListProps {
  /** Després de triar-ne una: qui la pinta tanca el menú i va a l'edició */
  onSelected: () => void;
  /** La seqüència oberta es marca només si es veu (a l'edició) */
  showActive: boolean;
}

const SequenceNavList = ({
  onSelected,
  showActive,
}: SequenceNavListProps): React.ReactElement => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const sequenceName = useSequenceName();
  const keys = useAppSelector(selectSequenceKeys, shallowEqual);
  const counts = useAppSelector(
    (state) =>
      selectSequenceKeys(state).map(
        (key) => state.document.content[key]?.length ?? 0,
      ),
    shallowEqual,
  );
  const active = useAppSelector((state) => state.document.activeSAAC);
  const idPrefix = useId();
  const menuId = `${idPrefix}-actions`;
  // La seqüència del «⋯» obert. Es conserva amb el menú tancat: els diàlegs
  // que ha obert (la galeria, el nom) en continuen depenent
  const [actionsKey, setActionsKey] = useState<number | null>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const buttonId = (key: number) => `${idPrefix}-more-${key}`;

  return (
    <>
      <List dense aria-label={intl.formatMessage(messages.listLabel)}>
        {keys.map((key, index) => {
          const isActive = showActive && key === active;
          const name = sequenceName(key);
          const actionsLabel = intl.formatMessage(
            headerMessages.sequenceActions,
            { name },
          );
          const menuOpen = anchorEl !== null && actionsKey === key;
          return (
            <ListItem
              key={key}
              disablePadding
              secondaryAction={
                <Tooltip title={actionsLabel}>
                  <IconButton
                    id={buttonId(key)}
                    aria-label={actionsLabel}
                    aria-haspopup="menu"
                    aria-controls={menuOpen ? menuId : undefined}
                    aria-expanded={menuOpen ? "true" : undefined}
                    onClick={(event) => {
                      setActionsKey(key);
                      setAnchorEl(event.currentTarget);
                    }}
                    sx={{
                      width: APP_TOUCH_TARGET_MIN,
                      height: APP_TOUCH_TARGET_MIN,
                    }}
                  >
                    <MdMoreHoriz aria-hidden />
                  </IconButton>
                </Tooltip>
              }
            >
              <ListItemButton
                selected={isActive}
                aria-current={isActive ? "page" : undefined}
                onClick={() => {
                  dispatch(changeActiveSAACActionCreator(key));
                  onSelected();
                }}
              >
                <ListItemText
                  primary={name}
                  secondary={intl.formatMessage(messages.pictogramCount, {
                    count: counts[index] ?? 0,
                  })}
                  primaryTypographyProps={{ noWrap: true }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      {actionsKey !== null && (
        <SequenceActionsMenu
          sequenceKey={actionsKey}
          anchorEl={anchorEl}
          buttonId={buttonId(actionsKey)}
          menuId={menuId}
          onCloseMenu={() => setAnchorEl(null)}
        />
      )}
    </>
  );
};

export default SequenceNavList;
