// L'ajuda en anglès. Els noms dels botons són els del catàleg `en.json`. És
// també la base de `llms-full.txt`.
import { HelpContent, sequenceLinkMarkdown } from "./types";

const morning = ["Wake up", "Wash face", "Get dressed", "Have breakfast"];
const hands = ["Wash hands", "Dry hands"];

const en: HelpContent = {
  title: "SequenciAAC help: how to make and print pictogram sequences",
  description:
    "Step-by-step guide to SequenciAAC: create a sequence of ARASAAC pictograms, reorder it, edit its text, save it, print it and share it. Free, no account.",
  intro: [
    "**SequenciAAC** is a free web app for making **visual sequences with ARASAAC pictograms**: routines, task steps, visual schedules or social stories. It is designed for augmentative and alternative communication (AAC), and it is used by teachers, speech therapists, therapists and families.",
    "It works in the browser on a computer, tablet or phone, with nothing to install and **no account**. Your work is saved automatically in the browser, and a document can be downloaded as a `.saac` file to open it on another device.",
  ],
  quickStart: {
    title: "In five steps",
    steps: [
      "Open **Edit** from the home page with the **Start** button.",
      "Type the steps in the **Magic search**, separated by commas, and press Enter: each step becomes a pictogram.",
      "Drag the pictograms to put them in order, and click the word under a pictogram to change its text.",
      "Go to **View** to choose the pictogram size and the page.",
      "Print it, download it as a PDF or save the document with **Download**.",
    ],
  },
  sections: [
    {
      id: "crear",
      title: "Create a sequence",
      paragraphs: [
        "A **document** can hold several **sequences**, for example “Morning”, “Playground” and “Swimming pool”. Each sequence is a row of pictograms read in order.",
      ],
      steps: [
        {
          title: "Open Edit",
          paragraphs: [
            "On the home page, press **Start**. On the left there is the menu, with **Edit** and **View**, the document (**New document**, **Download** and **Load**) and the sequences in the document. At the top is the sequence name: tap it to change it.",
          ],
          image: {
            src: "/img/news/new-layout/{locale}/edicio.png",
            altId: "news.new-layout.step1.alt",
          },
        },
        {
          title: "Add a sequence",
          paragraphs: [
            "The **+** button at the bottom adds an empty pictogram or a new sequence. A document can have up to 20 sequences.",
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
      title: "Search for pictograms",
      steps: [
        {
          title: "The Magic search",
          paragraphs: [
            "Type a word (“breakfast”) or several separated by commas (“wash hands, dry hands”) in the **Magic search**. Each comma-separated part adds an ARASAAC pictogram, in the order you typed it. As you type, it suggests words that ARASAAC knows.",
          ],
        },
        {
          title: "Change a pictogram",
          paragraphs: [
            "Click a pictogram's picture to open its edit window. You will see the other pictograms the search found, and you can pick another one or search for a different word. You can also change the colour, skin, hair or borders there.",
            "If a word has no pictogram, its card stays blank with the word underneath: click it to choose one.",
          ],
        },
      ],
    },
    {
      id: "ordenar",
      title: "Reorder and edit the text",
      steps: [
        {
          title: "Drag to reorder",
          paragraphs: [
            "Grab a pictogram with the mouse and drop it in its new place. On a tablet or phone, press and hold it and move your finger. The numbering updates by itself.",
            "If you press and hold without moving your finger, the pictogram menu opens, with **Move before** and **Move after**.",
          ],
          image: {
            src: "/img/news/reorder-pictograms/{locale}/arrossegant.png",
            altId: "news.reorder-pictograms.step1.alt",
          },
        },
        {
          title: "Change the card text",
          paragraphs: [
            "Click the word under the pictogram and type a new one. Press **Enter** to keep it or **Esc** to leave it as it was. With the keyboard, move to the card and press **F2**.",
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
      title: "Save and open documents (.saac)",
      steps: [
        {
          title: "Your work is saved in the browser",
          paragraphs: [
            "While you work, the document is saved in the browser: if you close the tab or reload the page, you will find it as it was. The button in the corner tells you where your work is saved.",
          ],
        },
        {
          title: "Download and load a .saac file",
          paragraphs: [
            "**Download** saves the whole document as a `.saac` file: the sequences, the pictograms, the card style and the page. **Load** opens it, on this device or another, and it looks the same.",
          ],
          image: {
            src: "/img/news/documents-everywhere/{locale}/desar.png",
            altId: "news.documents-everywhere.save.alt",
          },
        },
        {
          title: "With an account, in the cloud",
          paragraphs: [
            "If you like, you can create a free account to save documents in the cloud and keep your preferences and your vocabulary on every device. It is optional.",
          ],
        },
      ],
    },
    {
      id: "imprimir",
      title: "Print and download the PDF",
      steps: [
        {
          title: "View",
          paragraphs: [
            "In **View** you see the sheet exactly as it will print. In the column on the right you choose the paper size and orientation, the pictogram size and the space between them.",
            "At the bottom are **Print** and **Download PDF**. The sheet always prints on white, even when the app is in dark mode. You can also show it full screen.",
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
      title: "Share",
      steps: [
        {
          title: "Send the file or the PDF",
          paragraphs: [
            "To share a document that the other person can change, send them the `.saac` file: they open it with **Load** and see it exactly the same, with the same font, borders and page. If they only need to print it, send the PDF.",
          ],
        },
      ],
    },
    {
      id: "enllac",
      title: "Open a sequence from a link",
      paragraphs: [
        "A link can carry the steps of a sequence. When you open it, SequenciAAC looks up a pictogram for each step and adds a new sequence to your document. **Nothing is saved automatically**: you review it, change it if needed and save it yourself.",
      ],
      steps: [
        {
          title: "How the link works",
          paragraphs: [
            "The address is the Edit page, with the steps separated by a vertical bar (`|`):",
          ],
          list: [
            "`steps`: the steps, up to 20, of up to 60 characters each.",
            "`pictos` (optional): ARASAAC pictogram numbers, separated by commas, in the same order as the steps. They take priority over the search.",
            "`title` (optional): the name of the sequence.",
            "`lang` (optional): the language of the steps, for example `en`, `es` or `ca`.",
          ],
        },
        {
          title: "Examples",
          paragraphs: [
            `Morning routine: ${sequenceLinkMarkdown("en", morning, "Morning")}`,
            `Washing hands: ${sequenceLinkMarkdown("en", hands)}`,
            "If a step has no pictogram, its card stays blank and the app tells you: click it to choose one. If the document already has 20 sequences, nothing is added and the app tells you too.",
          ],
        },
      ],
    },
  ],
  faq: {
    title: "Frequently asked questions",
    questions: [
      {
        question: "What is a .saac file?",
        answer: [
          "It is a SequenciAAC document: all its sequences, with their pictograms and style, in a single file. Open it with **Load** and it looks the same on any computer, tablet or phone. A `.saacstyle` file only stores a style, to apply it to other documents.",
        ],
      },
      {
        question: "Do I need an account?",
        answer: [
          "No. Everything works without an account, and your work is saved in the browser. An account is optional and free: it lets you save documents in the cloud and keep your preferences on every device.",
        ],
      },
      {
        question: "Does it work on phones and tablets?",
        answer: [
          "Yes. On a phone, Edit and View are at the very bottom, the whole sheet fits on the screen and the settings are in a bottom panel.",
        ],
      },
      {
        question: "What licence do the pictograms have?",
        answer: [
          "The pictograms are by ARASAAC, created by Sergio Palao, under a Creative Commons BY-NC-SA licence: you can use and share them for non-commercial purposes, crediting the author and the source, under the same licence.",
        ],
      },
      {
        question: "How much does it cost?",
        answer: ["Nothing. SequenciAAC is free."],
      },
    ],
  },
  ui: {
    skipLink: "Skip to content",
    openApp: "Open SequenciAAC",
    news: "What's new",
    help: "Help",
    languages: "Language",
    contents: "On this page",
    attribution:
      "Pictograms: Sergio Palao. Source: [ARASAAC](https://arasaac.org), Government of Aragon. Licence: CC BY-NC-SA.",
    otherLanguages: "This help is also available in:",
  },
};

export default en;
