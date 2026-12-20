// Una entrada del menú lateral. Oberta, icona i text; a la tira d'icones,
// només la icona, amb el text al tooltip i al nom accessible: el nom no es
// perd mai encara que no es vegi.
import React from "react";
import {
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from "@mui/material";
import { Link } from "react-router-dom";
import { APP_TOUCH_TARGET_MIN } from "@/style/appShape";

interface SidebarItemProps {
  icon: React.ReactNode;
  /** Ja traduït */
  label: string;
  /** La tira d'icones: sense text visible */
  collapsed: boolean;
  onClick?: () => void;
  /** Un destí: es pinta com a enllaç */
  to?: string;
  /** Un destí fora de l'app (una pàgina estàtica): enllaç normal, que la carrega sencera */
  href?: string;
  /** On ets (Edició o Vista) */
  selected?: boolean;
  disabled?: boolean;
  /** Sense text però arrenglerat a l'esquerra, amb les entrades de sota */
  alignStart?: boolean;
}

const SidebarItem = ({
  icon,
  label,
  collapsed,
  onClick,
  to,
  href,
  selected = false,
  disabled = false,
  alignStart = false,
}: SidebarItemProps): React.ReactElement => {
  const linkProps = to
    ? { component: Link, to }
    : href
      ? { component: "a", href }
      : {};
  const button = (
    <ListItemButton
      {...linkProps}
      onClick={onClick}
      selected={selected}
      disabled={disabled}
      aria-current={selected ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      sx={{
        minHeight: APP_TOUCH_TARGET_MIN,
        justifyContent: collapsed && !alignStart ? "center" : "flex-start",
        px: collapsed && !alignStart ? 0 : 2,
      }}
    >
      <ListItemIcon
        sx={{
          minWidth: collapsed && !alignStart ? 0 : 40,
          justifyContent: "center",
          fontSize: "1.25rem",
        }}
      >
        {icon}
      </ListItemIcon>
      {!collapsed && <ListItemText primary={label} />}
    </ListItemButton>
  );

  if (!collapsed) return button;
  // El tooltip, al costat i no a sota: a sota taparia l'entrada següent
  return (
    <Tooltip title={label} placement="right">
      {/* L'span perquè una entrada desactivada també el mostri */}
      <span>{button}</span>
    </Tooltip>
  );
};

export default SidebarItem;
