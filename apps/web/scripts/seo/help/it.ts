// L'ajuda en italià. Els noms dels botons són els del catàleg `it.json`.
import { HelpContent, sequenceLinkMarkdown } from "./types";

const morning = [
  "Svegliarsi",
  "Lavarsi la faccia",
  "Vestirsi",
  "Fare colazione",
];
const hands = ["Lavarsi le mani", "Asciugarsi le mani"];

const it: HelpContent = {
  title: "Aiuto di SequenciAAC: creare e stampare sequenze di pittogrammi",
  description:
    "Guida passo passo di SequenciAAC: crea una sequenza di pittogrammi ARASAAC, ordinala, scrivi il suo testo, salvala, stampala e condividila. Gratis.",
  intro: [
    "**SequenciAAC** è un'applicazione web gratuita per creare **sequenze visive con i pittogrammi di ARASAAC**: routine, passi di un compito, agende o anticipazioni. È pensata per la comunicazione aumentativa e alternativa (CAA), e la usano insegnanti, logopedisti, terapisti e famiglie.",
    "Funziona nel browser del computer, del tablet o del telefono, senza installare niente e **senza account**. Il lavoro si salva da solo nel browser, e un documento si può scaricare in un file `.saac` per aprirlo su un altro dispositivo.",
  ],
  quickStart: {
    title: "In cinque passi",
    steps: [
      "Apri **Modifica** dalla pagina iniziale, con il pulsante **Inizia**.",
      "Scrivi nella **Ricerca magica** i passi separati da virgole e premi Invio: ogni passo diventa un pittogramma.",
      "Trascina i pittogrammi per ordinarli e fai clic sulla parola sotto per cambiarne il testo.",
      "Passa alla **Vista** per scegliere la dimensione dei pittogrammi e la pagina.",
      "Stampala, scaricala in PDF o salva il documento con **Scarica**.",
    ],
  },
  sections: [
    {
      id: "crear",
      title: "Creare una sequenza",
      paragraphs: [
        "Un **documento** può avere più **sequenze**, per esempio «Mattina», «Ricreazione» e «Piscina». Ogni sequenza è una fila di pittogrammi che si legge in ordine.",
      ],
      steps: [
        {
          title: "Apri Modifica",
          paragraphs: [
            "Nella pagina iniziale, premi **Inizia**. A sinistra c'è il menu, con **Modifica** e **Vista**, il documento (**Nuovo documento**, **Scarica** e **Carica**) e le sequenze del documento. In alto, il nome della sequenza: toccalo per cambiarlo.",
          ],
          image: {
            src: "/img/news/new-layout/{locale}/edicio.png",
            altId: "news.new-layout.step1.alt",
          },
        },
        {
          title: "Aggiungi una sequenza",
          paragraphs: [
            "Il pulsante **+** in basso aggiunge un pittogramma vuoto o una nuova sequenza. Un documento può avere fino a 20 sequenze.",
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
      title: "Cercare pittogrammi",
      steps: [
        {
          title: "La Ricerca magica",
          paragraphs: [
            "Scrivi nella **Ricerca magica** una parola («colazione») o più parole separate da virgole («lavarsi le mani, asciugarsi le mani»). Ogni pezzo tra le virgole aggiunge un pittogramma di ARASAAC, nell'ordine in cui l'hai scritto. Mentre scrivi, ti suggerisce parole che ARASAAC conosce.",
          ],
        },
        {
          title: "Cambia un pittogramma",
          paragraphs: [
            "Fai clic sull'immagine di un pittogramma per aprire la sua finestra di modifica. Vedrai gli altri pittogrammi trovati dalla ricerca, e puoi sceglierne un altro o cercare un'altra parola. Puoi anche cambiare il colore, la pelle, i capelli o i bordi.",
            "Se una parola non ha nessun pittogramma, la carta resta bianca con la parola sotto: fai clic per sceglierne uno.",
          ],
        },
      ],
    },
    {
      id: "ordenar",
      title: "Riordinare e modificare il testo",
      steps: [
        {
          title: "Trascina per ordinare",
          paragraphs: [
            "Prendi un pittogramma con il mouse e lascialo nel suo nuovo posto. Sul tablet e sul telefono, tienilo premuto e muovi il dito. La numerazione si aggiorna da sola.",
            "Se lo tieni premuto senza muovere il dito, si apre il menu del pittogramma, con **Sposta prima** e **Sposta dopo**.",
          ],
          image: {
            src: "/img/news/reorder-pictograms/{locale}/arrossegant.png",
            altId: "news.reorder-pictograms.step1.alt",
          },
        },
        {
          title: "Cambia il testo della carta",
          paragraphs: [
            "Fai clic sulla parola sotto il pittogramma e scrivine un'altra. Premi **Invio** per salvarla o **Esc** per lasciarla com'era. Con la tastiera, mettiti sulla carta e premi **F2**.",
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
      title: "Salvare e aprire documenti (.saac)",
      steps: [
        {
          title: "Il lavoro si salva da solo nel browser",
          paragraphs: [
            "Mentre lavori, il documento si salva nel browser: se chiudi la scheda o ricarichi la pagina, lo ritrovi com'era. Il pulsante nell'angolo ti dice dove è salvato il lavoro.",
          ],
        },
        {
          title: "Scarica e carica un file .saac",
          paragraphs: [
            "Con **Scarica** salvi tutto il documento in un file `.saac`: le sequenze, i pittogrammi, lo stile delle carte e la pagina. Con **Carica** lo apri, su questo dispositivo o su un altro, e si vede uguale.",
          ],
          image: {
            src: "/img/news/documents-everywhere/{locale}/desar.png",
            altId: "news.documents-everywhere.save.alt",
          },
        },
        {
          title: "Con un account, nel cloud",
          paragraphs: [
            "Se vuoi, puoi creare un account gratuito per salvare i documenti nel cloud e avere le tue preferenze e il tuo vocabolario su tutti i dispositivi. Non è obbligatorio.",
          ],
        },
      ],
    },
    {
      id: "imprimir",
      title: "Stampare e scaricare il PDF",
      steps: [
        {
          title: "La Vista",
          paragraphs: [
            "Nella **Vista** vedi il foglio come sarà stampato. Nella colonna di destra scegli la dimensione della carta e l'orientamento, la dimensione dei pittogrammi e lo spazio tra di loro.",
            "In basso ci sono **Stampa** e **Scarica come PDF**. Il foglio si stampa sempre in bianco, anche se l'app è in modalità scura. Puoi anche vederlo a schermo intero.",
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
      title: "Condividere",
      steps: [
        {
          title: "Invia il file o il PDF",
          paragraphs: [
            "Per condividere un documento che l'altra persona possa modificare, inviale il file `.saac`: lo aprirà con **Carica** e lo vedrà uguale, con lo stesso carattere, gli stessi bordi e la stessa pagina. Se deve solo stamparlo, inviale il PDF.",
          ],
        },
      ],
    },
    {
      id: "enllac",
      title: "Aprire una sequenza da un link",
      paragraphs: [
        "Un link può contenere i passi di una sequenza. Aprendolo, SequenciAAC cerca un pittogramma per ogni passo e crea una nuova sequenza nel tuo documento. **Non si salva niente da solo**: la controlli, la cambi se serve e la salvi tu.",
      ],
      steps: [
        {
          title: "Come si fa il link",
          paragraphs: [
            "L'indirizzo è quello di Modifica, con i passi separati da una barra verticale (`|`):",
          ],
          list: [
            "`steps`: i passi, al massimo 20, di 60 caratteri ciascuno.",
            "`pictos` (facoltativo): i numeri dei pittogrammi di ARASAAC, separati da virgole e nello stesso ordine dei passi. Hanno la precedenza sulla ricerca.",
            "`title` (facoltativo): il nome della sequenza.",
            "`lang` (facoltativo): la lingua dei passi, per esempio `it`, `es` o `en`.",
          ],
        },
        {
          title: "Esempi",
          paragraphs: [
            `Routine del mattino: ${sequenceLinkMarkdown("it", morning, "Mattina")}`,
            `Lavarsi le mani: ${sequenceLinkMarkdown("it", hands)}`,
            "Se un passo non ha nessun pittogramma, la sua carta resta bianca e l'app ti avvisa: fai clic per sceglierne uno. Se il documento ha già 20 sequenze, non se ne aggiunge nessuna e l'app ti avvisa lo stesso.",
          ],
        },
      ],
    },
  ],
  faq: {
    title: "Domande frequenti",
    questions: [
      {
        question: "Che cos'è un file .saac?",
        answer: [
          "È il documento di SequenciAAC: tutte le sequenze, con i loro pittogrammi e il loro stile, in un solo file. Si apre con **Carica** e si vede uguale su qualsiasi computer, tablet o telefono. Un `.saacstyle` salva solo uno stile, per applicarlo ad altri documenti.",
        ],
      },
      {
        question: "Bisogna creare un account?",
        answer: [
          "No. Tutto funziona senza account, e il lavoro si salva nel browser. L'account è facoltativo e gratuito: serve a salvare i documenti nel cloud e ad avere le preferenze su tutti i dispositivi.",
        ],
      },
      {
        question: "Funziona sul telefono e sul tablet?",
        answer: [
          "Sì. Sul telefono, Modifica e Vista sono in fondo allo schermo, il foglio si vede intero e le impostazioni sono in un pannello in basso.",
        ],
      },
      {
        question: "Che licenza hanno i pittogrammi?",
        answer: [
          "I pittogrammi sono di ARASAAC, di Sergio Palao, con licenza Creative Commons BY-NC-SA: si possono usare e condividere senza scopo di lucro, citando l'autore e l'origine, e con la stessa licenza.",
        ],
      },
      {
        question: "Quanto costa?",
        answer: ["Niente. SequenciAAC è gratuita."],
      },
    ],
  },
  ui: {
    skipLink: "Vai al contenuto",
    openApp: "Apri SequenciAAC",
    news: "Novità",
    help: "Aiuto",
    languages: "Lingua",
    contents: "In questa pagina",
    attribution:
      "Pittogrammi: Sergio Palao. Origine: [ARASAAC](https://arasaac.org), Governo d'Aragona. Licenza: CC BY-NC-SA.",
    otherLanguages: "Questo aiuto è anche in:",
  },
};

export default it;
