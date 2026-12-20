// Peces petites del generador de pàgines estàtiques: escapar text, passar el
// Markdown mínim de l'ajuda a HTML i els estils de les pàgines estàtiques.
import {
  appBackgrounds,
  appDividers,
  appPalette,
  printColors,
} from "../../src/style/palette";
import { SITE_URL } from "../../src/configs/siteConfig";

export const escapeHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * El Markdown mínim del contingut (`**negreta**`, `` `codi` ``,
 * `[text](adreça)`) en HTML. Primer s'escapa tot: el contingut no pot portar
 * cap etiqueta pròpia.
 */
export const inlineHtml = (text: string): string =>
  escapeHtml(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

/** El mateix text, sense cap marca: per al JSON-LD */
export const plainText = (text: string): string =>
  text
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1");

/** El text en Markdown, amb les adreces relatives fetes absolutes */
export const inlineMarkdown = (text: string): string =>
  text.replace(/\]\(\//g, `](${SITE_URL}/`);

/** Un bloc `<script type="application/ld+json">`, sense res que el pugui tancar */
export const jsonLd = (data: unknown): string =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(
    /</g,
    "\\u003c",
  )}</script>`;

/**
 * Els estils de les pàgines estàtiques, amb els colors de `palette.ts`. Tot va
 * sota `.static-page`, perquè a les pàgines que després pinta React no toqui
 * res de l'app. Amb JavaScript, el contingut estàtic de la portada i de les
 * notícies no es veu (`.js`): React el substitueix de seguida, i així no
 * parpelleja. L'ajuda no porta l'app, i es veu sempre.
 */
export const staticCss = (hideWithJs: boolean): string => `
${hideWithJs ? ".js .static-page{display:none}" : ""}
.static-page{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:${appPalette.secondary.contrastText};background:${appBackgrounds.light.default};line-height:1.6;margin:0}
.static-page *{box-sizing:border-box}
.static-page a{color:${printColors.text};text-decoration:underline;text-underline-offset:0.15em}
.static-page a:focus-visible{outline:3px solid ${printColors.text};outline-offset:2px}
.static-page .skip{position:absolute;left:-9999px;top:0;background:${appBackgrounds.light.default};padding:0.5em 1em;z-index:1}
.static-page .skip:focus{left:1em;top:1em}
.static-page .band{background:${appPalette.primary.main};color:${appPalette.primary.contrastText};padding:0.75em 1em;display:flex;flex-wrap:wrap;gap:0.5em 1.5em;align-items:center;justify-content:space-between}
.static-page .band a{color:${appPalette.primary.contrastText};font-weight:700}
.static-page .band a:focus-visible{outline-color:${appPalette.primary.contrastText}}
.static-page .brand{display:flex;align-items:center;gap:0.5em;font-size:1.25em;text-decoration:none}
.static-page .band nav ul{display:flex;flex-wrap:wrap;gap:0.5em 1.25em;list-style:none;margin:0;padding:0}
.static-page main{max-width:46em;margin:0 auto;padding:1.5em 1em 3em}
.static-page h1{font-size:2em;line-height:1.2;color:${printColors.text}}
.static-page h2{font-size:1.5em;line-height:1.25;margin-top:2em;color:${printColors.text};border-bottom:1px solid ${appDividers.light};padding-bottom:0.25em}
.static-page h3{font-size:1.15em;margin-top:1.5em;color:${printColors.text}}
.static-page code{background:${appBackgrounds.light.paper};padding:0.1em 0.3em;border-radius:4px;font-size:0.95em;word-break:break-all}
.static-page p a{word-break:break-word}
.static-page figure{margin:1em 0}
.static-page img{max-width:100%;height:auto;border:1px solid ${appDividers.light};border-radius:8px}
.static-page .brand img{border:0;border-radius:0}
.static-page .toc,.static-page .quick{background:${appBackgrounds.light.paper};border-radius:8px;padding:0.5em 1.5em 1em}
.static-page .toc h2,.static-page .quick h2{border:0;margin-top:0.75em}
.static-page .cta{display:inline-block;background:${appPalette.primary.main};color:${appPalette.primary.contrastText};font-weight:700;text-decoration:none;padding:0.6em 1.4em;border-radius:999px;margin:0.5em 0}
.static-page .meta{color:${appPalette.secondary.contrastText};font-size:0.9em}
.static-page footer{border-top:1px solid ${appDividers.light};max-width:46em;margin:0 auto;padding:1em 1em 2em;font-size:0.9em}
`;

/** L'amplada i l'alçada d'un PNG, de la capçalera: perquè la pàgina no salti */
export const pngSize = (
  bytes: Buffer,
): { width: number; height: number } | null => {
  if (bytes.length < 24 || bytes.toString("ascii", 12, 16) !== "IHDR")
    return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
};
