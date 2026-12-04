import React from "react";
import { IconButton } from "@mui/material";
import { useIntl } from "react-intl";
import messages from "./LogoMenu.lang";

interface LogoMenuProps {
  /** Obre el menú lateral per sobre del contingut */
  onOpen: () => void;
}

// Botó de logotip que obre el menú lateral al mòbil. El menú el pinta
// `BarNavigation`, que és qui sap si toca fix o per sobre
const LogoMenu = ({ onOpen }: LogoMenuProps): React.ReactElement => {
  const intl = useIntl();

  return (
    <IconButton
      onClick={onOpen}
      aria-label={intl.formatMessage(messages.menuAriaLabel)}
      aria-haspopup="true"
      sx={{ padding: 0 }}
    >
      <img src="/favicon.png" alt="logo" height={25} width={34.16} />
    </IconButton>
  );
};

export default LogoMenu;
