import { useAppSelector } from "@/app/hooks";
import { RootState } from "@/app/store";
import { PictEditModalList } from "@features/sequence/components/PictEdit";
import React from "react";

interface TabPanelSequenceProps {
  index: number;
  /** Els pictogrames, al mig de l'espai (l'edició nova) */
  centered?: boolean;
}

const TabPanelSequence = ({
  index,
  centered = false,
}: TabPanelSequenceProps): React.ReactElement => {
  const getActiveSaacSequence = (state: RootState) =>
    state.document.content[index];
  const sequence = useAppSelector(getActiveSaacSequence);

  return <PictEditModalList sequence={sequence} centered={centered} />;
};
export default TabPanelSequence;
