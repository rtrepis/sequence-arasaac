import { defineMessages } from "react-intl";

const messages = defineMessages({
  title: {
    id: "components.barNavigation.title",
    defaultMessage: "SequenciAAC",
    description: "App title translate Sequence",
  },
  skipToContent: {
    id: "components.barNavigation.skipToContent",
    defaultMessage: "Skip to main content",
    description:
      "Enllaç d'accés ràpid al contingut principal per a teclat/lector de pantalla",
  },
  mainNavigation: {
    id: "components.barNavigation.mainNavigation",
    defaultMessage: "Main navigation",
    description: "Etiqueta ARIA per a la barra de navegació principal",
  },
  view: {
    id: "components.barNavigation.view.title",
    defaultMessage: "View",
    description: "Title Page",
  },
  edit: {
    id: "components.barNavigation.edit.title",
    defaultMessage: "Edita",
    description: "Title Page",
  },
});

export default messages;
