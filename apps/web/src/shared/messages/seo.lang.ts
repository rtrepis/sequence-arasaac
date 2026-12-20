import { defineMessages } from "react-intl";

// Títols i descripcions per als cercadors. Els fa servir l'app (`usePageMeta`)
// i també el generador de pàgines estàtiques (`scripts/seo/prerender.ts`), que
// llegeix les mateixes claus dels catàlegs: un sol text per a tots dos
const seoMessages = defineMessages({
  homeTitle: {
    id: "seo.home.title",
    defaultMessage:
      "SequenciAAC — Crea i imprimeix seqüències de pictogrames ARASAAC (gratuït)",
    description:
      "Títol de la portada per a Google i la pestanya del navegador. Ha de dir què és l'app i que és gratuïta. Millor per sota de 70 caràcters",
  },
  homeDescription: {
    id: "seo.home.description",
    defaultMessage:
      "Crea, imprimeix i comparteix seqüències visuals amb pictogrames d'ARASAAC per a la comunicació augmentativa (CAA). Gratuït, sense compte i al navegador.",
    description:
      "Descripció de la portada que surt sota l'enllaç a Google i en compartir-lo. Entre 140 i 160 caràcters: què és, per a qui i que és gratuïta",
  },
  newsDescription: {
    id: "seo.news.description",
    defaultMessage:
      "Les novetats de SequenciAAC, l'aplicació gratuïta per fer seqüències de pictogrames d'ARASAAC: què hi ha de nou i com fer-ho servir, pas a pas.",
    description:
      "Descripció de la pàgina de Novetats per a Google i en compartir-la. Entre 140 i 160 caràcters",
  },
  editDescription: {
    id: "seo.edit.description",
    defaultMessage:
      "Edició de SequenciAAC: busca pictogrames d'ARASAAC, ordena'ls i escriu-hi el text per fer la teva seqüència visual.",
    description:
      "Descripció de la pantalla d'Edició (no s'indexa a Google, però és la de la pestanya i en compartir l'enllaç)",
  },
  viewDescription: {
    id: "seo.view.description",
    defaultMessage:
      "Vista de SequenciAAC: ajusta la mida dels pictogrames i la pàgina, i imprimeix la seqüència o descarrega-la en PDF.",
    description:
      "Descripció de la pantalla de Vista (no s'indexa a Google, però és la de la pestanya i en compartir l'enllaç)",
  },
});

export default seoMessages;
