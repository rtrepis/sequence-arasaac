// Estat de la interfície de l'estil del document: el bàner que surt en obrir un
// document, el snackbar amb «Desfés» de l'últim canvi d'estil, la petició
// d'obrir el panell «Estil del document» i el fitxer d'estil pendent de decidir
// què se'n fa.
//
// Viu a Redux i no en un component perquè el fan servir llocs que no comparteixen
// pare: el menú lateral (obrir un fitxer), la pàgina de vista, el panell de
// configuració i el bàner mateix, que va al layout.
import { AnyAction, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { SequenceStyle } from "@/types/document";
import { DefaultSettings } from "@/types/ui";
import {
  applyDocumentStyleActionCreator,
  DocumentStyleSnapshot,
  pictStyleAppliedToAllActionCreator,
  updatePictSequenceActionCreator,
  sequencePictogramsReplacedActionCreator,
  restoreDocumentStyleActionCreator,
  takeDocumentStyleSnapshot,
} from "./documentSlice";
import type { AppThunk } from "@/app/store";
import {
  selectActiveSequenceStyle,
  selectDocumentStyle,
  selectUserDefaultStyle,
} from "@features/sequence/style/styleSelectors";
import { pictStyleOf, stylesEqual } from "@features/sequence/style/styleModel";
import { resetPictogramStyle } from "@features/sequence/style/pictogramStyle";
import { mergeDeep } from "@features/sequence/saac/cascade";

/**
 * D'on ve el canvi d'estil que es pot desfer: l'estil per defecte, un fitxer,
 * «Aplica a tots», «Restableix» d'un pictograma, o reduir la lletra perquè el
 * text hi càpiga (d'un pictograma, de tot el document o de l'estil de la
 * seqüència, B28 i B43).
 */
export type StyleChangeSource =
  | "applyAll"
  | "reset"
  | "resetSequence"
  | "fitTextPictogram"
  | "fitTextDocument"
  | "fitTextSequence"
  | "sequenceStyle"
  | "blockStyle"
  | "sequenceRetouchesRemoved"
  // El nivell del text d'una seqüència: no és estil, però es desfà igual
  | "sequenceTextLevel"
  | FreeLayoutChangeSource;

/**
 * Els canvis de la disposició lliure que substitueixen feina i, per tant, es
 * poden desfer amb el mateix snackbar (ADR-005): tornar a la disposició
 * automàtica, aplicar una plantilla o afegir seqüències (que tornen a
 * repartir la pàgina), esborrar una pàgina, treure una seqüència d'una pàgina
 * i deixar de posar-ne una a totes les pàgines.
 */
export type FreeLayoutChangeSource =
  | "layoutTemplate"
  | "layoutAddSequences"
  | "layoutRemoveSheet"
  | "layoutRemovePlacement"
  | "layoutUncommon"
  | "adaptScreen";

/**
 * Bàner d'estat del document que s'acaba d'obrir: és estat, no confirmació, i
 * per això és un bàner i no un snackbar (`docs/estandards/feedback-i-accions.md`).
 */
export interface StyleNotice {
  /** Té un estil diferent de l'estil per defecte de qui l'obre */
  ownStyle: boolean;
  /** És d'una versió anterior i s'ha adaptat al format v3 */
  legacy?: boolean;
  /** No portava estil propi (o sencer): hi va el de qui l'obre */
  withoutStyle?: boolean;
  /** És d'una versió més nova de l'app */
  newerVersion?: boolean;
  /** Fonts que demana i aquest dispositiu no té */
  unavailableFonts: string[];
  /**
   * Document a què es refereix: si se n'obre o se'n comença un altre, el bàner
   * ja no hi té res a dir i deixa de mostrar-se.
   */
  documentId: string;
}

interface StyleUndo {
  /** Com era el document abans del canvi */
  before: DocumentStyleSnapshot;
  /**
   * Com ha quedat just després. Són les mateixes referències que hi ha a
   * l'store: mentre coincideixin, ningú no ha tocat el document des del canvi i
   * desfer-lo no s'endú cap altra feina.
   */
  after: DocumentStyleSnapshot;
}

/**
 * El que diu el snackbar en triar l'estil d'una seqüència o d'un bloc (pla dels
 * estils, D3 i D15): quin estil, quants pictogrames conserven els seus retocs
 * (amb «Treu els retocs») i, per a una seqüència, quants blocs tenen un altre
 * estil i no han canviat.
 */
export interface StyleChoiceDetails {
  sequenceKey: number;
  /** El nom de l'estil triat, tal com el veu l'usuari */
  styleName: string;
  /**
   * S'ha triat la primera opció de la galeria: la seqüència torna a l'estil
   * del document, o el bloc al de la seqüència
   */
  toBase: boolean;
  /** Pictogrames de la seqüència amb retocs propis */
  retouched: number;
  /** Blocs de la seqüència amb un estil reassignat */
  unchangedBlocks: number;
  /** El bloc és comú: el canvi es veu a totes les pàgines (Q3) */
  common?: boolean;
}

/** Confirmació del canvi d'estil que s'acaba de fer, amb «Desfés». */
export interface StyleUndoSnackbar {
  source: StyleChangeSource;
  /** Cada canvi n'obre un de nou, encara que el text sigui el mateix */
  id: number;
  /** Només en triar l'estil d'una seqüència */
  details?: StyleChoiceDetails;
}

export interface StyleUiState {
  notice: StyleNotice | null;
  undo: StyleUndo | null;
  undoSnackbar: StyleUndoSnackbar | null;
  /**
   * El diàleg de configuració és obert. Mentre ho és, el snackbar de desfer
   * es pinta a dins del panell i no al layout: el diàleg atrapa el focus, i un
   * snackbar de fora no s'hi podria fer servir amb el teclat.
   */
  settingsDialogOpen: boolean;
  /** Fitxer d'estil obert sense cap document: es pregunta si es vol per defecte */
  pendingDefaultStyle: SequenceStyle | null;
}

const initialState: StyleUiState = {
  notice: null,
  undo: null,
  undoSnackbar: null,
  settingsDialogOpen: false,
  pendingDefaultStyle: null,
};

const styleSlice = createSlice({
  name: "style",
  initialState,
  reducers: {
    styleNoticeShown: (state, action: PayloadAction<StyleNotice>) => {
      state.notice = action.payload;
    },
    styleNoticeClosed: (state) => {
      state.notice = null;
    },
    // La comprovació de fonts és asíncrona i arriba després del bàner
    styleNoticeFontsChecked: (
      state,
      action: PayloadAction<{ documentId: string; unavailableFonts: string[] }>,
    ) => {
      const { notice } = state;
      if (notice?.documentId === action.payload.documentId)
        notice.unavailableFonts = action.payload.unavailableFonts;
    },
    styleUndoRecorded: (state, action: PayloadAction<StyleUndo | null>) => {
      state.undo = action.payload;
    },
    styleUndoSnackbarShown: {
      reducer: (
        state,
        action: PayloadAction<{
          source: StyleChangeSource;
          details?: StyleChoiceDetails;
        }>,
      ) => {
        state.undoSnackbar = {
          source: action.payload.source,
          id: (state.undoSnackbar?.id ?? 0) + 1,
          ...(action.payload.details && { details: action.payload.details }),
        };
      },
      prepare: (source: StyleChangeSource, details?: StyleChoiceDetails) => ({
        payload: { source, ...(details && { details }) },
      }),
    },
    styleUndoSnackbarClosed: (state) => {
      state.undoSnackbar = null;
    },
    settingsDialogOpenChanged: (state, action: PayloadAction<boolean>) => {
      state.settingsDialogOpen = action.payload;
    },
    pendingDefaultStyleSet: (
      state,
      action: PayloadAction<SequenceStyle | null>,
    ) => {
      state.pendingDefaultStyle = action.payload;
    },
  },
});

export const styleReducer = styleSlice.reducer;

export const {
  styleNoticeShown: styleNoticeShownActionCreator,
  styleNoticeClosed: styleNoticeClosedActionCreator,
  styleNoticeFontsChecked: styleNoticeFontsCheckedActionCreator,
  styleUndoRecorded: styleUndoRecordedActionCreator,
  styleUndoSnackbarShown: styleUndoSnackbarShownActionCreator,
  styleUndoSnackbarClosed: styleUndoSnackbarClosedActionCreator,
  settingsDialogOpenChanged: settingsDialogOpenChangedActionCreator,
  pendingDefaultStyleSet: pendingDefaultStyleSetActionCreator,
} = styleSlice.actions;

const sameSnapshot = (
  a: DocumentStyleSnapshot,
  b: DocumentStyleSnapshot,
): boolean =>
  a.content === b.content &&
  a.viewSettings === b.viewSettings &&
  a.defaultSettings === b.defaultSettings &&
  a.styleView === b.styleView &&
  a.fitzgeraldColors === b.fitzgeraldColors &&
  a.pages === b.pages &&
  a.styles === b.styles &&
  a.sequenceStyleIds === b.sequenceStyleIds &&
  a.sequenceNames === b.sequenceNames &&
  a.sequenceTextLevels === b.sequenceTextLevels &&
  // La pàgina del document només compta si la instantània la porta
  (!("layout" in a) || a.layout === b.layout);

/**
 * Fa un canvi d'estil del document i el deixa a punt de desfer amb un snackbar
 * («Desfés»). És el desfer que ja existia per als canvis d'estil, i el fan
 * servir també «Aplica a tots» i «Restableix» (ADR-003, decisió 12).
 */
export const undoableStyleChangeThunk =
  (
    change: () => AnyAction,
    source: StyleChangeSource,
    details?: StyleChoiceDetails,
  ): AppThunk =>
  (dispatch, getState) => {
    const before = takeDocumentStyleSnapshot(getState().document);

    dispatch(change());

    const after = takeDocumentStyleSnapshot(getState().document);
    dispatch(styleUndoRecordedActionCreator({ before, after }));
    dispatch(styleUndoSnackbarShownActionCreator(source, details));
  };

/**
 * Aplica un estil al document obert amb la regla dels retocs, i deixa el canvi
 * a punt de desfer amb un snackbar. No toca cap fitxer: el document queda amb
 * canvis sense desar, com qualsevol altra edició.
 */
export const changeDocumentStyleThunk =
  (style: SequenceStyle, source: StyleChangeSource): AppThunk =>
  (dispatch, getState) => {
    const from = selectDocumentStyle(getState());
    dispatch(
      undoableStyleChangeThunk(
        () => applyDocumentStyleActionCreator({ from, to: style }),
        source,
      ),
    );
  };

/**
 * «Aplica a tots»: el valor passa a l'estil del document i deixa de ser un
 * retoc a tots els pictogrames. Es pot desfer.
 */
export const applyToAllPictogramsThunk =
  (patch: {
    pictApiAra?: Partial<DefaultSettings["pictApiAra"]>;
    pictSequence?: Partial<DefaultSettings["pictSequence"]>;
  }): AppThunk =>
  (dispatch, getState) => {
    const base = pictStyleOf(selectDocumentStyle(getState()));
    dispatch(
      undoableStyleChangeThunk(
        () => pictStyleAppliedToAllActionCreator({ patch, base }),
        "applyAll",
      ),
    );
  };

/**
 * «Restableix l'estil» des del menú contextual de la graella: fora del
 * formulari d'edició, s'aplica al document al moment, amb Desfés. Dins del
 * formulari, restablir és una edició més i es desa en tancar-lo.
 */
export const resetPictogramStyleThunk =
  (indexSequence: number): AppThunk =>
  (dispatch, getState) => {
    const state = getState();
    const pictogram = state.document.content[state.document.activeSAAC]?.find(
      (pict) => pict.indexSequence === indexSequence,
    );
    if (!pictogram) return;
    const reset = resetPictogramStyle(pictogram);
    dispatch(
      undoableStyleChangeThunk(
        () => updatePictSequenceActionCreator(reset),
        "reset",
      ),
    );
  };

/**
 * «Restableix els pictogrames d'aquesta seqüència» (B35), al menú «⋯» d'un
 * bloc: treu els retocs de tots els pictogrames de la seqüència, com
 * «Restableix» a cadascun. Els retocs són de la seqüència, no del bloc: canvia
 * tots els blocs on surt, i el missatge ho diu. La categoria es queda. Es pot
 * desfer.
 */
export const resetSequencePictogramsThunk =
  (sequenceKey: number): AppThunk =>
  (dispatch, getState) => {
    const state = getState();
    const pictograms = state.document.content[sequenceKey];
    if (!pictograms) return;
    dispatch(
      undoableStyleChangeThunk(
        () =>
          sequencePictogramsReplacedActionCreator({
            key: sequenceKey,
            pictograms: pictograms.map(resetPictogramStyle),
          }),
        "resetSequence",
      ),
    );
  };

/**
 * Redueix la lletra d'un sol pictograma perquè el text hi càpiga (B28). És un
 * retoc del pictograma, com qualsevol altre: l'encén com a personalitzat i
 * «Restableix» el treu. Es pot desfer.
 */
export const fitPictogramTextThunk =
  (indexSequence: number, size: number): AppThunk =>
  (dispatch, getState) => {
    const state = getState();
    const pictogram = state.document.content[state.document.activeSAAC]?.find(
      (pict) => pict.indexSequence === indexSequence,
    );
    if (!pictogram) return;
    // La de la seqüència del pictograma, que és la que hereta
    const sequenceFont = selectActiveSequenceStyle(state).pictSequence.font;
    // La lletra resolta, perquè el retoc no perdi la família ni el color
    const font = mergeDeep(sequenceFont, pictogram.settings.font);
    dispatch(
      undoableStyleChangeThunk(
        () =>
          updatePictSequenceActionCreator({
            ...pictogram,
            settings: { ...pictogram.settings, font: { ...font, size } },
          }),
        "fitTextPictogram",
      ),
    );
  };

/**
 * Redueix la lletra de l'estil del document perquè el text hi càpiga i totes
 * les targetes continuïn amb la mateixa mida (B28). És un canvi de l'estil del
 * document: els retocs dels pictogrames es conserven. Es pot desfer.
 */
export const fitDocumentTextThunk =
  (size: number): AppThunk =>
  (dispatch, getState) => {
    const style = selectDocumentStyle(getState());
    dispatch(
      changeDocumentStyleThunk(
        {
          ...style,
          pictSequence: {
            ...style.pictSequence,
            font: { ...style.pictSequence.font, size },
          },
        },
        "fitTextDocument",
      ),
    );
  };

/** Si el document no s'ha tocat des del canvi d'estil, es pot desfer. */
export const selectCanUndoStyle = (state: {
  style: StyleUiState;
  document: Parameters<typeof takeDocumentStyleSnapshot>[0];
}): boolean =>
  state.style.undo !== null &&
  sameSnapshot(state.style.undo.after, {
    ...takeDocumentStyleSnapshot(state.document),
    layout: state.document.layout,
  });

export const undoStyleChangeThunk = (): AppThunk => (dispatch, getState) => {
  const state = getState();
  if (!selectCanUndoStyle(state) || state.style.undo === null) return;

  dispatch(restoreDocumentStyleActionCreator(state.style.undo.before));
  dispatch(styleUndoRecordedActionCreator(null));
  dispatch(styleUndoSnackbarClosedActionCreator());
};

/** L'estil del document obert és diferent de l'estil per defecte? */
export const selectDocumentHasOwnStyle = (
  state: Parameters<typeof selectDocumentStyle>[0],
): boolean =>
  !stylesEqual(selectDocumentStyle(state), selectUserDefaultStyle(state));
