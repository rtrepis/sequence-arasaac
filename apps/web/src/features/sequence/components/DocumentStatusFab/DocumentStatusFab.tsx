// Botó flotant que diu on és la feina de l'usuari i ofereix les tres accions
// que hi poden fer alguna cosa: desar-la al núvol, descarregar-la i començar-ne
// una de nova.
//
// Existeix perquè l'autodesat és invisible: la seqüència es guarda sola al
// navegador, però qui la mira no en té cap senyal i no pot saber que allò
// encara no és enlloc de durador (troballa A1b de l'auditoria d'UX).
//
// Té dos llocs (`placement`): sura al racó inferior dret, i al mòbil viu a la
// dreta de la barra de baix (`MobileNavBar`), amb Edició i Vista. Mai tots
// dos: quan hi ha la barra, el que sura no es pinta.
import React, { ReactElement, useState } from "react";
import {
  Box,
  Paper,
  SpeedDial,
  SpeedDialAction,
  Typography,
} from "@mui/material";
import {
  MdOutlineCloudDone,
  MdOutlineCloudUpload,
  MdOutlineDevices,
  MdOutlineErrorOutline,
  MdOutlineFileDownload,
  MdOutlineFileDownloadDone,
  MdOutlineNoteAdd,
  MdOutlineSync,
  MdOutlineSyncProblem,
} from "react-icons/md";
import { MessageDescriptor, useIntl } from "react-intl";
import { useAppDispatch, useAppSelector } from "@app/hooks";
import { RootState } from "@app/store";
import { startNewDocumentThunk } from "@features/sequence/store/documentSlice";
import {
  getDocumentDurability,
  isWorkAtRisk,
} from "@features/sequence/store/documentStatusSlice";
import { ASIDE_WIDTH_VARIABLE } from "@components/AppNavigationDrawer/sidebarLayout";
import useEditLayout from "@features/sequence/hooks/useEditLayout";
import { requestPersistentStorage } from "@features/sequence/storage/persistentStorage";
import {
  APP_CONTROL_SIZE,
  APP_CORNER_RADIUS,
  APP_TOUCH_TARGET_MIN,
  FLOATING_EDGE_GAP,
} from "@/style/appShape";
import { floatingControlSx } from "@/style/floatingControl";
import { floatingBaseCss, useFloatingCorner } from "@components/FloatingLayer";
import SaveDocumentModal from "@features/backend/documents/components/SaveDocumentModal";
import ModalDownload from "@components/ButtonWithModalDownload/ModalDownload";
import ConfirmDialog from "@components/ConfirmDialog/ConfirmDialog";
import { useMobileNavBarShown } from "@components/MobileNavBar";
import messages from "./DocumentStatusFab.lang";
import { selectIsLoggedIn } from "@features/backend/auth/store/authSelectors";
import { ACCOUNTS_ENABLED } from "@/configs/accountsConfig";

const selectDocumentStatus = (state: RootState) => state.documentStatus;

/**
 * Si un moment és d'avui, comparant **dia de calendari** i no «fa menys de 24
 * hores»: a les 00:30, un esborrany de les 23:50 d'ahir no és d'avui encara que
 * faci quaranta minuts, i dir-ne «des de les 23:50» seria exactament el
 * malentès que aquesta distinció evita.
 */
const isToday = (at: number): boolean => {
  const now = new Date();
  const moment = new Date(at);

  return (
    moment.getDate() === now.getDate() &&
    moment.getMonth() === now.getMonth() &&
    moment.getFullYear() === now.getFullYear()
  );
};

interface DocumentStatusFabProps {
  /**
   * `floating`: sura al racó de la finestra. `bar`: dins de la barra de baix del
   * mòbil, i el que hi s'obre (la frase d'estat i les accions) creix cap amunt
   */
  placement?: "floating" | "bar";
}

/** El costat del botó a la barra de baix: el mateix que el «+» de la cerca */
const BAR_CONTROL_SIZE = 48;

const DocumentStatusFab = ({
  placement = "floating",
}: DocumentStatusFabProps): ReactElement | null => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const status = useAppSelector(selectDocumentStatus);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);

  const [isOpen, setIsOpen] = useState(false);
  const [isCloudOpen, setIsCloudOpen] = useState(false);
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // A la vista nova, al mòbil, el botó és a la barra de baix i no sura
  const { isNew } = useEditLayout();
  const navBarShown = useMobileNavBarShown() && isNew;
  const inBar = placement === "bar";
  const isHiddenFloating = !inBar && navBarShown;

  // Mentre el botó sigui al racó, els avisos del peu li deixen lloc
  useFloatingCorner("document-status-fab", !inBar && !isHiddenFloating);

  const durability = getDocumentDurability(status);

  /**
   * L'hora sola quan és d'avui; el dia i l'hora quan no. L'indicador és per a
   * qui torna, i qui torna és justament qui no sap de quin dia és l'hora que
   * llegeix. La data no es pot encaixar dins de la frase de sempre («des de les
   * {time}»): cada llengua hi porta la seva preposició, i per això cada estat té
   * dues frases i no un format condicional.
   */
  const momentText = (
    at: number | null,
    todayMessage: MessageDescriptor,
    datedMessage: MessageDescriptor,
  ): string => {
    if (at === null) return intl.formatMessage(todayMessage, { time: "" });

    if (isToday(at))
      return intl.formatMessage(todayMessage, { time: intl.formatTime(at) });

    return intl.formatMessage(datedMessage, {
      // Curta i amb any: al panell hi caben 260 px, i un esborrany pot
      // sobreviure a un canvi d'any
      date: intl.formatDate(at, { dateStyle: "short" }),
      time: intl.formatTime(at),
    });
  };

  const statusText = ((): string => {
    switch (durability) {
      case "pristine":
        return intl.formatMessage(messages.statusPristine);
      case "saving":
        return intl.formatMessage(messages.statusSaving);
      case "error":
        // Les dues causes deixen la feina només a la pantalla, però no volen dir
        // el mateix ni tenen la mateixa sortida
        return intl.formatMessage(
          status.draftError === "conflict"
            ? messages.statusConflict
            : messages.statusError,
        );
      case "stale":
        // La frase parla de la còpia, no del canvi: el que l'usuari ha de
        // decidir és si la torna a desar, i per això hi ha de llegir de quan és
        return status.durableKind === "cloud"
          ? momentText(
              status.durableAt,
              messages.statusStaleCloud,
              messages.statusStaleCloudDated,
            )
          : momentText(
              status.durableAt,
              messages.statusStaleFile,
              messages.statusStaleFileDated,
            );
      case "durable":
        return status.durableKind === "cloud"
          ? momentText(
              status.durableAt,
              messages.statusCloud,
              messages.statusCloudDated,
            )
          : momentText(
              status.durableAt,
              messages.statusFile,
              messages.statusFileDated,
            );
      default:
        return momentText(
          status.draftSavedAt,
          messages.statusLocal,
          messages.statusLocalDated,
        );
    }
  })();

  const hintText = ((): string | null => {
    if (durability === "error")
      return intl.formatMessage(
        status.draftError === "conflict"
          ? messages.hintConflict
          : messages.hintError,
      );
    if (durability === "stale")
      return intl.formatMessage(
        status.durableKind === "cloud"
          ? messages.hintStaleCloud
          : messages.hintStaleFile,
      );
    if (durability === "local" || durability === "saving")
      // Amb les funcions de compte apagades el núvol no existeix: oferir-lo
      // seria enviar l'usuari a una sortida que l'app no té
      return intl.formatMessage(
        ACCOUNTS_ENABLED ? messages.hintLocal : messages.hintLocalNoCloud,
      );
    return null;
  })();

  const statusIcon = ((): ReactElement => {
    switch (durability) {
      case "saving":
        return <MdOutlineSync />;
      case "error":
        return <MdOutlineErrorOutline />;
      case "stale":
        // Una sola icona per als dos orígens: qui hi és no ha de distingir el
        // núvol del fitxer, sinó veure que la còpia i la pantalla no diuen el
        // mateix. De quina còpia es tracta ho diu la frase
        return <MdOutlineSyncProblem />;
      case "durable":
        return status.durableKind === "cloud" ? (
          <MdOutlineCloudDone />
        ) : (
          <MdOutlineFileDownloadDone />
        );
      default:
        return <MdOutlineDevices />;
    }
  })();

  /**
   * El groc de `stale` és tota la raó de ser d'aquest estat: el panell només
   * s'obre amb el clic, així que el color del botó és l'únic que es veu de cua
   * d'ull. Amb el verd de sempre, un document desat i el mateix document amb
   * mitja hora de feina a sobre es veien igual.
   */
  const fabColor = ((): "primary" | "warning" | "error" => {
    if (durability === "error") return "error";
    if (durability === "stale") return "warning";
    return "primary";
  })();

  const startNewDocument = (): void => {
    setIsConfirmOpen(false);
    setIsOpen(false);
    void dispatch(startNewDocumentThunk());
  };

  const handleNewDocument = (): void => {
    if (isWorkAtRisk(durability)) {
      setIsConfirmOpen(true);
      return;
    }
    startNewDocument();
  };

  const handleDownloadFirst = (): void => {
    setIsConfirmOpen(false);
    setIsDownloadOpen(true);
  };

  // Desar passa pel mateix diàleg de nom que al drawer: dues portes a la
  // mateixa acció, un sol comportament
  const handleSaveToCloud = (): void => {
    setIsOpen(false);
    setIsCloudOpen(true);
  };

  const handleDownload = (): void => {
    setIsOpen(false);
    setIsDownloadOpen(true);
  };

  // A la vista nova, «Descarrega» i «Document nou» ja són al menú lateral: el
  // botó només diu on és la feina i, amb sessió, la desa al núvol
  // (`docs/plans/PLA-vista-nova.md`)
  const allActions = [
    ...(isLoggedIn
      ? [
          {
            key: "cloud",
            icon: <MdOutlineCloudUpload />,
            label: intl.formatMessage(messages.actionCloud),
            onClick: handleSaveToCloud,
            disabled: false,
          },
        ]
      : []),
    {
      key: "download",
      icon: <MdOutlineFileDownload />,
      label: intl.formatMessage(messages.actionDownload),
      onClick: handleDownload,
      disabled: false,
    },
    {
      key: "new",
      icon: <MdOutlineNoteAdd />,
      label: intl.formatMessage(messages.actionNew),
      onClick: handleNewDocument,
      // Amb el document buit no hi ha res a buidar: el botó existiria només
      // per no fer res
      disabled: durability === "pristine",
    },
  ];
  const actions = isNew
    ? allActions.filter((action) => action.key === "cloud")
    : allActions;

  if (isHiddenFloating) return null;

  // La columna: la frase d'estat a dalt i el botó a baix, alineats a la dreta i
  // ancorats a baix, de manera que el que s'hi afegeix creix cap amunt sense
  // haver de calcular-ne l'alçada
  const columnSx = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 1,
  } as const;

  const controlSize = inBar ? BAR_CONTROL_SIZE : APP_CONTROL_SIZE;

  return (
    <>
      <Box
        data-tour="document-status"
        sx={
          inBar
            ? {
                // A la barra ocupa només el botó; la columna en surt per dalt
                position: "relative",
                width: controlSize,
                height: controlSize,
                flexShrink: 0,
              }
            : {
                position: "fixed",
                // Just per damunt del panell de baix plegat (el sòcol que declara
                // `AppBottomSheet`), i no el segueix quan puja: a mig i a sencer el
                // panell el tapa, i es torna a veure quan baixa. Sense panell, zero
                bottom: `calc(${FLOATING_EDGE_GAP}px + ${floatingBaseCss})`,
                // A la vista nova, a l'esquerra de la columna d'ajustos fixa
                right: `calc(${FLOATING_EDGE_GAP}px + var(${ASIDE_WIDTH_VARIABLE}, 0px))`,
                // Per sota del panell de baix (`mobileStepper`), que el tapa quan
                // puja; per damunt de tota la resta de la pàgina
                zIndex: (theme) => theme.zIndex.mobileStepper - 1,
                "@media print": { display: "none" },
              }
        }
      >
        <Box
          sx={
            inBar
              ? { ...columnSx, position: "absolute", right: 0, bottom: 0 }
              : columnSx
          }
        >
          {/* La frase d'estat va a dalt de tot de la columna: les accions
            s'obren cap amunt i les seves etiquetes ocupen l'esquerra, on
            abans hi queia el panell */}
          {isOpen && (
            <Paper
              elevation={3}
              sx={{
                width: 260,
                maxWidth: `calc(100vw - ${FLOATING_EDGE_GAP * 2}px)`,
                p: 1.5,
                borderRadius: `${APP_CORNER_RADIUS}px`,
                pointerEvents: "none",
              }}
            >
              <Typography variant="body2" fontWeight="bold">
                {statusText}
              </Typography>
              {hintText && (
                <Typography variant="caption" color="text.secondary">
                  {hintText}
                </Typography>
              )}
            </Paper>
          )}

          <SpeedDial
            ariaLabel={`${intl.formatMessage(messages.fabLabel)}: ${statusText}`}
            open={isOpen}
            // Només obre el clic (que el teclat també provoca amb Enter). El
            // ratolí per sobre no: passar pel racó no és voler saber on es desa
            // la feina, i amb l'obertura per hover el clic següent la tancaria,
            // de manera que el botó semblaria mort. El focus tampoc: en tancar-se
            // el diàleg de descàrrega el focus torna al botó i el panell es
            // tornaria a obrir tot sol.
            onOpen={(_event, reason) => {
              if (reason !== "toggle") return;

              setIsOpen(true);
              // El gest que Firefox necessita per concedir emmagatzematge
              // persistent, i el moment de l'app on demanar-lo té més sentit:
              // qui obre això està preguntant precisament on es desa la feina
              void requestPersistentStorage();
            }}
            // Tanca tot menys treure-hi el ratolí de sobre: qui l'ha obert per
            // llegir l'estat pot moure el cursor mentre llegeix
            onClose={(_event, reason) => {
              if (reason !== "mouseLeave") setIsOpen(false);
            }}
            icon={statusIcon}
            // La forma del toggle seleccionat, que és la marca de la casa: fins
            // ara era un `Fab` rodó de MUI, sense cap decisió nostra i sense
            // assemblar-se a cap dels controls que té a sota
            FabProps={{
              sx: [
                floatingControlSx(fabColor),
                // La icona, tan gran com la dels altres controls de la casa (el
                // botó d'estil de la capçalera): la de MUI hi quedava petita
                {
                  width: controlSize,
                  height: controlSize,
                  fontSize: inBar ? 24 : 26,
                  "& svg": { fontSize: "inherit" },
                },
              ],
            }}
          >
            {actions.map((action) => (
              <SpeedDialAction
                key={action.key}
                icon={action.icon}
                tooltipTitle={action.label}
                tooltipOpen
                onClick={action.onClick}
                // Les etiquetes sempre visibles (l'usuari tàctil no té hover) i
                // en una sola línia: partides s'encavalquen amb l'acció del costat
                sx={{
                  ".MuiSpeedDialAction-staticTooltipLabel": {
                    whiteSpace: "nowrap",
                  },
                }}
                // El `small` de MUI es queda a 40, per sota de la diana mínima
                FabProps={{
                  disabled: action.disabled,
                  sx: [
                    floatingControlSx(),
                    {
                      width: APP_TOUCH_TARGET_MIN,
                      height: APP_TOUCH_TARGET_MIN,
                    },
                  ],
                }}
              />
            ))}
          </SpeedDial>
        </Box>
      </Box>

      {/* Anunci per a lectors de pantalla. Només els estats que l'usuari ha de
          saber sense mirar: desar-se sol al navegador no és una notícia, no
          poder-ho fer sí */}
      <Box
        aria-live="polite"
        aria-atomic="true"
        sx={{
          position: "absolute",
          left: -9999,
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        {durability === "error" ||
        durability === "stale" ||
        durability === "durable"
          ? statusText
          : ""}
      </Box>

      {isCloudOpen && (
        <SaveDocumentModal
          open={isCloudOpen}
          onClose={() => setIsCloudOpen(false)}
        />
      )}

      {isDownloadOpen && (
        <ModalDownload
          open={isDownloadOpen}
          onClose={() => setIsDownloadOpen(false)}
        />
      )}

      <ConfirmDialog
        open={isConfirmOpen}
        title={intl.formatMessage(messages.confirmTitle)}
        body={intl.formatMessage(
          // Amb una còpia enrere, el que es perd no és tot: és el que s'ha fet
          // des d'aleshores. Dir-li que ho perd tot seria fer-li desar per res
          durability === "stale"
            ? messages.confirmBodyStale
            : messages.confirmBody,
        )}
        confirmLabel={intl.formatMessage(messages.confirmDiscard)}
        onConfirm={startNewDocument}
        onCancel={() => setIsConfirmOpen(false)}
        alternative={{
          label: intl.formatMessage(messages.confirmDownloadFirst),
          onClick: handleDownloadFirst,
        }}
      />
    </>
  );
};

export default DocumentStatusFab;
