// Esquemes Zod per validar els cossos de les peticions de user-settings
import { z } from "zod";
import type {
  TextLevelId,
  TextPerson,
  TextTense,
  TextVariety,
} from "@sequence-arasaac/shared-types";
import { defaultSettingsZodSchema } from "../../shared/zodSchemas";
import { MAX_IMAGE_DATA_URL_LENGTH } from "../../shared/imageAssets";

const viewSettingsZodSchema = z.object({
  sizePict: z.number(),
  pictSpaceBetween: z.number(),
  sequenceSpaceBetween: z.number(),
  alignmentH: z.enum(["left", "center", "right"]),
  alignmentV: z.enum(["top", "center", "bottom"]),
  direction: z.enum(["row", "column"]),
  pageSize: z.enum(["A4", "A3", "LETTER", "TABLOID", "FULLSCREEN"]),
  orientation: z.enum(["landscape", "portrait"]),
  author: z.string(),
  // Opcional: el que ja hi ha desat no la porta, i sense valor vol dir que sí
  licence: z.boolean().optional(),
  // Opcional: el que ja hi ha desat no la porta, i sense valor vol dir simple
  disposition: z.enum(["auto", "columns", "rows", "free"]).optional(),
});

// El nivell del text per defecte (vegeu packages/shared-types/src/textLevel.ts).
// Les llistes es repeteixen aquí perquè l'API no carrega el paquet del motor;
// `satisfies` comprova que no se'n surten dels tipus compartits
const textLevelZodSchema = z.object({
  level: z.enum(["N0", "N1", "N2", "N3", "N4", "N5"] as const satisfies readonly TextLevelId[]),
  person: z.enum(["1s", "2s", "3s"] as const satisfies readonly TextPerson[]).optional(),
  tense: z
    .enum(["present", "perfet", "perifrastic", "futur"] as const satisfies readonly TextTense[])
    .optional(),
  variety: z
    .enum(["central", "valencia", "balear"] as const satisfies readonly TextVariety[])
    .optional(),
});

const wordProfileZodSchema = z.object({
  word: z.string().min(1),
  overrides: z.object({
    skin: z.enum(["asian", "aztec", "black", "mulatto", "white"]).optional(),
    hair: z.enum(["black", "blonde", "brown", "darkBrown", "gray", "darkGray", "red"]).optional(),
    color: z.boolean().optional(),
    fitzgerald: z.string().optional(),
  }),
  selectedId: z.number().optional(),
  customImageUrl: z.string().max(MAX_IMAGE_DATA_URL_LENGTH).optional(),
});

export const updateUiSettingsSchema = z.object({
  lang: z.object({
    app: z.enum(["ca", "en", "es", "fr", "it"]),
    search: z.string().min(1),
  }),
  theme: z.enum(["light", "dark", "system"]),
  viewSettings: viewSettingsZodSchema.optional(),
  defaultSettings: defaultSettingsZodSchema,
  wordProfiles: z.array(wordProfileZodSchema).optional(),
  imageQuality: z.enum(["print", "standard", "compact"]).optional(),
  searchOrder: z
    .enum(["arasaac", "schematic-first", "schematic-last"])
    .optional(),
  // `null`: cap nivell. Sense el camp (clients d'abans), no es toca
  defaultTextLevel: textLevelZodSchema.nullable().optional(),
});

export type UpdateUiSettingsInput = z.infer<typeof updateUiSettingsSchema>;

// Esborrat d'una imatge del compte. El publicId identifica la imatge a
// Cloudinary; que sigui d'aquest usuari es comprova al servei, mai aquí: el cos
// de la petició no és cap prova de propietat.
export const deleteAssetSchema = z.object({
  publicId: z.string().min(1).max(300),
});

export type DeleteAssetInput = z.infer<typeof deleteAssetSchema>;

// Canvi de mida d'una imatge del compte: la imatge nova arriba ja reduïda pel
// client, en base64. El sostre de llargada només atura l'absurd; el pes de
// veritat el comprova `uploadBase64Image` amb MAX_IMAGE_BYTES, que és el que fa
// que «una imatge» vulgui dir un pes concret.
export const replaceAssetSchema = z.object({
  publicId: z.string().min(1).max(300),
  image: z.string().max(MAX_IMAGE_DATA_URL_LENGTH),
});

export type ReplaceAssetInput = z.infer<typeof replaceAssetSchema>;
