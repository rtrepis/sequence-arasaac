import { defineMessages } from "react-intl";

// Textos del nivell del text: el formulari (preferència, diàleg de la
// seqüència i columna de la vista), el «⋯» de la seqüència i el snackbar.
// Mai una edat: el nivell és de la persona, no d'una etapa (estudi dels
// nivells lingüístics, principis 1 i 2).
const messages = defineMessages({
  level: {
    id: "features.textLevel.level",
    defaultMessage: "Text de les targetes",
    description:
      "Títol de la fila que tria com s'escriu el text de cada targeta a partir de la paraula d'ARASAAC (el nivell del text)",
  },
  levelNone: {
    id: "features.textLevel.levelNone",
    defaultMessage: "La paraula d'ARASAAC",
    description:
      "Opció del nivell del text: sense nivell, la targeta porta la paraula tal com la dona ARASAAC (el de sempre)",
  },
  levelN0: {
    id: "features.textLevel.levelN0",
    defaultMessage: "Només la imatge",
    description: "Opció del nivell del text: la targeta no porta text",
  },
  levelN1: {
    id: "features.textLevel.levelN1",
    defaultMessage: "Una paraula",
    description:
      "Opció del nivell del text: només la paraula principal («rentar»)",
  },
  levelN2: {
    id: "features.textLevel.levelN2",
    defaultMessage: "Dues o tres paraules",
    description:
      "Opció del nivell del text: les paraules principals, sense articles («rentar mans»)",
  },
  levelN3: {
    id: "features.textLevel.levelN3",
    defaultMessage: "Frase curta",
    description:
      "Opció del nivell del text: una frase en present («Em rento les mans»)",
  },
  levelN4: {
    id: "features.textLevel.levelN4",
    defaultMessage: "Frase amb temps",
    description:
      "Opció del nivell del text: una frase en passat o en futur («M'he rentat les mans»)",
  },
  levelN5: {
    id: "features.textLevel.levelN5",
    defaultMessage: "Lectura fàcil",
    description:
      "Nom del nivell «lectura fàcil», que l'app no genera però que un fitxer pot portar. Només es mostra, no es pot triar",
  },
  person: {
    id: "features.textLevel.person",
    defaultMessage: "Qui ho fa",
    description:
      "Títol de la fila que tria la persona gramatical de les frases del nivell del text",
  },
  person1s: {
    id: "features.textLevel.person1s",
    defaultMessage: "Jo",
    description:
      "Persona del nivell del text: la primera («Em rento»), per a l'agenda de la mateixa persona",
  },
  person2s: {
    id: "features.textLevel.person2s",
    defaultMessage: "Tu",
    description:
      "Persona del nivell del text: la segona; en present són instruccions («Renta't»)",
  },
  person3s: {
    id: "features.textLevel.person3s",
    defaultMessage: "Ell o ella",
    description:
      "Persona del nivell del text: la tercera («Es renta»), per a narracions",
  },
  tense: {
    id: "features.textLevel.tense",
    defaultMessage: "Quan",
    description:
      "Títol de la fila que tria el temps verbal de les frases del nivell «Frase amb temps»",
  },
  tensePerfet: {
    id: "features.textLevel.tensePerfet",
    defaultMessage: "Ja ha passat",
    description:
      "Temps del nivell del text: pretèrit perfet («m'he rentat»). Ha de ser curt: va dins d'un desplegable",
  },
  tensePerifrastic: {
    id: "features.textLevel.tensePerifrastic",
    defaultMessage: "Va passar",
    description:
      "Temps del nivell del text: passat perifràstic («em vaig rentar»). Ha de ser curt",
  },
  tenseFutur: {
    id: "features.textLevel.tenseFutur",
    defaultMessage: "Passarà",
    description:
      "Temps del nivell del text: futur («em rentaré»). Ha de ser curt",
  },
  variety: {
    id: "features.textLevel.variety",
    defaultMessage: "Variant",
    description:
      "Títol de la fila que tria la variant del català de les frases (central, valencià, balear)",
  },
  varietyCentral: {
    id: "features.textLevel.varietyCentral",
    defaultMessage: "Central",
    description: "Variant del català: la central",
  },
  varietyValencia: {
    id: "features.textLevel.varietyValencia",
    defaultMessage: "Valencià",
    description: "Variant del català: el valencià",
  },
  varietyBalear: {
    id: "features.textLevel.varietyBalear",
    defaultMessage: "Balear",
    description: "Variant del català: el balear",
  },
  example: {
    id: "features.textLevel.example",
    defaultMessage: "Exemple: «{text}»",
    description:
      "Exemple en directe del nivell triat, amb el pictograma «rentar-se les mans». {text} és el text en català",
  },
  exampleNoText: {
    id: "features.textLevel.exampleNoText",
    defaultMessage: "Les targetes no porten text.",
    description: "Exemple del nivell «Només la imatge»",
  },
  exampleWord: {
    id: "features.textLevel.exampleWord",
    defaultMessage:
      "Cada targeta porta la paraula tal com la dona ARASAAC, com sempre.",
    description: "Explicació de l'opció «La paraula d'ARASAAC»",
  },
  exampleLoading: {
    id: "features.textLevel.exampleLoading",
    defaultMessage: "Preparant l'exemple…",
    description:
      "Mentre arriba el diccionari de formes verbals per fer l'exemple del nivell",
  },
  onlyCatalan: {
    id: "features.textLevel.onlyCatalan",
    defaultMessage:
      "Les frases es fan en català. Un text escrit a mà no canvia mai. Si una paraula no se sap conjugar, la targeta en porta una de més senzilla.",
    description:
      "Ajuda fixa sota el nivell del text: només funciona en català, no toca els textos escrits a mà i baixa de nivell quan no sap fer-ho",
  },
  defaultHelp: {
    id: "features.textLevel.defaultHelp",
    defaultMessage:
      "El que reben les seqüències noves. Cada seqüència el pot canviar al seu menú «⋯».",
    description:
      "Ajuda de la preferència del nivell del text, al panell d'usuari: és el valor per defecte de les seqüències noves",
  },
  credits: {
    id: "features.textLevel.credits",
    defaultMessage:
      "Les formes verbals surten del diccionari de Softcatalà (LGPL).",
    description:
      "Atribució del diccionari de formes verbals que fa servir el nivell del text. És un enllaç al codi del lèxic",
  },
  menuEntry: {
    id: "features.textLevel.menuEntry",
    defaultMessage: "Text: {name} — Canvia…",
    description:
      "Acció del menú «⋯» de la seqüència: diu el nivell del text de la seqüència i obre el diàleg per canviar-lo",
  },
  dialogTitle: {
    id: "features.textLevel.dialogTitle",
    defaultMessage: "Text de «{name}»",
    description:
      "Títol del diàleg que canvia el nivell del text d'una seqüència. {name} és el nom de la seqüència",
  },
  apply: {
    id: "features.textLevel.apply",
    defaultMessage: "Aplica",
    description: "Botó que aplica el nivell del text triat a la seqüència",
  },
  unchanged: {
    id: "features.textLevel.unchanged",
    defaultMessage: "La seqüència ja tenia aquest text.",
    description:
      "Snackbar en aplicar al diàleg del nivell del text el mateix que ja hi havia",
  },
  sequenceHelp: {
    id: "features.textLevel.sequenceHelp",
    defaultMessage:
      "És de la seqüència: el text és igual a tots els seus blocs.",
    description:
      "Ajuda de la fila del nivell del text a la columna de la vista: el nivell és de la seqüència, no del bloc",
  },
  lowered: {
    id: "features.textLevel.lowered",
    defaultMessage:
      "{count, plural, one {# targeta porta} other {# targetes porten}} un text més senzill: no se n'ha sabut fer la frase.",
    description:
      "Avís (es llegeix amb el lector de pantalla) quan el motor ha hagut de baixar de nivell en algunes targetes de la seqüència",
  },
});

export default messages;
