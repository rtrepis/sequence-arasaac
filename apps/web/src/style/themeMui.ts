import { createTheme, Theme } from "@mui/material";
import "../style/fonts.css";
import { fontList } from "../data/fontlist";
import { appBackgrounds, appDividers, appPalette } from "./palette";
import {
  APP_CORNER_RADIUS,
  APP_FIELD_RADIUS,
  APP_MENU_ITEM_INSET,
  APP_MENU_ITEM_RADIUS,
} from "./appShape";

export const buildTheme = (mode: "light" | "dark"): Theme =>
  createTheme({
    palette: {
      mode,
      ...appPalette,
      background: appBackgrounds[mode],
      divider: appDividers[mode],
    },
    typography: {
      body1: { fontSize: "1.175rem", fontWeight: "bold" },
      fontFamily: fontList.join(","),
    },
    components: {
      // Sense overlay d'elevació: el gris de configuració (background.paper)
      // és el mateix a totes les superfícies, independentment de l'elevation
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },
      // La cantonada de la casa per a tota capa flotant: cap diàleg no se l'ha
      // de tornar a escriure al seu `sx` (fins ara només la duia el modal
      // d'edició). El `fullScreen` en queda fora: una pantalla sencera no té
      // cantonades, i MUI aplica `paperFullScreen` després de `paper`.
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: `${APP_CORNER_RADIUS}px` },
          paperFullScreen: { borderRadius: 0 },
        },
      },
      // Camps de text i desplegables: el radi dels contenidors, no el de la
      // casa. Els 4 px de MUI els feien semblar enganxats de fora de la
      // targeta o del diàleg que els conté.
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: `${APP_FIELD_RADIUS}px` },
        },
      },
      // El `filled` (el text de l'autor, el de la mostra de configuració) porta
      // el mateix radi: si no, dins del mateix panell hi hauria camps de dues
      // formes. A dalt es queda recte perquè hi va la línia de sota del focus
      MuiFilledInput: {
        styleOverrides: {
          root: {
            borderTopLeftRadius: `${APP_FIELD_RADIUS}px`,
            borderTopRightRadius: `${APP_FIELD_RADIUS}px`,
          },
        },
      },
      // Els avisos en línia (guies dels tabs, errors d'un formulari) segueixen
      // els camps que acompanyen. Els avisos flotants no: porten el radi de la
      // casa des de `floatingNoticeSx`, que mana per damunt d'això.
      MuiAlert: {
        styleOverrides: {
          root: { borderRadius: `${APP_FIELD_RADIUS}px` },
        },
      },
      // Els desplegables amb la forma del botó de la casa (V4 de
      // `docs/plans/PLA-vista-nova.md`): la cantonada dels botons, i cada
      // entrada arrodonida i separada de la vora, sense majúscules i en negreta
      // (la negreta ja la porta `body1`). Els menús laterals fan el mateix
      // amb `menuListSx`
      MuiMenu: {
        styleOverrides: {
          paper: { borderRadius: `${APP_CORNER_RADIUS}px` },
          list: { padding: `${APP_MENU_ITEM_INSET}px` },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            borderRadius: `${APP_MENU_ITEM_RADIUS}px`,
            textTransform: "none",
          },
        },
      },
      MuiAppBar: {
        // La NavBar mostra el verd oficial (primary) també en mode fosc
        defaultProps: { enableColorOnDark: true },
        styleOverrides: {
          root: { minHeight: "50px" },
        },
      },
      MuiToolbar: { styleOverrides: { root: { minHeight: "50px" } } },
      MuiIconButton: {
        styleOverrides: {
          root: {
            // Aquí hi havia `color: "primary"`, que no és cap valor CSS vàlid:
            // el navegador el descartava i les icones sortien amb el gris per
            // defecte de MUI. Es treu perquè era una trampa, no una decisió:
            // «arreglar-lo» posant-hi el verd de debò deixaria totes les icones
            // de l'app a 2,1:1 sobre el paper (F11). El color el tria qui fa
            // servir el botó, i sobre paper o full és sempre `inherit`.
            "&.Mui-disabled": {
              opacity: 0.35,
            },
          },
        },
      },
      MuiSlider: {
        styleOverrides: {
          root: ({ theme }) => ({
            // Al mòbil el slider va sota el seu títol: sense aquest marge,
            // començava just a la vora esquerra, arran del títol
            [theme.breakpoints.down("sm")]: {
              marginLeft: theme.spacing(2),
              width: `calc(100% - ${theme.spacing(2)})`,
            },
            // En tàctil, només es mou arrossegant el botó. Tocar la barra ja
            // no canvia el valor: en desplaçar la pàgina, el dit hi queia a
            // sobre i canviava un ajust sense voler. La barra deixa passar el
            // gest al que es desplaça; el botó, no
            "@media (pointer: coarse)": {
              pointerEvents: "none",
              touchAction: "pan-y",
              "& .MuiSlider-thumb": {
                pointerEvents: "auto",
                touchAction: "none",
              },
            },
          }),
        },
      },
      // Desactiva transicions i animacions per a usuaris que ho demanen al SO
      MuiCssBaseline: {
        styleOverrides: `
          @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
              transition-duration: 0.01ms !important;
              scroll-behavior: auto !important;
            }
          }
        `,
      },
    },
  });

export default buildTheme("light");
