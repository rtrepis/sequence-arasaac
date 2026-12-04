import React, { useState } from "react";
import { IconButton } from "@mui/material";
import { useIntl } from "react-intl";
import messages from "./LogoMenu.lang";
import AppNavigationDrawerClassic from "../AppNavigationDrawer/AppNavigationDrawerClassic";

interface LogoMenuProps {
  /**
   * Amb l'edició nova, obre el menú lateral per sobre del contingut, que pinta
   * `BarNavigation`. Sense, és l'edició d'abans: el logotip obre el seu calaix
   */
  onOpen?: () => void;
}

// Botó de logotip que obre el menú de navegació
const LogoMenu = ({ onOpen }: LogoMenuProps): React.ReactElement => {
  const intl = useIntl();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <IconButton
        onClick={onOpen ?? (() => setDrawerOpen(true))}
        aria-label={intl.formatMessage(messages.menuAriaLabel)}
        aria-haspopup="true"
        sx={{ padding: 0 }}
      >
        <img src="/favicon.png" alt="logo" height={25} width={34.16} />
      </IconButton>

      {!onOpen && (
        <AppNavigationDrawerClassic
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />
      )}
    </>
  );
};

export default LogoMenu;
