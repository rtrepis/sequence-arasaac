import { SystemStyleObject } from "@mui/system";
import { Theme } from "@mui/material";
import { APP_MENU_ITEM_INSET, APP_MENU_ITEM_RADIUS } from "./appShape";

/**
 * Les entrades d'un menú lateral (el de la vista nova i el calaix de la vella)
 * amb la forma de les dels desplegables (`MuiMenuItem` a `themeMui.ts`):
 * arrodonides i separades de la vora. Es posa al contenidor del menú, i no a
 * cada entrada, perquè cap entrada no se'n quedi fora.
 */
export const menuListSx: SystemStyleObject<Theme> = {
  "& .MuiListItemButton-root": {
    borderRadius: `${APP_MENU_ITEM_RADIUS}px`,
    marginInline: `${APP_MENU_ITEM_INSET}px`,
  },
};
