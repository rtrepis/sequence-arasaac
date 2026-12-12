// Quins pictogrames surten primer en cercar: els esquemàtics, els descriptius
// (els que no són esquemàtics, segons ARASAAC) o l'ordre d'ARASAAC tal com arriba.
//
// Mana sobre el pictograma que s'afegeix amb la cerca i sobre la llista
// d'alternatives de la targeta. No canvia res del que ja hi ha al document.
import { ToggleButton } from "@mui/material";
import React, { useId } from "react";
import { FormattedMessage, useIntl } from "react-intl";
import type { MessageDescriptor } from "react-intl";
import { RiImageLine, RiListOrdered, RiShapesLine } from "react-icons/ri";
import { useAppDispatch, useAppSelector } from "@app/hooks";
import { updateSearchOrderActionCreator } from "@features/user-settings/store/uiSlice";
import type { PictogramSearchOrder } from "@/types/ui";
import { APP_CONTROL_SIZE } from "@/style/appShape";
import SettingRow from "../../SettingsLayout/SettingRow";
import StyledToggleButtonGroup from "../../../style/StyledToggleButtonGroup";
import messages from "./SettingCardSearchOrder.lang";

const ICON_SIZE = 22;

const SEARCH_ORDER_OPTIONS: {
  value: PictogramSearchOrder;
  icon: React.ReactNode;
  label: MessageDescriptor;
  helper: MessageDescriptor;
}[] = [
  {
    value: "arasaac",
    icon: <RiListOrdered size={ICON_SIZE} />,
    label: messages.arasaac,
    helper: messages.helperArasaac,
  },
  {
    value: "schematic-first",
    icon: <RiShapesLine size={ICON_SIZE} />,
    label: messages.schematicFirst,
    helper: messages.helperSchematicFirst,
  },
  {
    value: "schematic-last",
    icon: <RiImageLine size={ICON_SIZE} />,
    label: messages.schematicLast,
    helper: messages.helperSchematicLast,
  },
];

// La icona a dalt i el nom a sota. L'amplada és automàtica, com a la qualitat
// de les imatges: «Descriptius» no cap als 55 px del botó quadrat
const optionSx = {
  flexDirection: "column",
  gap: 0.25,
  fontSize: "0.6rem",
  whiteSpace: "nowrap",
  "&&": {
    width: "auto",
    minWidth: APP_CONTROL_SIZE,
    paddingLeft: 1,
    paddingRight: 1,
  },
} as const;

const SettingCardSearchOrder = (): React.ReactElement => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const searchOrder = useAppSelector((store) => store.ui.searchOrder);
  const helperId = useId();

  const selected =
    SEARCH_ORDER_OPTIONS.find(({ value }) => value === searchOrder) ??
    SEARCH_ORDER_OPTIONS[0];

  const handleChange = (
    _: React.MouseEvent<HTMLElement>,
    value: PictogramSearchOrder | null,
  ) => {
    if (!value || value === searchOrder) return;
    dispatch(updateSearchOrderActionCreator(value));
  };

  return (
    <SettingRow
      title={<FormattedMessage {...messages.cardTitle} />}
      control="wide"
      helper={<FormattedMessage {...selected.helper} />}
      helperId={helperId}
    >
      <StyledToggleButtonGroup
        value={searchOrder}
        exclusive
        onChange={handleChange}
        aria-label={intl.formatMessage(messages.ariaLabel)}
        aria-describedby={helperId}
      >
        {SEARCH_ORDER_OPTIONS.map(({ value, icon, label }) => (
          <ToggleButton
            key={value}
            value={value}
            aria-label={intl.formatMessage(label)}
            selected={value === searchOrder}
            sx={optionSx}
          >
            {icon}
            <FormattedMessage {...label} />
          </ToggleButton>
        ))}
      </StyledToggleButtonGroup>
    </SettingRow>
  );
};

export default SettingCardSearchOrder;
