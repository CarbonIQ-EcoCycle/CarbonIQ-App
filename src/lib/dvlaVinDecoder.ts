// CO2 E.D.G.E. // Mobility & Supply (CarbonIQ) â€” Offline VIN / Chassis Frame Decoder
// Flags Japanese domestic 9-12 char chassis codes (original RHD indicator) vs 17-char ISO VINs
// and prepares non-official checklists for Ghana DVLA Feb 1, 2027 RFID-plate onboarding.
// Guardrail: Informational triage only; never impersonates DVLA or GRA Customs.

export interface VinDecodeResult {
  rawInput: string;
  normalized: string;
  format: "ISO_17_VIN" | "JDM_CHASSIS_FRAME" | "UNKNOWN_FORMAT";
  likelyOriginalDrive: "LHD_OR_GLOBAL" | "LIKELY_ORIGINAL_RHD_JDM" | "INSPECT_PHYSICALLY";
  wmiOrPrefix: string;
  abosseyOkaiFitmentNote: string;
  rhdAct891Advisory: string;
  dvla2027Checklist: string[];
}

const JDM_FRAME_REGEX = /^[A-Z0-9]{2,6}-[0-9]{5,7}$/;
const ISO_VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;

export function decodeVehicleFrameOffline(input: string): VinDecodeResult {
  const cleaned = input.trim().toUpperCase().replace(/\s+/g, "");
  const checklist = [
    "Physical vehicle inspection ready for DVLA digital onboarding (RFID plates launch Feb 1, 2027; GH\u20B5 400 fee for new registrations)",
    "Original Customs Bill of Entry / clearance documentation",
    "Valid Ghana Card of registered owner",
    "Ownership transfer reminder: Under 2027 RFID rules, seller retains/removes existing plate on sale and buyer obtains a fresh registration number",
  ];

  if (JDM_FRAME_REGEX.test(cleaned)) {
    const prefix = cleaned.split("-")[0];
    return {
      rawInput: input,
      normalized: cleaned,
      format: "JDM_CHASSIS_FRAME",
      likelyOriginalDrive: "LIKELY_ORIGINAL_RHD_JDM",
      wmiOrPrefix: prefix,
      abosseyOkaiFitmentNote:
        "Japanese domestic chassis code detected (e.g., NZE141/NCP/DBA). If converted to LHD, physically match steering rack, brake booster lines, wiper linkage, and headlamp beam-aim cutoffs against removed sample at Abossey Okai.",
      rhdAct891Advisory:
        "Customs Act 2015 (Act 891, Sec. 58) restricts RHD vehicle imports without a Ministry of Transport permit. Verify official GRA Customs / DVLA clearance status directly.",
      dvla2027Checklist: checklist,
    };
  }

  if (ISO_VIN_REGEX.test(cleaned)) {
    const wmi = cleaned.slice(0, 3);
    const isJapanWmi = wmi.startsWith("J");
    return {
      rawInput: input,
      normalized: cleaned,
      format: "ISO_17_VIN",
      likelyOriginalDrive: isJapanWmi ? "INSPECT_PHYSICALLY" : "LHD_OR_GLOBAL",
      wmiOrPrefix: wmi,
      abosseyOkaiFitmentNote:
        "Standard 17-character ISO 3779 VIN verified offline. Match full VIN plus removed mechanical sample for Lane A Abossey Okai parts; escalate any EV 300-800V faults strictly to Lane B certified HV bays.",
      rhdAct891Advisory:
        isJapanWmi
          ? "Japan-built export VIN (WMI 'J'): confirm factory LHD specification on firewall plate and Customs Bill of Entry."
          : "Global 17-character ISO VIN; verify steering configuration physically on pre-purchase inspection.",
      dvla2027Checklist: checklist,
    };
  }

  return {
    rawInput: input,
    normalized: cleaned,
    format: "UNKNOWN_FORMAT",
    likelyOriginalDrive: "INSPECT_PHYSICALLY",
    wmiOrPrefix: cleaned.slice(0, 4) || "N/A",
    abosseyOkaiFitmentNote:
      "Unrecognized frame length. Enter either a 17-character ISO VIN (no I, O, Q) or a hyphenated Japanese chassis code (e.g., NZE141-6012345).",
    rhdAct891Advisory:
      "Confirm physical chassis stamp on firewall/door jamb matches Customs Bill of Entry before purchase.",
    dvla2027Checklist: checklist,
  };
}