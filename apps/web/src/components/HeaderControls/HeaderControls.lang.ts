import { defineMessages } from "react-intl";

// Traduccions dels botons d'accés (login/registre) i del selector d'idioma
// de la pantalla d'inici, i del menú clàssic que els plega en mòbil.
const messages = defineMessages({
  loginButton: {
    id: "components.headerControls.loginButton",
    defaultMessage: "Inicia sessió",
    description: "Botó de la pantalla d'inici per obrir el modal de login",
  },
  registerButton: {
    id: "components.headerControls.registerButton",
    defaultMessage: "Registra't",
    description: "Botó de la pantalla d'inici per anar a la pàgina de registre",
  },
  languageSelector: {
    id: "components.headerControls.languageSelector",
    defaultMessage: "Selector d'idioma",
    description:
      "Etiqueta ARIA del botó que obre el desplegable d'idioma a la pantalla d'inici",
  },
  openMenu: {
    id: "components.headerControls.openMenu",
    defaultMessage: "Obre el menú de compte i idioma",
    description:
      "Etiqueta ARIA del botó que plega inici de sessió, registre i idioma en mòbil",
  },
});

export default messages;
