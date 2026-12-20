// Els idiomes que tenen ajuda. Una de nova és un fitxer més i una línia aquí:
// el generador en fa la pàgina, la posa al sitemap i als enllaços d'idioma.
import type { LangsApp } from "@sequence-arasaac/i18n";
import type { HelpContent } from "./types";
import ca from "./ca";
import en from "./en";
import es from "./es";
import fr from "./fr";
import it from "./it";

export const HELP: Partial<Record<LangsApp, HelpContent>> = {
  ca,
  es,
  en,
  fr,
  it,
};
