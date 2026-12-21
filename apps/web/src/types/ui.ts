import { Border, Font, Hair, Skin, TextPosition } from "./sequence";
import type { TextLevel } from "@sequence-arasaac/shared-types";
import { PageSize, PageOrientation } from "@features/print/utils/pageFormat";
import { WordProfile } from "@features/word-profile/model/WordProfile";
import type {
  ImageQuality,
  PictogramSearchOrder,
  QuotaLimits,
  UserRole,
  UserUsage,
} from "@sequence-arasaac/shared-types";

export type { ImageQuality, PictogramSearchOrder, QuotaLimits, UserUsage };

export type UserTier = "free";

export type { PageSize, PageOrientation };

export type LangsApp = "ca" | "en" | "es" | "fr" | "it";

export type SettingsTab = "user" | "pictograms" | "view" | "vocabulary";

export type ThemeMode = "light" | "dark" | "system";

export interface Ui {
  lang: { app: LangsApp; search: string; keywords: string[] };
  theme: ThemeMode;
  viewSettings: ViewSettings;
  /**
   * `viewSettings` ve de l'esborrany d'aquesta sessió i no de les preferències
   * desades. Serveix perquè les preferències que arriben més tard —les del
   * compte, que amb el servidor adormit poden trigar un minut— no reescriguin
   * el format amb què s'estava treballant.
   */
  viewSettingsFromSession: boolean;
  defaultSettings: DefaultSettings;
  settingsActiveTab: SettingsTab;
  wordProfiles: WordProfile[];
  /** Qualitat amb què es codifiquen les imatges que puja l'usuari. */
  imageQuality: ImageQuality;
  /** Quins pictogrames surten primer en cercar: esquemàtics o no. */
  searchOrder: PictogramSearchOrder;
  /**
   * El nivell del text que reben les seqüències noves (una còpia). `null`:
   * cap, la paraula d'ARASAAC tal com és
   */
  defaultTextLevel: TextLevel | null;
  tier: UserTier;
}

/**
 * Configuració de l'usuari tal com viatja amb el backend (`GET`/`PUT /user/ui-settings`)
 * i tal com es desa al navegador quan no hi ha sessió.
 *
 * No és `Ui`: aquí no hi ha ni les paraules clau de la cerca ni el tab actiu del modal,
 * que són estat de la pantalla i no preferències de ningú. Els camps de compte
 * (`tier`, `emailVerified`, `role`) només arriben del servidor; el client no els envia.
 */
export interface UserUiSettings {
  lang: { app: LangsApp; search: string };
  theme: ThemeMode;
  viewSettings?: ViewSettings;
  defaultSettings: DefaultSettings;
  wordProfiles?: WordProfile[];
  imageQuality?: ImageQuality;
  searchOrder?: PictogramSearchOrder;
  /** `null`: cap nivell. Sense el camp (configuració d'abans), cap */
  defaultTextLevel?: TextLevel | null;
  tier?: UserTier;
  emailVerified?: boolean;
  role?: UserRole;
  // Consum i límits del compte: només arriben del servidor, com tier o role
  usage?: UserUsage;
  limits?: QuotaLimits;
}

export type SequenceDirection = "row" | "column";

/**
 * Com van els blocs d'una pàgina: simple (les seqüències una darrere l'altra,
 * `auto`) o en blocs repartits en columnes, en files o lliures.
 */
export type PageDisposition = "auto" | "columns" | "rows" | "free";

export interface ViewSettings {
  sizePict: number;
  pictSpaceBetween: number;
  sequenceSpaceBetween: number;
  alignmentH: "left" | "center" | "right";
  alignmentV: "top" | "center" | "bottom";
  direction: SequenceDirection;
  pageSize: PageSize;
  orientation: PageOrientation;
  author: string;
  /**
   * Si el peu del full ha de dur la frase de llicència dels pictogrames.
   * Opcional a propòsit: el que ja estigui desat —al navegador o al compte— no
   * la porta, i **sense valor vol dir que sí**. Amb autor hi va sempre: qui
   * signa la seqüència ha de dir també d'on són els pictogrames.
   */
  licence?: boolean;
  /**
   * La disposició de la primera pàgina d'un document nou i de les pàgines
   * que s'hi afegeixen: simple, columnes, files o lliure. Opcional a propòsit:
   * el que ja està desat no la porta, i **sense valor vol dir simple**.
   */
  disposition?: PageDisposition;
}

export interface DefaultSettings {
  pictSequence: DefaultSettingsPictSequence;
  pictApiAra: DefaultSettingsPictAra;
}

interface DefaultSettingsPictAra {
  hair: Hair;
  skin: Skin;
  fitzgerald: string;
  color: boolean;
}
export interface DefaultSettingsPictSequence {
  numbered: boolean;
  textPosition: TextPosition;
  font: Font;
  numberFont: Font;
  borderOut: Border;
  borderIn: Border;
}

type MyPartialForEdit<Type> = {
  [Property in keyof Type]?: Type[Property];
};

export type BorderForEdit = MyPartialForEdit<Border>;

export type DefaultSettingsForEdit = MyPartialForEdit<DefaultSettings>;

export type DefaultSettingsPictApiAraForEdit =
  MyPartialForEdit<DefaultSettingsPictAra>;

export type DefaultSettingsPictSequenceForEdit =
  MyPartialForEdit<DefaultSettingsPictSequence>;
