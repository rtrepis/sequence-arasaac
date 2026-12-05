import { useIntl } from "react-intl";
import { useAppSelector } from "@/app/hooks";
import { retouchedCountOf } from "@features/sequence/store/sequenceStyleThunks";
import { namedStyleOf } from "@features/sequence/style/namedStyle";
import galleryMessages from "@features/sequence/components/StyleGallery/StyleGallery.lang";
import freeLayoutMessages from "@features/free-layout/components/FreeLayoutPages/FreeLayoutPages.lang";
import messages from "@features/sequence/components/SequenceHeader/SequenceHeader.lang";

interface SequenceStyleInfo {
  /** El nom de la seqüència, o «Seqüència _N_» */
  name: string;
  /** El nom de l'estil, o «Personalitzat» si algun pictograma té retocs */
  shownStyleName: string;
  /** Algun pictograma té retocs */
  customized: boolean;
  /** «Estil: _nom_», i amb retocs, l'ajuda que diu l'estil de base (D25) */
  styleLabel: string;
}

/**
 * El nom d'una seqüència i el del seu estil, com els diuen la capçalera
 * (`SequenceHeader`) i el «⋯» del menú lateral (`SequenceActionsMenu`): una
 * sola manera de dir-ho (fonament 03, §6).
 */
const useSequenceStyleInfo = (sequenceKey: number): SequenceStyleInfo => {
  const intl = useIntl();
  const savedName = useAppSelector(
    (state) => state.document.sequenceNames?.[sequenceKey],
  );
  const styleName = useAppSelector((state) => {
    const named = namedStyleOf(
      state.document.styles,
      state.document.sequenceStyleIds?.[sequenceKey],
    );
    return named?.name ?? state.document.styleName;
  });
  const retouched = useAppSelector((state) =>
    retouchedCountOf(state.document, sequenceKey),
  );

  const name =
    savedName?.trim() ||
    intl.formatMessage(freeLayoutMessages.sequenceName, {
      number: sequenceKey + 1,
    });
  // L'estil del document d'un document d'abans pot no tenir nom
  const baseStyleName =
    styleName ?? intl.formatMessage(galleryMessages.documentStyle);
  const customized = retouched > 0;
  const shownStyleName = customized
    ? intl.formatMessage(messages.customized)
    : baseStyleName;
  const styleLabel = customized
    ? `${intl.formatMessage(messages.styleLabel, { name: shownStyleName })}. ${intl.formatMessage(
        messages.customizedHelp,
        { name: baseStyleName, count: retouched },
      )}`
    : intl.formatMessage(messages.styleLabel, { name: shownStyleName });

  return { name, shownStyleName, customized, styleLabel };
};

export default useSequenceStyleInfo;
