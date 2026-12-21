// El nivell del text per defecte: el que reben les seqüències noves, com
// l'estil per defecte (fonament 03, §7). És una preferència d'usuari: no
// entra mai dins de cap document, i canviar-la no toca les seqüències que ja
// existeixen. Es desa com la resta del panell.
//
// Només surt si l'idioma de cerca és el català o el valencià (les frases
// només es fan en català), o si ja n'hi ha una de triada.
import React from "react";
import { useAppDispatch, useAppSelector } from "@app/hooks";
import { updateDefaultTextLevelActionCreator } from "@features/user-settings/store/uiSlice";
import { FormattedMessage } from "react-intl";
import TextLevelFields from "../TextLevelFields";
import { selectDefaultTextLevel } from "../../store/textLevelSelectors";
import messages from "../../textLevel.lang";
import useTextLevelOffered from "../../hooks/useTextLevelOffered";

const SettingCardTextLevel = (): React.ReactElement | null => {
  const dispatch = useAppDispatch();
  const defaultTextLevel = useAppSelector(selectDefaultTextLevel);
  const searchLang = useAppSelector((state) => state.ui.lang.search);

  const offered = useTextLevelOffered();

  if (!offered) return null;

  return (
    <TextLevelFields
      idPrefix="setting-default-text-level"
      value={defaultTextLevel}
      onChange={(value) =>
        dispatch(
          updateDefaultTextLevelActionCreator(
            // Qui cerca en valencià, d'entrada les frases en valencià
            value &&
              !value.variety &&
              searchLang === "val" &&
              (value.level === "N3" || value.level === "N4")
              ? { ...value, variety: "valencia" }
              : value,
          ),
        )
      }
      helper={<FormattedMessage {...messages.defaultHelp} />}
    />
  );
};

export default SettingCardTextLevel;
