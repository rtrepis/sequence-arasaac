// L'ajuda en català, l'idioma font. Sense tecnicismes, com les notícies
// (`docs/estandards/noticies.md`).
import { HelpContent, sequenceLinkMarkdown } from "./types";

const ca: HelpContent = {
  title: "Ajuda de SequenciAAC: com fer i imprimir seqüències de pictogrames",
  description:
    "Guia pas a pas de SequenciAAC: crea una seqüència de pictogrames d'ARASAAC, ordena-la, escriu-hi el text, desa-la, imprimeix-la i comparteix-la. Gratuït.",
  intro: [
    "**SequenciAAC** és una aplicació web gratuïta per fer **seqüències visuals amb pictogrames d'ARASAAC**: rutines, passos d'una tasca, agendes o anticipacions. És pensada per a la comunicació augmentativa i alternativa (CAA), i la fan servir mestres, logopedes, terapeutes i famílies.",
    "Funciona al navegador de l'ordinador, la tauleta o el mòbil, sense instal·lar res i **sense compte**. La feina es desa sola al navegador, i un document es pot descarregar en un fitxer `.saac` per obrir-lo en un altre aparell.",
  ],
  quickStart: {
    title: "En cinc passos",
    steps: [
      "Obre l'**Edició** des de la portada, amb el botó **Inicia**.",
      "Escriu a la **Cerca màgica** els passos separats per comes i prem Retorn: cada pas es converteix en un pictograma.",
      "Arrossega els pictogrames per ordenar-los i clica la paraula de sota per canviar-ne el text.",
      "Passa a la **Vista** per triar la mida dels pictogrames i la pàgina.",
      "Imprimeix-la, descarrega-la en PDF o desa el document amb **Descarrega**.",
    ],
  },
  sections: [
    {
      id: "crear",
      title: "Crear una seqüència",
      paragraphs: [
        "Un **document** pot tenir diverses **seqüències**, per exemple «Matí», «Pati» i «Piscina». Cada seqüència és una fila de pictogrames que es llegeix en ordre.",
      ],
      steps: [
        {
          title: "Obre l'Edició",
          paragraphs: [
            "A la portada, prem **Inicia**. A l'esquerra hi ha el menú, amb **Edició** i **Vista**, el document (**Document nou**, **Descarrega** i **Carrega**) i les seqüències del document. A dalt, el nom de la seqüència: toca'l per canviar-lo.",
          ],
          image: {
            src: "/img/news/new-layout/{locale}/edicio.png",
            altId: "news.new-layout.step1.alt",
          },
        },
        {
          title: "Afegeix una seqüència",
          paragraphs: [
            "El botó **+** de baix afegeix un pictograma buit o una seqüència nova. Un document pot tenir fins a 20 seqüències.",
          ],
          image: {
            src: "/img/news/new-layout/{locale}/afegeix.png",
            altId: "news.new-layout.step4.alt",
          },
        },
      ],
    },
    {
      id: "cercar",
      title: "Buscar pictogrames",
      steps: [
        {
          title: "La Cerca màgica",
          paragraphs: [
            "Escriu a la **Cerca màgica** una paraula («esmorzar») o diverses separades per comes («rentar-se les mans, eixugar-se»). Cada tros entre comes hi afegeix un pictograma d'ARASAAC, en l'ordre en què l'has escrit. Mentre escrius, et suggereix paraules que ARASAAC coneix.",
          ],
        },
        {
          title: "Canvia un pictograma",
          paragraphs: [
            "Clica la imatge d'un pictograma per obrir-ne la finestra d'edició. Hi veuràs els altres pictogrames que ha trobat la cerca, i en pots triar un altre o buscar una altra paraula. També hi canvies el color, la pell, el cabell o les vores.",
            "Si una paraula no té cap pictograma, la targeta queda en blanc amb la paraula a sota: clica-la per triar-ne un.",
          ],
        },
      ],
    },
    {
      id: "ordenar",
      title: "Reordenar i editar el text",
      steps: [
        {
          title: "Arrossega per ordenar",
          paragraphs: [
            "Agafa un pictograma amb el ratolí i deixa'l al seu lloc nou. A la tauleta i al mòbil, mantén-lo premut i mou el dit. La numeració es posa al dia sola.",
            "Si mantens premut sense moure el dit, s'obre el menú del pictograma, amb **Mou abans** i **Mou després**.",
          ],
          image: {
            src: "/img/news/reorder-pictograms/{locale}/arrossegant.png",
            altId: "news.reorder-pictograms.step1.alt",
          },
        },
        {
          title: "Canvia el text de la targeta",
          paragraphs: [
            "Clica la paraula de sota el pictograma i escriu-ne una altra. Prem **Retorn** per desar-la o **Esc** per deixar-la com era. Amb el teclat, situa't damunt la targeta i prem **F2**.",
          ],
          image: {
            src: "/img/news/edit-text-on-card/{locale}/escriure.png",
            altId: "news.edit-text-on-card.step1.alt",
          },
        },
      ],
    },
    {
      id: "desar",
      title: "Desar i obrir documents (.saac)",
      steps: [
        {
          title: "La feina es desa sola al navegador",
          paragraphs: [
            "Mentre treballes, el document es desa al navegador: si tanques la pestanya o recarregues la pàgina, el retrobes tal com era. El botó de la cantonada et diu on és desada la feina.",
          ],
        },
        {
          title: "Descarrega i carrega un fitxer .saac",
          paragraphs: [
            "Amb **Descarrega** guardes el document sencer en un fitxer `.saac`: les seqüències, els pictogrames, l'estil de les targetes i la pàgina. Amb **Carrega** l'obres, en aquest aparell o en un altre, i es veu igual.",
          ],
          image: {
            src: "/img/news/documents-everywhere/{locale}/desar.png",
            altId: "news.documents-everywhere.save.alt",
          },
        },
        {
          title: "Amb compte, al núvol",
          paragraphs: [
            "Si vols, pots crear un compte gratuït per desar els documents al núvol i tenir les teves preferències i el teu vocabulari a tots els aparells. No és obligatori.",
          ],
        },
      ],
    },
    {
      id: "imprimir",
      title: "Imprimir i descarregar el PDF",
      steps: [
        {
          title: "La Vista",
          paragraphs: [
            "A la **Vista** veus el full tal com s'imprimirà. A la columna de la dreta tries la mida del paper i l'orientació, la mida dels pictogrames i l'espai entre ells.",
            "A baix hi ha **Imprimeix** i **Descarrega el PDF**. El full sempre s'imprimeix en blanc, encara que l'app estigui en mode fosc. També el pots veure a pantalla sencera.",
          ],
          image: {
            src: "/img/news/new-layout/{locale}/vista.png",
            altId: "news.new-layout.step5.alt",
          },
        },
      ],
    },
    {
      id: "compartir",
      title: "Compartir",
      steps: [
        {
          title: "Envia el fitxer o el PDF",
          paragraphs: [
            "Per compartir un document que l'altra persona pugui canviar, envia-li el fitxer `.saac`: l'obrirà amb **Carrega** i el veurà igual, amb la mateixa lletra, vores i pàgina. Si només l'ha d'imprimir, envia-li el PDF.",
          ],
        },
      ],
    },
    {
      id: "enllac",
      title: "Obrir una seqüència des d'un enllaç",
      paragraphs: [
        "Un enllaç pot portar els passos d'una seqüència. En obrir-lo, SequenciAAC busca un pictograma per a cada pas i en fa una seqüència nova al teu document. **No es desa res sol**: la revises, la canvies si cal i la deses tu.",
      ],
      steps: [
        {
          title: "Com es fa l'enllaç",
          paragraphs: [
            "L'adreça és la de l'Edició, amb els passos separats per una barra vertical (`|`):",
          ],
          list: [
            "`steps`: els passos, com a molt 20, de 60 caràcters cadascun.",
            "`pictos` (opcional): els números dels pictogrames d'ARASAAC, separats per comes i en el mateix ordre que els passos. Manen sobre la cerca.",
            "`title` (opcional): el nom de la seqüència.",
            "`lang` (opcional): l'idioma dels passos, per exemple `ca`, `es` o `en`.",
          ],
        },
        {
          title: "Exemples",
          paragraphs: [
            `Rutina del matí: ${sequenceLinkMarkdown("ca", ["Despertar-se", "Rentar-se la cara", "Vestir-se", "Esmorzar"], "Matí")}`,
            `Rentar-se les mans: ${sequenceLinkMarkdown("ca", ["Rentar-se les mans", "Eixugar-se"])}`,
            "Si un pas no té cap pictograma, la seva targeta queda en blanc i l'app t'avisa: clica-la per triar-ne un. Si el document ja té 20 seqüències, no se n'afegeix cap i també t'avisa.",
          ],
        },
      ],
    },
  ],
  faq: {
    title: "Preguntes freqüents",
    questions: [
      {
        question: "Què és un fitxer .saac?",
        answer: [
          "És el document de SequenciAAC: totes les seqüències, amb els seus pictogrames i el seu estil, en un sol fitxer. S'obre amb **Carrega** i es veu igual a qualsevol ordinador, tauleta o mòbil. Un `.saacstyle` només guarda un estil, per aplicar-lo a altres documents.",
        ],
      },
      {
        question: "Cal fer-se un compte?",
        answer: [
          "No. Tot funciona sense compte, i la feina es desa al navegador. El compte és opcional i gratuït: serveix per desar els documents al núvol i tenir les preferències a tots els aparells.",
        ],
      },
      {
        question: "Funciona al mòbil i a la tauleta?",
        answer: [
          "Sí. Al mòbil, l'Edició i la Vista estan a baix de tot, el full es veu sencer i els ajustos són en un panell de baix.",
        ],
      },
      {
        question: "Quina llicència tenen els pictogrames?",
        answer: [
          "Els pictogrames són d'ARASAAC, de Sergio Palao, amb llicència Creative Commons BY-NC-SA: es poden fer servir i compartir sense ànim de lucre, citant-ne l'autor i l'origen, i amb la mateixa llicència.",
        ],
      },
      {
        question: "Quant costa?",
        answer: ["Res. SequenciAAC és gratuïta."],
      },
    ],
  },
  ui: {
    skipLink: "Salta al contingut",
    openApp: "Obre SequenciAAC",
    news: "Novetats",
    help: "Ajuda",
    languages: "Idioma",
    contents: "En aquesta pàgina",
    attribution:
      "Pictogrames: Sergio Palao. Origen: [ARASAAC](https://arasaac.org), Govern d'Aragó. Llicència: CC BY-NC-SA.",
    otherLanguages: "Aquesta ajuda també és en:",
  },
};

export default ca;
