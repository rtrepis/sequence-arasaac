import React, { ChangeEvent, useId, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  AiOutlineCloudDownload,
  AiOutlineCloudUpload,
  AiOutlineClose,
  AiOutlineDownload,
  AiOutlineEdit,
  AiOutlineEye,
  AiOutlineFolderOpen,
  AiOutlineHome,
  AiOutlineQuestionCircle,
  AiOutlineRead,
  AiOutlineFileAdd,
  AiOutlineSafety,
  AiOutlineSetting,
  AiOutlineUser,
} from "react-icons/ai";
import { useIntl } from "react-intl";
import messages from "./AppNavigationDrawer.lang";
import navigationMessages from "@shared/messages/navigation.lang";
import authMessages from "@features/backend/auth/components/AuthModal.lang";
import {
  SettingsDialog,
  VISIBLE_SETTINGS_TABS,
} from "@features/user-settings/components/SettingsDialog";
import { updateSettingsActiveTabActionCreator } from "@features/user-settings/store/uiSlice";
import { SettingsTab } from "@/types/ui";
import statusFabMessages from "@features/sequence/components/DocumentStatusFab/DocumentStatusFab.lang";
import ModalDownload from "../ButtonWithModalDownload/ModalDownload";
import AuthModal from "@features/backend/auth/components/AuthModal";
import LoadDocumentModal from "@features/backend/documents/components/LoadDocumentModal";
import SaveDocumentModal from "@features/backend/documents/components/SaveDocumentModal";
import documentMessages from "@features/backend/documents/components/DocumentModals.lang";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { RootState } from "@app/store";
import { startNewDocumentThunk } from "@features/sequence/store/documentSlice";
import SequenceNavList from "@features/sequence/components/SequenceNavList/SequenceNavList";
import sequenceListMessages from "@features/sequence/components/SequenceNavList/SequenceNavList.lang";
import settingsMessages from "@features/user-settings/components/SettingsDialog/SettingsDialog.lang";
import {
  APP_CONTROL_BORDER_WIDTH,
  APP_TOUCH_TARGET_MIN,
} from "@/style/appShape";
import { menuListSx } from "@/style/menuList";
import {
  MAX_SEQUENCES,
  SEQUENCES_COUNT_FROM,
} from "@features/sequence/hooks/useAddSequence";
import { MdOutlineTour, MdUndo } from "react-icons/md";
import useEditLayout from "@features/sequence/hooks/useEditLayout";
import editLayoutMessages from "@features/sequence/components/EditLayoutSwitch/EditLayoutSwitch.lang";
import { guidedTourMessages, requestTour } from "@features/guided-tour";
import SidebarItem from "./SidebarItem";
import SidebarTab from "./SidebarTab";
import barMessages from "@components/BarNavigation/BarNavigation.lang";
import {
  BOTTOM_BAR_HEIGHT,
  SIDEBAR_WIDTH_FULL,
  SIDEBAR_WIDTH_MINI,
} from "./sidebarLayout";
import {
  getDocumentDurability,
  isWorkAtRisk,
} from "@features/sequence/store/documentStatusSlice";
import { useOpenSaacFile } from "@features/sequence/hooks/useOpenSaacFile";
import { SAAC_FILE_ACCEPT } from "@features/sequence/saac/types";
import PendingDefaultStyleDialog from "@features/sequence/components/DocumentStyle/PendingDefaultStyleDialog";
import ConfirmDialog from "@components/ConfirmDialog/ConfirmDialog";
import UserAvatar from "@components/UserAvatar/UserAvatar";
import { selectIsLoggedIn } from "@features/backend/auth/store/authSelectors";
import { ACCOUNTS_ENABLED } from "@/configs/accountsConfig";
import { helpPath } from "@/configs/siteConfig";
import { logoutThunk } from "@features/backend/auth/store/authSlice";
import { useFeedback } from "../../context/FeedbackContext";

const selectDocumentStatus = (state: RootState) => state.documentStatus;

/**
 * La vora del menú que dona al contingut: el verd de la franja de dalt, amb el
 * gruix de la vora dels controls de la casa
 */
const greenEdge = {
  borderRight: `${APP_CONTROL_BORDER_WIDTH}px solid`,
  borderRightColor: "primary.main",
} as const;

interface AppNavigationDrawerProps {
  /** El menú sencer per sobre del contingut (mòbil, o la tauleta desplegada) */
  open: boolean;
  onClose: () => void;
  /**
   * El menú fix al costat del contingut (`AppShell`, tauleta i escriptori):
   * obert (`full`) o la tira d'icones (`mini`). Sense, només hi ha el menú per
   * sobre, com a les Novetats
   */
  docked?: "full" | "mini";
  /** La pestanya del menú fix: el plega, el desplega o l'obre per sobre */
  onToggleDocked?: () => void;
  /** On comença el menú per dalt: sota la franja verda de `AppShell` */
  topOffset?: number;
}

/**
 * El menú lateral de la vista nova, com el d'un xat (`sidebarLayout.ts`): dalt,
 * el logotip i el nom de l'app; després els destins, el document i **les
 * seqüències del document**, com les converses; a baix, la configuració i el
 * compte. S'obre i es tanca amb la pestanya de la vora (`SidebarTab`). Hi ha una sola instància: els diàlegs que obre no es dupliquen encara
 * que el menú es pinti fix i per sobre alhora.
 */
const AppNavigationDrawer = ({
  open,
  onClose,
  docked,
  onToggleDocked,
  topOffset = 0,
}: AppNavigationDrawerProps): React.ReactElement => {
  const intl = useIntl();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showSnackbar } = useFeedback();
  const { openFile, announceOpenedDocument } = useOpenSaacFile();
  const { pathname } = useLocation();
  const isEditPage = pathname.includes("create-sequence");
  const isViewPage = pathname.includes("view-sequence");
  const accountButtonId = useId();
  const accountMenuId = useId();
  const [accountAnchor, setAccountAnchor] = useState<HTMLElement | null>(null);
  const sequenceAmount = useAppSelector(
    (state) => Object.keys(state.document.content).length,
  );

  // L'interruptor de l'edició, que a la vista nova és al menú
  const { canChoose: canChooseLayout, choose: chooseLayout } = useEditLayout();

  // Estat d'autenticació
  const { userEmail, isAdmin } = useAppSelector((state) => state.auth);
  const isLoggedIn = useAppSelector(selectIsLoggedIn);

  // Locale de la ruta; fallback a "ca" si no estem en una ruta amb paràmetre de locale
  const { locale = "ca" } = useParams<{ locale: string }>();

  // Estat dels diàlegs interns
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [saveDocModalOpen, setSaveDocModalOpen] = useState(false);
  const [loadDocModalOpen, setLoadDocModalOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [newDocumentConfirmOpen, setNewDocumentConfirmOpen] = useState(false);

  // Estat de durabilitat del document: tancar la sessió també el tanca, i el
  // que decideix si això s'ha de confirmar és si la feina té còpia enlloc
  const durability = getDocumentDurability(
    useAppSelector(selectDocumentStatus),
  );
  const isDocumentOpen = durability !== "pristine";

  // Ref per al input ocult de càrrega de fitxer
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handlers de navegació: tanquen el drawer i navegan
  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  // Handlers d'autenticació
  const handleAuthModalOpen = () => {
    onClose();
    setAuthModalOpen(true);
  };

  // Desar passa pel diàleg de nom: el document s'ha de poder distingir al llistat
  const handleSaveToCloud = () => {
    onClose();
    setSaveDocModalOpen(true);
  };

  const handleLoadFromCloud = () => {
    onClose();
    setLoadDocModalOpen(true);
  };

  /**
   * Tancar la sessió tanca també el document.
   *
   * El vocabulari personal ja se n'anava en sortir, i pel mateix motiu: en AAC
   * el dispositiu es comparteix, i el que queda a pantalla —i a l'esborrany del
   * navegador, que sobreviu al refresc— és feina d'algú altre. A més, el
   * document desat al núvol se'n porta l'id del compte que l'ha desat: sense
   * tancar-lo, l'indicador d'estat continuava dient «Desat al núvol» a qui ja no
   * hi té sessió, i desar-lo des d'un altre compte hauria estat un PUT a un
   * document que no és seu.
   *
   * Només ho fa el tancament explícit. La sessió que caduca sola (`A11`) no hi
   * passa: allà l'usuari no ha demanat res i perdre-li la feina seria el pitjor
   * dels dos mals.
   */
  const closeSessionAndDocument = async () => {
    await dispatch(logoutThunk());

    if (isDocumentOpen) await dispatch(startNewDocumentThunk());

    showSnackbar({
      message: intl.formatMessage(
        isDocumentOpen ? messages.logoutDocumentClosed : authMessages.logout,
      ),
      severity: "info",
    });
  };

  const handleLogout = () => {
    onClose();

    // Amb còpia al núvol o al fitxer no es pregunta res: no hi ha res a perdre
    // i preguntar-ho cada vegada acabaria en gent que hi clica sense llegir
    if (isWorkAtRisk(durability)) {
      setLogoutConfirmOpen(true);
      return;
    }

    void closeSessionAndDocument();
  };

  const handleLogoutConfirm = () => {
    setLogoutConfirmOpen(false);
    void closeSessionAndDocument();
  };

  // La sortida que evita la pèrdua en comptes de consumar-la: encara hi ha
  // sessió, així que desar al núvol continua sent possible
  const handleSaveBeforeLogout = () => {
    setLogoutConfirmOpen(false);
    setSaveDocModalOpen(true);
  };

  const handleDocumentLoaded = (title: string) => {
    showSnackbar({
      message: title
        ? intl.formatMessage(documentMessages.documentLoadedNamed, { title })
        : intl.formatMessage(authMessages.documentLoaded),
      severity: "success",
    });
    // Un document del núvol s'obre igual que un fitxer: amb el seu estil, i
    // amb l'avís si és diferent de l'estil per defecte
    announceOpenedDocument();
  };

  // Cada apartat de la configuració és una entrada: obre el diàleg directament
  // en aquell apartat
  const handleSettingsOpen = (tab: SettingsTab) => {
    onClose();
    dispatch(updateSettingsActiveTabActionCreator(tab));
    setSettingsOpen(true);
  };

  // «Document nou», com al botó d'estat: si la feina no té còpia enlloc, es
  // pregunta abans, amb la mateixa confirmació i la sortida de descarregar-la
  const startNewDocument = () => {
    setNewDocumentConfirmOpen(false);
    void dispatch(startNewDocumentThunk());
  };

  const handleNewDocument = () => {
    onClose();
    if (isWorkAtRisk(durability)) {
      setNewDocumentConfirmOpen(true);
      return;
    }
    startNewDocument();
  };

  const handleDownloadBeforeNew = () => {
    setNewDocumentConfirmOpen(false);
    setDownloadOpen(true);
  };

  // Les accions del menú de baix (configuració i compte) tanquen primer el menú
  const fromAccountMenu = (action: () => void) => () => {
    setAccountAnchor(null);
    action();
  };

  const goToEdit = () => {
    if (!isEditPage) navigate(`/${locale}/create-sequence`);
  };

  const handleSequenceSelected = () => {
    onClose();
    goToEdit();
  };

  // Obrir descàrrega: tanca el drawer i obre el modal
  const handleDownloadOpen = () => {
    onClose();
    setDownloadOpen(true);
  };

  // Obrir el selector de fitxer per carregar
  const handleLoadClick = () => {
    onClose();
    fileInputRef.current?.click();
  };

  // Obrir un fitxer: què se'n fa segons el que porta és a `useOpenSaacFile`
  const handleFileLoad = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    // Netejar l'input per permetre carregar el mateix fitxer dues vegades
    input.value = "";
    if (file) void openFile(file, "open");
  };

  const settingsLabel = intl.formatMessage(settingsMessages.settings);
  const accountLabel =
    ACCOUNTS_ENABLED && isLoggedIn && userEmail
      ? intl.formatMessage(settingsMessages.settingsLoggedIn, {
          email: userEmail,
        })
      : settingsLabel;

  /**
   * El contingut del menú. `collapsed`: la tira d'icones, amb el que es fa més
   * sovint i prou; la resta és al menú sencer, a un clic del botó de dalt.
   * `scrollAll`: es desplaça tot el menú menys la barra de baix, i no només la
   * llista de seqüències. És el del menú per sobre (el del mòbil): en una
   * pantalla baixa, a la llista sola li quedava una finestreta de 56 px (B48)
   */
  const renderContent = (collapsed: boolean, scrollAll = false) => (
    <Box
      sx={{
        width: collapsed ? SIDEBAR_WIDTH_MINI : SIDEBAR_WIDTH_FULL,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflowX: "hidden",
      }}
      role="navigation"
      aria-label={intl.formatMessage(messages.sidebar)}
      data-tour="menu"
    >
      {/* Tot el que hi ha damunt de la barra de baix. Amb `scrollAll` es
          desplaça sencer (en bloc i no en flex, perquè les llistes no
          s'encongeixin); si no, només s'hi desplaça la llista de seqüències */}
      <Box
        sx={
          scrollAll
            ? { flexGrow: 1, minHeight: 0, overflowY: "auto" }
            : {
                flexGrow: 1,
                minHeight: 0,
                display: "flex",
                flexDirection: "column",
              }
        }
      >
        {/* Dalt: el logotip i el nom de l'app; a la tira d'icones, el logotip
          sol. El nom de la pàgina (h1) el porta `AppShell` */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: collapsed ? "center" : "flex-start",
            gap: 1.5,
            px: collapsed ? 0 : 2,
            minHeight: APP_TOUCH_TARGET_MIN + 16,
            flexShrink: 0,
          }}
        >
          <img src="/img/logo.svg" alt="" height={25} width={34.16} />
          {!collapsed && (
            <Typography
              component="span"
              variant="h5"
              fontWeight={800}
              noWrap
              aria-hidden
            >
              {intl.formatMessage(barMessages.title)}
            </Typography>
          )}
        </Box>

        <Divider />

        {/* Els destins */}
        <List dense={!collapsed}>
          {!collapsed && (
            <>
              <SidebarItem
                collapsed={false}
                icon={<AiOutlineHome aria-hidden />}
                label={intl.formatMessage(messages.welcome)}
                to="/"
                onClick={onClose}
              />
              <SidebarItem
                collapsed={false}
                icon={<AiOutlineRead aria-hidden />}
                label={intl.formatMessage(messages.news)}
                to={`/${locale}/news`}
                onClick={onClose}
              />
              <SidebarItem
                collapsed={false}
                icon={<AiOutlineQuestionCircle aria-hidden />}
                label={intl.formatMessage(messages.help)}
                href={helpPath(locale)}
              />
            </>
          )}
          <SidebarItem
            collapsed={collapsed}
            icon={<AiOutlineEdit aria-hidden />}
            label={intl.formatMessage(navigationMessages.edit)}
            selected={isEditPage}
            onClick={() => handleNavigate(`/${locale}/create-sequence`)}
          />
          <SidebarItem
            collapsed={collapsed}
            icon={<AiOutlineEye aria-hidden />}
            label={intl.formatMessage(navigationMessages.view)}
            selected={isViewPage}
            onClick={() => handleNavigate(`/${locale}/view-sequence`)}
          />
        </List>

        {!collapsed && (
          <>
            <Divider />

            {/* El document, amb les operacions del botó d'estat */}
            <List dense>
              {/* Amb el document buit no hi ha res a buidar, com al botó d'estat */}
              <SidebarItem
                collapsed={false}
                icon={<AiOutlineFileAdd aria-hidden />}
                label={intl.formatMessage(statusFabMessages.actionNew)}
                onClick={handleNewDocument}
                disabled={durability === "pristine"}
              />
              <SidebarItem
                collapsed={false}
                icon={<AiOutlineDownload aria-hidden />}
                label={intl.formatMessage(messages.download)}
                onClick={handleDownloadOpen}
              />
              <SidebarItem
                collapsed={false}
                icon={<AiOutlineFolderOpen aria-hidden />}
                label={intl.formatMessage(messages.load)}
                onClick={handleLoadClick}
              />
            </List>

            <Divider />

            {/* Les seqüències del document, com les converses: al menú fix és
              l'única part que es desplaça (al de per sobre, tot el menú), i la
              configuració es queda sempre a baix */}
            <Typography
              variant="overline"
              color="text.secondary"
              sx={{ px: 2, pt: 1 }}
            >
              {/* A prop del límit, quantes n'hi ha i quantes en pot tenir */}
              {sequenceAmount >= SEQUENCES_COUNT_FROM
                ? intl.formatMessage(sequenceListMessages.titleCount, {
                    count: sequenceAmount,
                    max: MAX_SEQUENCES,
                  })
                : intl.formatMessage(sequenceListMessages.title)}
            </Typography>
            <Box
              data-tour="sequences"
              sx={
                scrollAll
                  ? {}
                  : { flexGrow: 1, minHeight: 0, overflowY: "auto" }
              }
            >
              <SequenceNavList
                onSelected={handleSequenceSelected}
                showActive={isEditPage}
              />
            </Box>
          </>
        )}

        {/* A la tira d'icones, l'espai empeny la configuració a baix */}
        {collapsed && <Box sx={{ flexGrow: 1 }} />}

        {/* La visita guiada de la pàgina on s'és (l'edició o la vista) i
          tornar a l'edició d'abans (B42), amb el menú obert, com les
          seqüències: a la tira d'icones no hi són. Tornar a la d'abans, només a
          l'escriptori, on es pot triar: al mòbil la vista és sempre la nova */}
        {!collapsed && (isEditPage || isViewPage || canChooseLayout) && (
          <List dense sx={{ flexShrink: 0 }}>
            {(isEditPage || isViewPage) && (
              <SidebarItem
                collapsed={false}
                icon={<MdOutlineTour aria-hidden />}
                label={intl.formatMessage(guidedTourMessages.menuEntry)}
                onClick={() => {
                  onClose();
                  requestTour(isViewPage ? "view" : "edit");
                }}
              />
            )}
            {canChooseLayout && (
              <SidebarItem
                collapsed={false}
                icon={<MdUndo aria-hidden />}
                label={intl.formatMessage(editLayoutMessages.backToClassic)}
                onClick={() => {
                  onClose();
                  chooseLayout("classic");
                }}
              />
            )}
          </List>
        )}
      </Box>

      {/* A baix: la configuració i el compte, en un sol botó que obre el
          menú. Amb sessió, hi surt la rodona de l'usuari. La línia de dalt, a
          la mateixa alçada que la de la barra de baix de l'edició */}
      <List
        dense={!collapsed}
        sx={{
          // Sense comptar-hi la línia, com a la barra de baix
          height: BOTTOM_BAR_HEIGHT,
          flexShrink: 0,
          boxSizing: "content-box",
          borderTop: 1,
          borderColor: "divider",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          py: 0,
        }}
      >
        {collapsed ? (
          <Tooltip title={accountLabel} placement="right">
            <ListItemButton
              id={accountButtonId}
              aria-label={accountLabel}
              aria-haspopup="menu"
              aria-controls={accountAnchor ? accountMenuId : undefined}
              aria-expanded={accountAnchor ? "true" : undefined}
              onClick={(event) => setAccountAnchor(event.currentTarget)}
              sx={{
                minHeight: APP_TOUCH_TARGET_MIN,
                justifyContent: "center",
                px: 0,
              }}
            >
              {ACCOUNTS_ENABLED && isLoggedIn ? (
                <UserAvatar email={userEmail} />
              ) : (
                <AiOutlineSetting aria-hidden size={20} />
              )}
            </ListItemButton>
          </Tooltip>
        ) : (
          <ListItemButton
            id={accountButtonId}
            aria-label={accountLabel}
            aria-haspopup="menu"
            aria-controls={accountAnchor ? accountMenuId : undefined}
            aria-expanded={accountAnchor ? "true" : undefined}
            onClick={(event) => setAccountAnchor(event.currentTarget)}
            sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
          >
            <ListItemIcon sx={{ minWidth: 40, fontSize: "1.25rem" }}>
              {ACCOUNTS_ENABLED && isLoggedIn ? (
                <UserAvatar email={userEmail} />
              ) : (
                <AiOutlineSetting aria-hidden size={20} />
              )}
            </ListItemIcon>
            <ListItemText
              primary={
                ACCOUNTS_ENABLED && isLoggedIn
                  ? (userEmail ?? "")
                  : settingsLabel
              }
              primaryTypographyProps={{ noWrap: true }}
            />
          </ListItemButton>
        )}
      </List>
    </Box>
  );

  return (
    <>
      {/* El menú fix, al costat del contingut (tauleta i escriptori) */}
      {docked && (
        <Drawer
          variant="permanent"
          anchor="left"
          sx={{
            "@media print": { display: "none" },
            "& .MuiDrawer-paper": {
              ...menuListSx,
              width:
                docked === "mini" ? SIDEBAR_WIDTH_MINI : SIDEBAR_WIDTH_FULL,
              boxSizing: "border-box",
              top: topOffset,
              height: `calc(100% - ${topOffset}px)`,
              // La pestanya surt per fora de la vora
              overflow: "visible",
              ...greenEdge,
            },
          }}
        >
          {renderContent(docked === "mini")}
          {onToggleDocked && (
            <SidebarTab
              placement="attached"
              direction={docked === "full" ? "collapse" : "expand"}
              label={intl.formatMessage(
                docked === "full" ? messages.collapse : messages.expand,
              )}
              onClick={onToggleDocked}
            />
          )}
        </Drawer>
      )}

      {/* El menú sencer per sobre del contingut (mòbil, o la tauleta quan es
          desplega). La pestanya el torna a tancar */}
      <Drawer
        anchor="left"
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          "& .MuiDrawer-paper": {
            ...menuListSx,
            top: topOffset,
            height: `calc(100% - ${topOffset}px)`,
            overflow: "visible",
            ...greenEdge,
          },
        }}
      >
        {renderContent(false, true)}
        <SidebarTab
          placement="attached"
          direction="collapse"
          label={intl.formatMessage(messages.collapse)}
          onClick={onClose}
        />
      </Drawer>

      {/* El menú de la configuració i el compte, que s'obre cap amunt */}
      <Menu
        id={accountMenuId}
        anchorEl={accountAnchor}
        open={accountAnchor !== null}
        onClose={() => setAccountAnchor(null)}
        slotProps={{ list: { "aria-labelledby": accountButtonId } }}
        anchorOrigin={{ vertical: "top", horizontal: "left" }}
        transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      >
        {/* Cada apartat de la configuració és una entrada */}
        {VISIBLE_SETTINGS_TABS.map(({ value, icon, message }) => (
          <MenuItem
            key={value}
            sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
            onClick={fromAccountMenu(() => handleSettingsOpen(value))}
          >
            <ListItemIcon>{icon}</ListItemIcon>
            <ListItemText>{intl.formatMessage(message)}</ListItemText>
          </MenuItem>
        ))}

        {/* Amb les funcions de compte apagades no hi ha sessió ni porta per
            obrir-ne cap: la secció sencera no existeix */}
        {ACCOUNTS_ENABLED && <Divider />}
        {ACCOUNTS_ENABLED && !isLoggedIn && (
          <MenuItem
            sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
            onClick={fromAccountMenu(handleAuthModalOpen)}
          >
            <ListItemIcon>
              <AiOutlineUser aria-hidden />
            </ListItemIcon>
            <ListItemText>
              {intl.formatMessage(authMessages.loginItem)}
            </ListItemText>
          </MenuItem>
        )}
        {ACCOUNTS_ENABLED &&
          isLoggedIn && [
            <MenuItem
              key="save"
              sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
              onClick={fromAccountMenu(handleSaveToCloud)}
            >
              <ListItemIcon>
                <AiOutlineCloudUpload aria-hidden />
              </ListItemIcon>
              <ListItemText>
                {intl.formatMessage(authMessages.saveDocument)}
              </ListItemText>
            </MenuItem>,
            <MenuItem
              key="load"
              sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
              onClick={fromAccountMenu(handleLoadFromCloud)}
            >
              <ListItemIcon>
                <AiOutlineCloudDownload aria-hidden />
              </ListItemIcon>
              <ListItemText>
                {intl.formatMessage(authMessages.loadDocument)}
              </ListItemText>
            </MenuItem>,
            // Accés al panell d'administració. L'enllaç sí que es tradueix,
            // encara que la pàgina de darrere només existeixi en català
            // (excepció declarada al CLAUDE.md): el menú és superfície
            // traduïda i una paraula catalana enmig d'una llista francesa no
            // es pot llegir
            isAdmin && (
              <MenuItem
                key="admin"
                sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
                onClick={fromAccountMenu(() => handleNavigate("/admin"))}
              >
                <ListItemIcon>
                  <AiOutlineSafety aria-hidden />
                </ListItemIcon>
                <ListItemText>
                  {intl.formatMessage(messages.admin)}
                </ListItemText>
              </MenuItem>
            ),
            <MenuItem
              key="logout"
              sx={{ minHeight: APP_TOUCH_TARGET_MIN }}
              onClick={fromAccountMenu(handleLogout)}
            >
              <ListItemIcon>
                <AiOutlineClose aria-hidden />
              </ListItemIcon>
              <ListItemText>
                {intl.formatMessage(authMessages.logout)}
              </ListItemText>
            </MenuItem>,
          ]}
      </Menu>

      {/* Input ocult per carregar fitxers */}
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: "none" }}
        onChange={handleFileLoad}
        accept={SAAC_FILE_ACCEPT}
      />

      {/* La pregunta d'un fitxer d'estil obert sense cap document: és el menú
          qui obre fitxers, i el menú hi és a totes les pàgines */}
      <PendingDefaultStyleDialog />

      {/* Document nou amb feina sense còpia: la mateixa pregunta que el
          botó d'estat */}
      <ConfirmDialog
        open={newDocumentConfirmOpen}
        title={intl.formatMessage(statusFabMessages.confirmTitle)}
        body={intl.formatMessage(
          durability === "stale"
            ? statusFabMessages.confirmBodyStale
            : statusFabMessages.confirmBody,
        )}
        confirmLabel={intl.formatMessage(statusFabMessages.confirmDiscard)}
        onConfirm={startNewDocument}
        onCancel={() => setNewDocumentConfirmOpen(false)}
        alternative={{
          label: intl.formatMessage(statusFabMessages.confirmDownloadFirst),
          onClick: handleDownloadBeforeNew,
        }}
      />

      {/* Diàleg de configuració */}
      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />

      {/* Modal de descàrrega */}
      {downloadOpen && (
        <ModalDownload
          open={downloadOpen}
          onClose={() => setDownloadOpen(false)}
        />
      )}

      {/* Modal per desar al núvol amb nom */}
      {saveDocModalOpen && (
        <SaveDocumentModal
          open={saveDocModalOpen}
          onClose={() => setSaveDocModalOpen(false)}
        />
      )}

      {/* Modal d'autenticació */}
      {ACCOUNTS_ENABLED && (
        <AuthModal
          open={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
        />
      )}

      {/* Confirmació abans de tancar la sessió amb feina sense còpia */}
      <ConfirmDialog
        open={logoutConfirmOpen}
        title={intl.formatMessage(messages.logoutConfirmTitle)}
        body={intl.formatMessage(messages.logoutConfirmBody)}
        // El mateix text que l'ítem del calaix que hi porta: la mateixa acció no
        // es pot dir de dues maneres segons on es llegeixi
        confirmLabel={intl.formatMessage(authMessages.logout)}
        onConfirm={handleLogoutConfirm}
        onCancel={() => setLogoutConfirmOpen(false)}
        alternative={{
          label: intl.formatMessage(messages.logoutSaveFirst),
          onClick: handleSaveBeforeLogout,
        }}
      />

      {/* Modal de càrrega de documents del núvol */}
      <LoadDocumentModal
        open={loadDocModalOpen}
        onClose={() => setLoadDocModalOpen(false)}
        onLoaded={handleDocumentLoaded}
      />
    </>
  );
};

export default AppNavigationDrawer;
