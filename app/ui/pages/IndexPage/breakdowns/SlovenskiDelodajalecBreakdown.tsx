import { useI18n } from "~/i18n/react";
import { TreeBreakdown } from "~/ui/common/TreeBreakdown/TreeBreakdown";
import {
  getSlovenskiDelodajalecData,
  getSlovenskiDelodajalecSettings,
} from "~/utils/taxCalculator/slovenskiDelodajalec";
import { getDOOTreeData } from "~/utils/treedata";
import type { BreakdownProps } from "./types";

export function SlovenskiDelodajalecBreakdown({
  currentSettings,
  sharedInputs,
}: BreakdownProps) {
  const i18n = useI18n();
  return (
    <TreeBreakdown
      items={getDOOTreeData({
        i18n,
        result: getSlovenskiDelodajalecData(sharedInputs, currentSettings),
        sharedInputs,
        currentSettings: getSlovenskiDelodajalecSettings(currentSettings),
        oblika: "slovenskiDelodajalec",
      })}
    />
  );
}
