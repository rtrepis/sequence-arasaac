import { useEffect, useRef } from "react";
import { useIntl } from "react-intl";
import { useStore } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@app/hooks";
import type { RootState } from "@app/store";
import { useFeedback } from "@/context/FeedbackContext";
import { langTranslateSearch } from "@/configs/languagesConfigs";
import type { PictSequence } from "@/types/sequence";
import type { PictogramSearchOrder } from "@/types/ui";
import {
  changeActiveSAACActionCreator,
  sequencePictogramsReplacedActionCreator,
  sequenceRenamedActionCreator,
} from "@features/sequence/store/documentSlice";
import { addNewSequenceThunk } from "@features/free-layout/store/freeLayoutThunks";
import { MAX_SEQUENCES } from "@features/sequence/hooks/useAddSequence";
import addSequenceMessages from "@features/sequence/hooks/useAddSequence.lang";
import { newSaacId } from "@features/sequence/saac/serialize";
import { isPristineDocument } from "@features/sequence/utils/isPristineDocument";
import {
  MAX_SEQUENCE_LINK_STEPS,
  SequenceLinkStep,
  hasSequenceLink,
  parseSequenceLink,
  withoutSequenceLink,
} from "@features/sequence/utils/sequenceLink";
import {
  extractPictCategory,
  extractPictVariants,
  fetchPictogramData,
  orderBySchematic,
  searchPictogramByWord,
} from "../api/arasaacClient";
import { trackEvent } from "@shared/analytics/analytics";
import messages from "./useSequenceLink.lang";

type LinkPictogram = PictSequence["img"];

interface ArasaacResult {
  _id: number;
  keywords?: { keyword?: string }[];
}

const isArasaacResult = (value: unknown): value is ArasaacResult =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { _id?: unknown })._id === "number";

// Una cerca que no troba res: ARASAAC hi respon amb un 404, i aquí és una llista buida
const searchOrEmpty = async (
  text: string,
  locale: string,
  extended: boolean,
): Promise<ArasaacResult[]> => {
  try {
    // El text va dins del camí de l'adreça: una barra o un interrogant el trencarien
    const data = await searchPictogramByWord(
      encodeURIComponent(text),
      locale,
      extended,
    );
    return Array.isArray(data) ? data.filter(isArasaacResult) : [];
  } catch {
    return [];
  }
};

/**
 * El pictograma d'un pas: el de l'identificador, si l'enllaç en porta un i
 * existeix; si no, el primer de la cerca (la precisa d'ARASAAC, i si no en
 * troba cap, l'àmplia). Sense cap resultat, una targeta en blanc amb el text
 * del pas, que es tria tocant-la, com la de la cerca màgica.
 */
const findPictogram = async (
  step: SequenceLinkStep,
  locale: string,
  order: PictogramSearchOrder,
): Promise<{ img: LinkPictogram; found: boolean }> => {
  if (step.pictogramId !== undefined) {
    try {
      const data: unknown = await fetchPictogramData(step.pictogramId, locale);
      if (isArasaacResult(data)) {
        return {
          found: true,
          img: {
            searched: {
              word: step.text || (data.keywords?.[0]?.keyword ?? ""),
              bestIdPicts: [data._id],
            },
            selectedId: data._id,
            settings: {},
            variants: extractPictVariants(data),
            category: extractPictCategory(data),
          },
        };
      }
    } catch {
      // Un identificador que no existeix: es busca pel text, com si no n'hi hagués
    }
  }

  let raw: ArasaacResult[] = [];
  if (step.text !== "") {
    raw = await searchOrEmpty(step.text, locale, false);
    if (raw.length === 0) raw = await searchOrEmpty(step.text, locale, true);
  }
  const results = orderBySchematic(raw, order);

  if (results.length === 0)
    return {
      found: false,
      img: {
        searched: { word: step.text, bestIdPicts: [0] },
        selectedId: 0,
        settings: {},
        category: "none",
      },
    };

  return {
    found: true,
    img: {
      searched: {
        word: step.text,
        bestIdPicts: results.map((result) => result._id),
      },
      selectedId: results[0]._id,
      settings: {},
      variants: extractPictVariants(results[0]),
      category: extractPictCategory(results[0]),
    },
  };
};

/**
 * L'enllaç «frase → seqüència» (`docs/estudis/ESTUDI-seo-noticies.md`): si
 * l'adreça de l'edició porta `?steps=` (o `?pictos=`), en fa una seqüència.
 *
 * - **No desa res.** La seqüència va al document obert, com si s'hagués fet a
 *   mà, i qui la vol guardar la desa.
 * - **No trepitja cap feina.** Si el document és buit, s'omple la primera
 *   seqüència; si no, se n'hi afegeix una de nova, amb el mateix límit que el
 *   botó «+» (`useAddSequence`).
 * - Espera que s'hagi restaurat l'esborrany: si no, la restauració el
 *   sobreescriuria un instant després.
 * - Treu els paràmetres de l'adreça en llegir-los, perquè recarregar la pàgina
 *   no la torni a afegir.
 * - Acaba sempre amb un missatge (un `Alert`, que els lectors de pantalla
 *   anuncien), també quan algun pas no té pictograma.
 */
const useSequenceLink = (): void => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const location = useLocation();
  const navigate = useNavigate();
  const { showProgress, updateProgress, hideProgress, showSnackbar } =
    useFeedback();
  const settled = useAppSelector(
    (state) => state.documentStatus.draftRestoreSettled,
  );
  const handledRef = useRef(false);

  useEffect(() => {
    if (!settled || handledRef.current) return;
    const search = new URLSearchParams(location.search);
    if (!hasSequenceLink(search)) return;
    handledRef.current = true;

    navigate(
      {
        pathname: location.pathname,
        search: withoutSequenceLink(search),
        hash: location.hash,
      },
      { replace: true },
    );

    const link = parseSequenceLink(search);
    if (link === null) {
      showSnackbar({
        message: intl.formatMessage(messages.empty),
        severity: "warning",
      });
      return;
    }

    // Si l'espai de la seqüència nova no hi és, no cal ni buscar
    const limitReached = (state: RootState): boolean =>
      !isPristineDocument(state.document) &&
      Object.keys(state.document.content).length >= MAX_SEQUENCES;
    const warnLimit = (): void =>
      showSnackbar({
        message: intl.formatMessage(addSequenceMessages.limitReached, {
          max: MAX_SEQUENCES,
        }),
        severity: "warning",
      });
    if (limitReached(store.getState())) {
      warnLimit();
      return;
    }

    const { ui } = store.getState();
    // L'idioma de l'enllaç, si ARASAAC el té; si no, el de cerca de l'usuari.
    // Només per a aquesta cerca: les preferències no es toquen
    const locale =
      link.lang !== undefined &&
      (langTranslateSearch as readonly string[]).includes(link.lang)
        ? link.lang
        : ui.lang.search;

    void (async () => {
      let done = 0;
      showProgress({
        current: 0,
        total: link.steps.length,
        message: intl.formatMessage(messages.loading),
      });
      const found = await Promise.all(
        link.steps.map(async (step) => {
          const result = await findPictogram(step, locale, ui.searchOrder);
          done += 1;
          updateProgress(done);
          return result;
        }),
      );
      hideProgress();

      // Mentre es buscava, potser s'ha obert un altre document
      const state = store.getState();
      if (limitReached(state)) {
        warnLimit();
        return;
      }
      const pristine = isPristineDocument(state.document);
      const key = pristine
        ? state.document.activeSAAC
        : Object.keys(state.document.content).length;
      if (!pristine) dispatch(addNewSequenceThunk(key));

      const pictograms: PictSequence[] = found.map(({ img }, index) => ({
        id: newSaacId("p"),
        indexSequence: index,
        img,
        settings: {},
        cross: false,
      }));
      dispatch(sequencePictogramsReplacedActionCreator({ key, pictograms }));
      if (link.title !== undefined)
        dispatch(sequenceRenamedActionCreator({ key, name: link.title }));
      dispatch(changeActiveSAACActionCreator(key));

      // Cap text de l'enllaç a l'analítica: només si cada pas ha trobat
      // pictograma i quantes seqüències té ara el document
      found.forEach(({ found: hasPictogram }) =>
        trackEvent("pictogram_search", {
          origin: "link",
          result: hasPictogram ? "arasaac" : "not_found",
        }),
      );
      trackEvent("sequence_add", {
        method: "link",
        sequence_count: Object.keys(store.getState().document.content).length,
      });

      const missing = link.steps
        .filter((_, index) => !found[index].found)
        .map((step) => step.text)
        .filter((text) => text !== "");
      const parts = [
        intl.formatMessage(messages.created, { count: pictograms.length }),
        ...(missing.length > 0
          ? [
              intl.formatMessage(messages.notFound, {
                steps: missing.join(", "),
              }),
            ]
          : []),
        ...(link.truncated
          ? [
              intl.formatMessage(messages.truncated, {
                max: MAX_SEQUENCE_LINK_STEPS,
              }),
            ]
          : []),
      ];
      showSnackbar({
        message: parts.join(" "),
        severity: missing.length > 0 || link.truncated ? "warning" : "success",
        // Prou temps per llegir-ho tot
        duration: 10000,
      });
    })();
  }, [
    settled,
    location,
    navigate,
    intl,
    store,
    dispatch,
    showProgress,
    updateProgress,
    hideProgress,
    showSnackbar,
  ]);
};

export default useSequenceLink;
