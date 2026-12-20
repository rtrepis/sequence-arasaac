import type { SxProps, Theme } from "@mui/material";

/**
 * Amaga un text a la vista però el deixa als lectors de pantalla: per a
 * enllaços que, llegits sols («Més info», «Inicia»), no diuen on porten.
 */
const visuallyHidden: SxProps<Theme> = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  whiteSpace: "nowrap",
  border: 0,
};

export default visuallyHidden;
