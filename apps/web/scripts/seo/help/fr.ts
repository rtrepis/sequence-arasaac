// L'ajuda en francès. Els noms dels botons són els del catàleg `fr.json`.
import { HelpContent, sequenceLinkMarkdown } from "./types";

const morning = [
  "Se réveiller",
  "Se laver le visage",
  "S'habiller",
  "Prendre le petit-déjeuner",
];
const hands = ["Se laver les mains", "Se sécher les mains"];

const fr: HelpContent = {
  title:
    "Aide de SequenciAAC : créer et imprimer des séquences de pictogrammes",
  description:
    "Guide pas à pas de SequenciAAC : crée une séquence de pictogrammes ARASAAC, ordonne-la, écris son texte, enregistre-la, imprime-la et partage-la. Gratuit.",
  intro: [
    "**SequenciAAC** est une application web gratuite pour créer des **séquences visuelles avec les pictogrammes d'ARASAAC** : routines, étapes d'une tâche, emplois du temps ou anticipations. Elle est pensée pour la communication alternative et améliorée (CAA), et elle est utilisée par des enseignants, des orthophonistes, des thérapeutes et des familles.",
    "Elle fonctionne dans le navigateur de l'ordinateur, de la tablette ou du téléphone, sans rien installer et **sans compte**. Le travail est enregistré tout seul dans le navigateur, et un document peut être téléchargé dans un fichier `.saac` pour l'ouvrir sur un autre appareil.",
  ],
  quickStart: {
    title: "En cinq étapes",
    steps: [
      "Ouvre l'**Édition** depuis l'accueil, avec le bouton **Commencer**.",
      "Écris dans la **Recherche magique** les étapes séparées par des virgules et appuie sur Entrée : chaque étape devient un pictogramme.",
      "Fais glisser les pictogrammes pour les ordonner et clique sur le mot en dessous pour changer son texte.",
      "Passe à la **Vue** pour choisir la taille des pictogrammes et la page.",
      "Imprime-la, télécharge-la en PDF ou enregistre le document avec **Télécharger**.",
    ],
  },
  sections: [
    {
      id: "crear",
      title: "Créer une séquence",
      paragraphs: [
        "Un **document** peut contenir plusieurs **séquences**, par exemple « Matin », « Récréation » et « Piscine ». Chaque séquence est une rangée de pictogrammes qui se lit dans l'ordre.",
      ],
      steps: [
        {
          title: "Ouvre l'Édition",
          paragraphs: [
            "Sur l'accueil, appuie sur **Commencer**. À gauche se trouve le menu, avec **Édition** et **Vue**, le document (**Nouveau document**, **Télécharger** et **Charger**) et les séquences du document. En haut, le nom de la séquence : touche-le pour le changer.",
          ],
          image: {
            src: "/img/news/new-layout/{locale}/edicio.png",
            altId: "news.new-layout.step1.alt",
          },
        },
        {
          title: "Ajoute une séquence",
          paragraphs: [
            "Le bouton **+** en bas ajoute un pictogramme vide ou une nouvelle séquence. Un document peut contenir jusqu'à 20 séquences.",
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
      title: "Chercher des pictogrammes",
      steps: [
        {
          title: "La Recherche magique",
          paragraphs: [
            "Écris dans la **Recherche magique** un mot (« petit-déjeuner ») ou plusieurs séparés par des virgules (« se laver les mains, se sécher les mains »). Chaque morceau entre virgules ajoute un pictogramme d'ARASAAC, dans l'ordre où tu l'as écrit. Pendant que tu écris, elle te propose des mots qu'ARASAAC connaît.",
          ],
        },
        {
          title: "Change un pictogramme",
          paragraphs: [
            "Clique sur l'image d'un pictogramme pour ouvrir sa fenêtre de modification. Tu y vois les autres pictogrammes trouvés par la recherche, et tu peux en choisir un autre ou chercher un autre mot. Tu peux aussi changer la couleur, la peau, les cheveux ou les bordures.",
            "Si un mot n'a aucun pictogramme, la carte reste blanche avec le mot en dessous : clique dessus pour en choisir un.",
          ],
        },
      ],
    },
    {
      id: "ordenar",
      title: "Réordonner et modifier le texte",
      steps: [
        {
          title: "Fais glisser pour ordonner",
          paragraphs: [
            "Prends un pictogramme avec la souris et dépose-le à sa nouvelle place. Sur la tablette et le téléphone, garde le doigt appuyé et déplace-le. La numérotation se met à jour toute seule.",
            "Si tu gardes le doigt appuyé sans le déplacer, le menu du pictogramme s'ouvre, avec **Déplacer avant** et **Déplacer après**.",
          ],
          image: {
            src: "/img/news/reorder-pictograms/{locale}/arrossegant.png",
            altId: "news.reorder-pictograms.step1.alt",
          },
        },
        {
          title: "Change le texte de la carte",
          paragraphs: [
            "Clique sur le mot sous le pictogramme et écris-en un autre. Appuie sur **Entrée** pour l'enregistrer ou sur **Échap** pour le laisser comme avant. Au clavier, place-toi sur la carte et appuie sur **F2**.",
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
      title: "Enregistrer et ouvrir des documents (.saac)",
      steps: [
        {
          title: "Le travail est enregistré tout seul dans le navigateur",
          paragraphs: [
            "Pendant que tu travailles, le document est enregistré dans le navigateur : si tu fermes l'onglet ou recharges la page, tu le retrouves tel quel. Le bouton dans le coin te dit où le travail est enregistré.",
          ],
        },
        {
          title: "Télécharge et charge un fichier .saac",
          paragraphs: [
            "Avec **Télécharger**, tu enregistres tout le document dans un fichier `.saac` : les séquences, les pictogrammes, le style des cartes et la page. Avec **Charger**, tu l'ouvres, sur cet appareil ou sur un autre, et il est identique.",
          ],
          image: {
            src: "/img/news/documents-everywhere/{locale}/desar.png",
            altId: "news.documents-everywhere.save.alt",
          },
        },
        {
          title: "Avec un compte, dans le nuage",
          paragraphs: [
            "Si tu veux, tu peux créer un compte gratuit pour enregistrer les documents dans le nuage et retrouver tes préférences et ton vocabulaire sur tous tes appareils. Ce n'est pas obligatoire.",
          ],
        },
      ],
    },
    {
      id: "imprimir",
      title: "Imprimer et télécharger le PDF",
      steps: [
        {
          title: "La Vue",
          paragraphs: [
            "Dans la **Vue**, tu vois la feuille telle qu'elle sera imprimée. Dans la colonne de droite, tu choisis la taille du papier et l'orientation, la taille des pictogrammes et l'espace entre eux.",
            "En bas se trouvent **Imprimer** et **Télécharger en PDF**. La feuille s'imprime toujours en blanc, même si l'application est en mode sombre. Tu peux aussi la voir en plein écran.",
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
      title: "Partager",
      steps: [
        {
          title: "Envoie le fichier ou le PDF",
          paragraphs: [
            "Pour partager un document que l'autre personne pourra modifier, envoie-lui le fichier `.saac` : elle l'ouvrira avec **Charger** et le verra identique, avec la même police, les mêmes bordures et la même page. Si elle doit seulement l'imprimer, envoie-lui le PDF.",
          ],
        },
      ],
    },
    {
      id: "enllac",
      title: "Ouvrir une séquence depuis un lien",
      paragraphs: [
        "Un lien peut contenir les étapes d'une séquence. En l'ouvrant, SequenciAAC cherche un pictogramme pour chaque étape et crée une nouvelle séquence dans ton document. **Rien n'est enregistré tout seul** : tu la vérifies, tu la modifies si besoin et c'est toi qui l'enregistres.",
      ],
      steps: [
        {
          title: "Comment faire le lien",
          paragraphs: [
            "L'adresse est celle de l'Édition, avec les étapes séparées par une barre verticale (`|`) :",
          ],
          list: [
            "`steps` : les étapes, 20 au maximum, de 60 caractères chacune.",
            "`pictos` (facultatif) : les numéros des pictogrammes d'ARASAAC, séparés par des virgules et dans le même ordre que les étapes. Ils passent avant la recherche.",
            "`title` (facultatif) : le nom de la séquence.",
            "`lang` (facultatif) : la langue des étapes, par exemple `fr`, `es` ou `en`.",
          ],
        },
        {
          title: "Exemples",
          paragraphs: [
            `Routine du matin : ${sequenceLinkMarkdown("fr", morning, "Matin")}`,
            `Se laver les mains : ${sequenceLinkMarkdown("fr", hands)}`,
            "Si une étape n'a aucun pictogramme, sa carte reste blanche et l'application te prévient : clique dessus pour en choisir un. Si le document contient déjà 20 séquences, aucune n'est ajoutée et l'application te prévient aussi.",
          ],
        },
      ],
    },
  ],
  faq: {
    title: "Questions fréquentes",
    questions: [
      {
        question: "Qu'est-ce qu'un fichier .saac ?",
        answer: [
          "C'est le document de SequenciAAC : toutes les séquences, avec leurs pictogrammes et leur style, dans un seul fichier. Il s'ouvre avec **Charger** et il est identique sur n'importe quel ordinateur, tablette ou téléphone. Un `.saacstyle` ne garde qu'un style, pour l'appliquer à d'autres documents.",
        ],
      },
      {
        question: "Faut-il créer un compte ?",
        answer: [
          "Non. Tout fonctionne sans compte, et le travail est enregistré dans le navigateur. Le compte est facultatif et gratuit : il sert à enregistrer les documents dans le nuage et à retrouver les préférences sur tous les appareils.",
        ],
      },
      {
        question: "Est-ce que ça fonctionne sur le téléphone et la tablette ?",
        answer: [
          "Oui. Sur le téléphone, l'Édition et la Vue sont tout en bas, la feuille se voit en entier et les réglages sont dans un panneau en bas de l'écran.",
        ],
      },
      {
        question: "Quelle est la licence des pictogrammes ?",
        answer: [
          "Les pictogrammes sont d'ARASAAC, de Sergio Palao, sous licence Creative Commons BY-NC-SA : on peut les utiliser et les partager sans but lucratif, en citant leur auteur et leur origine, et sous la même licence.",
        ],
      },
      {
        question: "Combien ça coûte ?",
        answer: ["Rien. SequenciAAC est gratuite."],
      },
    ],
  },
  ui: {
    skipLink: "Aller au contenu",
    openApp: "Ouvrir SequenciAAC",
    news: "Nouveautés",
    help: "Aide",
    languages: "Langue",
    contents: "Sur cette page",
    attribution:
      "Pictogrammes : Sergio Palao. Origine : [ARASAAC](https://arasaac.org), Gouvernement d'Aragon. Licence : CC BY-NC-SA.",
    otherLanguages: "Cette aide existe aussi en :",
  },
};

export default fr;
