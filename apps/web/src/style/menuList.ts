import { SystemStyleObject } from "@mui/system";
import { alpha, Theme } from "@mui/material";
import {
  APP_CONTROL_BORDER_WIDTH,
  APP_MENU_ITEM_INSET,
  APP_MENU_ITEM_RADIUS,
} from "./appShape";
import { controlGlow } from "./floatingControl";

/**
 * Les entrades d'un menú lateral (el de la vista nova i el calaix de la vella)
 * amb la forma de les dels desplegables (`MuiMenuItem` a `themeMui.ts`):
 * arrodonides i separades de la vora. Es posa al contenidor del menú, i no a
 * cada entrada, perquè cap entrada no se'n quedi fora.
 *
 * L'entrada seleccionada (on ets: Edició o Vista) i la que té el ratolí a
 * sobre porten la marca dels toggles de la casa (`StyledToggleButtonGroup`):
 * la vora verda i l'ombra; la seleccionada, també el tint. La vora hi és
 * sempre, transparent, perquè en aparèixer no mogui l'entrada.
 */
export const menuListSx: SystemStyleObject<Theme> = {
  "& .MuiListItemButton-root": {
    borderRadius: `${APP_MENU_ITEM_RADIUS}px`,
    marginInline: `${APP_MENU_ITEM_INSET}px`,
    border: `${APP_CONTROL_BORDER_WIDTH}px solid transparent`,
    "&:hover, &.Mui-selected, &.Mui-selected:hover": {
      borderColor: "primary.main",
      boxShadow: (theme: Theme) => controlGlow(theme),
    },
    "&.Mui-selected, &.Mui-selected:hover": {
      backgroundColor: (theme: Theme) => alpha(theme.palette.primary.main, 0.2),
    },
  },
};
