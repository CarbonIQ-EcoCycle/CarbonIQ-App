import { SuiteIcon } from "./SuiteIcons";
import React from "react";

interface MarkProps {
  className?: string;
}

/** Fired Ghanaian clay asanka bowl cradling a sprouting leaf + subtle Sankofa curve */
export function HeaderBrandMark({ className = "h-9 w-9" }: MarkProps) {
  return (
    <SuiteIcon name="clean-supply" size={22} tone="ochre" className="h-5 w-5 shrink-0" />
  );
}

/** Symmetric circular mark for switching to EcoCycle Field OS */
export function EcoCycleSwitchMark({ className = "h-5 w-5" }: MarkProps) {
  return (
    <SuiteIcon name="waste-scan" size={20} tone="cyan" className={className} />
  );
}

export default HeaderBrandMark;