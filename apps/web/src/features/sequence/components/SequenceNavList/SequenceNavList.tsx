// Les seqüències del document, al menú lateral (`AppNavigationDrawer`), com
// les converses d'un xat: el nom i quants pictogrames té cadascuna, i l'oberta
// marcada. Triar-ne una l'obre a l'edició.
//
// És l'única manera de passar d'una seqüència a una altra: ja no hi ha
// pestanyes, ni fletxes, ni lliscament.
import React from "react";
import { List, ListItemButton, ListItemText } from "@mui/material";
import { useIntl } from "react-intl";
import { shallowEqual } from "react-redux";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { changeActiveSAACActionCreator } from "@features/sequence/store/documentSlice";
import { selectSequenceKeys } from "@features/free-layout/store/freeLayoutThunks";
import { useSequenceName } from "@features/free-layout/components/FreeLayoutPages/useSequenceName";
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

  return (
    <List dense aria-label={intl.formatMessage(messages.listLabel)}>
      {keys.map((key, index) => {
        const isActive = showActive && key === active;
        return (
          <ListItemButton
            key={key}
            selected={isActive}
            aria-current={isActive ? "page" : undefined}
            onClick={() => {
              dispatch(changeActiveSAACActionCreator(key));
              onSelected();
            }}
          >
            <ListItemText
              primary={sequenceName(key)}
              secondary={intl.formatMessage(messages.pictogramCount, {
                count: counts[index] ?? 0,
              })}
              primaryTypographyProps={{ noWrap: true }}
            />
          </ListItemButton>
        );
      })}
    </List>
  );
};

export default SequenceNavList;
