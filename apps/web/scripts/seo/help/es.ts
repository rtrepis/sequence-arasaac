// L'ajuda en castellà. Els noms dels botons són els del catàleg `es.json`.
import { HelpContent, sequenceLinkMarkdown } from "./types";

const morning = ["Despertarse", "Lavarse la cara", "Vestirse", "Desayunar"];
const hands = ["Lavarse las manos", "Secarse"];

const es: HelpContent = {
  title:
    "Ayuda de SequenciAAC: cómo hacer e imprimir secuencias de pictogramas",
  description:
    "Guía paso a paso de SequenciAAC: crea una secuencia de pictogramas de ARASAAC, ordénala, escribe su texto, guárdala, imprímela y compártela. Gratis.",
  intro: [
    "**SequenciAAC** es una aplicación web gratuita para hacer **secuencias visuales con pictogramas de ARASAAC**: rutinas, pasos de una tarea, agendas o anticipaciones. Está pensada para la comunicación aumentativa y alternativa (CAA), y la usan maestros, logopedas, terapeutas y familias.",
    "Funciona en el navegador del ordenador, la tableta o el móvil, sin instalar nada y **sin cuenta**. El trabajo se guarda solo en el navegador, y un documento se puede descargar en un archivo `.saac` para abrirlo en otro dispositivo.",
  ],
  quickStart: {
    title: "En cinco pasos",
    steps: [
      "Abre la **Edición** desde la portada, con el botón **Iniciar**.",
      "Escribe en la **Búsqueda mágica** los pasos separados por comas y pulsa Intro: cada paso se convierte en un pictograma.",
      "Arrastra los pictogramas para ordenarlos y haz clic en la palabra de debajo para cambiar su texto.",
      "Pasa a la **Vista** para elegir el tamaño de los pictogramas y la página.",
      "Imprímela, descárgala en PDF o guarda el documento con **Descargar**.",
    ],
  },
  sections: [
    {
      id: "crear",
      title: "Crear una secuencia",
      paragraphs: [
        "Un **documento** puede tener varias **secuencias**, por ejemplo «Mañana», «Patio» y «Piscina». Cada secuencia es una fila de pictogramas que se lee en orden.",
      ],
      steps: [
        {
          title: "Abre la Edición",
          paragraphs: [
            "En la portada, pulsa **Iniciar**. A la izquierda está el menú, con **Edición** y **Vista**, el documento (**Documento nuevo**, **Descargar** y **Cargar**) y las secuencias del documento. Arriba, el nombre de la secuencia: tócalo para cambiarlo.",
          ],
          image: {
            src: "/img/news/new-layout/{locale}/edicio.png",
            altId: "news.new-layout.step1.alt",
          },
        },
        {
          title: "Añade una secuencia",
          paragraphs: [
            "El botón **+** de abajo añade un pictograma vacío o una secuencia nueva. Un documento puede tener hasta 20 secuencias.",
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
      title: "Buscar pictogramas",
      steps: [
        {
          title: "La Búsqueda mágica",
          paragraphs: [
            "Escribe en la **Búsqueda mágica** una palabra («desayunar») o varias separadas por comas («lavarse las manos, secarse»). Cada trozo entre comas añade un pictograma de ARASAAC, en el orden en que lo has escrito. Mientras escribes, te sugiere palabras que ARASAAC conoce.",
          ],
        },
        {
          title: "Cambia un pictograma",
          paragraphs: [
            "Haz clic en la imagen de un pictograma para abrir su ventana de edición. Verás los otros pictogramas que ha encontrado la búsqueda, y puedes elegir otro o buscar otra palabra. También cambias el color, la piel, el pelo o los bordes.",
            "Si una palabra no tiene ningún pictograma, la tarjeta queda en blanco con la palabra debajo: haz clic en ella para elegir uno.",
          ],
        },
      ],
    },
    {
      id: "ordenar",
      title: "Reordenar y editar el texto",
      steps: [
        {
          title: "Arrastra para ordenar",
          paragraphs: [
            "Coge un pictograma con el ratón y suéltalo en su nuevo sitio. En la tableta y el móvil, mantenlo pulsado y mueve el dedo. La numeración se actualiza sola.",
            "Si lo mantienes pulsado sin mover el dedo, se abre el menú del pictograma, con **Mover antes** y **Mover después**.",
          ],
          image: {
            src: "/img/news/reorder-pictograms/{locale}/arrossegant.png",
            altId: "news.reorder-pictograms.step1.alt",
          },
        },
        {
          title: "Cambia el texto de la tarjeta",
          paragraphs: [
            "Haz clic en la palabra de debajo del pictograma y escribe otra. Pulsa **Intro** para guardarla o **Esc** para dejarla como estaba. Con el teclado, sitúate sobre la tarjeta y pulsa **F2**.",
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
      title: "Guardar y abrir documentos (.saac)",
      steps: [
        {
          title: "El trabajo se guarda solo en el navegador",
          paragraphs: [
            "Mientras trabajas, el documento se guarda en el navegador: si cierras la pestaña o recargas la página, lo encuentras tal como estaba. El botón de la esquina te dice dónde está guardado el trabajo.",
          ],
        },
        {
          title: "Descarga y carga un archivo .saac",
          paragraphs: [
            "Con **Descargar** guardas el documento entero en un archivo `.saac`: las secuencias, los pictogramas, el estilo de las tarjetas y la página. Con **Cargar** lo abres, en este dispositivo o en otro, y se ve igual.",
          ],
          image: {
            src: "/img/news/documents-everywhere/{locale}/desar.png",
            altId: "news.documents-everywhere.save.alt",
          },
        },
        {
          title: "Con cuenta, en la nube",
          paragraphs: [
            "Si quieres, puedes crear una cuenta gratuita para guardar los documentos en la nube y tener tus preferencias y tu vocabulario en todos los dispositivos. No es obligatorio.",
          ],
        },
      ],
    },
    {
      id: "imprimir",
      title: "Imprimir y descargar el PDF",
      steps: [
        {
          title: "La Vista",
          paragraphs: [
            "En la **Vista** ves la hoja tal como se imprimirá. En la columna de la derecha eliges el tamaño del papel y la orientación, el tamaño de los pictogramas y el espacio entre ellos.",
            "Abajo están **Imprimir** y **Descargar PDF**. La hoja siempre se imprime en blanco, aunque la app esté en modo oscuro. También puedes verla a pantalla completa.",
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
          title: "Envía el archivo o el PDF",
          paragraphs: [
            "Para compartir un documento que la otra persona pueda cambiar, envíale el archivo `.saac`: lo abrirá con **Cargar** y lo verá igual, con la misma letra, bordes y página. Si solo tiene que imprimirlo, envíale el PDF.",
          ],
        },
      ],
    },
    {
      id: "enllac",
      title: "Abrir una secuencia desde un enlace",
      paragraphs: [
        "Un enlace puede llevar los pasos de una secuencia. Al abrirlo, SequenciAAC busca un pictograma para cada paso y hace una secuencia nueva en tu documento. **No se guarda nada solo**: la revisas, la cambias si hace falta y la guardas tú.",
      ],
      steps: [
        {
          title: "Cómo se hace el enlace",
          paragraphs: [
            "La dirección es la de la Edición, con los pasos separados por una barra vertical (`|`):",
          ],
          list: [
            "`steps`: los pasos, como máximo 20, de 60 caracteres cada uno.",
            "`pictos` (opcional): los números de los pictogramas de ARASAAC, separados por comas y en el mismo orden que los pasos. Mandan sobre la búsqueda.",
            "`title` (opcional): el nombre de la secuencia.",
            "`lang` (opcional): el idioma de los pasos, por ejemplo `es`, `ca` o `en`.",
          ],
        },
        {
          title: "Ejemplos",
          paragraphs: [
            `Rutina de la mañana: ${sequenceLinkMarkdown("es", morning, "Mañana")}`,
            `Lavarse las manos: ${sequenceLinkMarkdown("es", hands)}`,
            "Si un paso no tiene ningún pictograma, su tarjeta queda en blanco y la app te avisa: haz clic en ella para elegir uno. Si el documento ya tiene 20 secuencias, no se añade ninguna y también te avisa.",
          ],
        },
      ],
    },
  ],
  faq: {
    title: "Preguntas frecuentes",
    questions: [
      {
        question: "¿Qué es un archivo .saac?",
        answer: [
          "Es el documento de SequenciAAC: todas las secuencias, con sus pictogramas y su estilo, en un solo archivo. Se abre con **Cargar** y se ve igual en cualquier ordenador, tableta o móvil. Un `.saacstyle` solo guarda un estilo, para aplicarlo a otros documentos.",
        ],
      },
      {
        question: "¿Hace falta crear una cuenta?",
        answer: [
          "No. Todo funciona sin cuenta, y el trabajo se guarda en el navegador. La cuenta es opcional y gratuita: sirve para guardar los documentos en la nube y tener las preferencias en todos los dispositivos.",
        ],
      },
      {
        question: "¿Funciona en el móvil y en la tableta?",
        answer: [
          "Sí. En el móvil, la Edición y la Vista están abajo del todo, la hoja se ve entera y los ajustes están en un panel inferior.",
        ],
      },
      {
        question: "¿Qué licencia tienen los pictogramas?",
        answer: [
          "Los pictogramas son de ARASAAC, de Sergio Palao, con licencia Creative Commons BY-NC-SA: se pueden usar y compartir sin ánimo de lucro, citando su autor y su origen, y con la misma licencia.",
        ],
      },
      {
        question: "¿Cuánto cuesta?",
        answer: ["Nada. SequenciAAC es gratuita."],
      },
    ],
  },
  ui: {
    skipLink: "Saltar al contenido",
    openApp: "Abrir SequenciAAC",
    news: "Novedades",
    help: "Ayuda",
    languages: "Idioma",
    contents: "En esta página",
    attribution:
      "Pictogramas: Sergio Palao. Origen: [ARASAAC](https://arasaac.org), Gobierno de Aragón. Licencia: CC BY-NC-SA.",
    otherLanguages: "Esta ayuda también está en:",
  },
};

export default es;
