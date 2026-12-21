import React from "react";
import { useAppSelector } from "../../app/hooks";
import PictogramCard from "../../components/PictogramCard/PictogramCard";
import ViewSequencesSettings from "../../components/ViewSequencesSettings/ViewSquenceSettings";
import { ALIGN_H, ALIGN_V } from "../../shared/constants/alignmentMaps";
import { selectSequenceCardDefaults } from "@features/sequence/style/styleSelectors";
import SelectableSequence from "@features/free-layout/components/SelectableSequence";
import ScreenShapeNotice from "@features/free-layout/components/ScreenShapeNotice";
import useEditLayout from "@features/sequence/hooks/useEditLayout";
import { NewViewTour } from "@features/guided-tour";

/**
 * Pàgina de visualització de seqüències
 * alignmentH i alignmentV són independents i sempre signifiquen H i V
 * independentment de la direcció de la seqüència
 */
const ViewSequencePage = (): React.ReactElement => {
  const { document, documentStatus } = useAppSelector((state) => state);
  // El document es veu sempre amb el seu estil, no amb les preferències de
  // qui el mira, i cada seqüència amb el seu si en té
  // (`docs/fonaments/03-model-contingut-estil.md`)
  const defaultsOf = useAppSelector(selectSequenceCardDefaults);
  const { isNew } = useEditLayout();

  // La columna d'ajustos copia el format de pàgina a un estat local en muntar-se
  // i ja no el torna a mirar: muntar-la abans que la restauració de l'esborrany
  // hagi acabat voldria dir quedar-se amb l'A4 encara que la feina fos en A3.
  // Són mil·lisegons, i amb IndexedDB inaccessible la marca arriba igualment.
  if (!documentStatus.draftRestoreSettled) return <></>;

  return (
    <>
      {/* Pantalla sencera feta en una pantalla d'una altra forma: es pregunta
          si s'adapta (PS2). Va abans de la vista, al flux, com els altres
          bàners: al mòbil, l'escenari del full comença a sota */}
      <ScreenShapeNotice />
      {/* La visita guiada de la vista nova, la primera vegada */}
      {isNew && <NewViewTour kind="view" />}
      {/* La columna copia la pàgina del document en muntar-se: un altre
          document (obert des del menú sense sortir d'aquí) la torna a muntar
          amb la seva */}
      <ViewSequencesSettings key={document.id}>
        {({ viewSettings, sequenceViewSettings, scale, selectable }) => (
          <>
            {Object.entries(document.content).map(([key, sequence]) => {
              const seqKey = Number(key);
              // Totes les pestanyes en porten: la columna de vista les resol
              // amb la de l'estil quan no en tenen de pròpia
              const seqView = sequenceViewSettings[seqKey];

              const isRow = viewSettings.direction === "row";
              const justifyContent = isRow
                ? ALIGN_H[seqView.alignmentH]
                : ALIGN_V[seqView.alignmentV];

              // Cada seqüència és el seu únic bloc: clicar-la la selecciona (R5)
              return (
                <SelectableSequence
                  key={`sequence-${key}`}
                  sequenceKey={seqKey}
                  pictogramCount={sequence.length}
                  selectable={selectable}
                  sx={{
                    display: "flex",
                    flexWrap: "wrap",
                    flexDirection: isRow ? "row" : "column",
                    justifyContent,
                    // Eix creuat sempre a l'inici (dalt si és horitzontal, esquerra si és
                    // vertical): evita el `stretch` per defecte de flex, que igualava
                    // l'alçada de tots els pictogrames de la fila. L'alineació V/H que
                    // tria l'usuari és de bloc i l'aplica `ViewSquenceSettings`.
                    alignItems: "flex-start",
                    columnGap:
                      seqView.pictSpaceBetween * scale * seqView.sizePict,
                    rowGap: seqView.pictSpaceBetween * scale * seqView.sizePict,
                    height: isRow ? "auto" : "100%",
                    width: isRow ? "100%" : "auto",
                  }}
                >
                  {sequence.map((pictogram) => (
                    <PictogramCard
                      pictogram={pictogram}
                      view={"complete"}
                      defaults={defaultsOf(seqKey)}
                      variant="plane"
                      sequenceKey={seqKey}
                      size={{
                        pictSize: seqView.sizePict,
                        scale: scale,
                      }}
                      key={`${pictogram.indexSequence}_${pictogram.img.selectedId}`}
                    />
                  ))}
                </SelectableSequence>
              );
            })}
          </>
        )}
      </ViewSequencesSettings>
    </>
  );
};

export default ViewSequencePage;
