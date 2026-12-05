import React from "react";
import useEditLayout from "@features/sequence/hooks/useEditLayout";
import BarNavigation from "@components/BarNavigation/BarNavigation";
import AppShell from "./AppShell";

interface LayoutShellProps {
  children: React.ReactNode;
}

/**
 * L'estructura de la pàgina segons l'edició triada (`useEditLayout`): la nova,
 * `AppShell`, amb el menú lateral; la vella, `BarNavigation`, amb la barra i el
 * calaix del logotip. Se'n va amb la vella (B42).
 */
const LayoutShell = ({ children }: LayoutShellProps): React.ReactElement => {
  const { isNew } = useEditLayout();
  return isNew ? (
    <AppShell>{children}</AppShell>
  ) : (
    <BarNavigation>{children}</BarNavigation>
  );
};

export default LayoutShell;
