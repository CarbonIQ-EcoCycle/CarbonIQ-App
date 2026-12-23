export type LocalBagSizeId = "MARGARINE" | "HALF" | "OLONKA" | "APAPAYE";
export type WholesalePackId = "POLYTHENE_BUNDLE" | "SACK" | "BAY";
export type SustainableSwapId = "FLEGT_TIMBER_KRAFT" | "PALM_EFB_PULP" | "LEAF_AND_CLAY";
export type FreightServiceId = "GHL_AIR_EXPRESS" | "GHL_SEA_TEMA" | "ECOWAS_ROAD" | "LOCAL_ACCRA";
export type OriginLaneId = "CHINA_ASIA" | "EUROPE_UK" | "WEST_AFRICA" | "GHANA_LOCAL";
export type KitchenFuelId = "CHARCOAL_WOOD" | "LPG_CYLINDER" | "PKS_COCONUT_BRIQUETTE" | "SOLAR_ELECTRIC";

export const LOCAL_BAG_SIZES: {
  id: LocalBagSizeId;
  label: string;
  localHint: string;
  foodCapacityKg: number;
  rubberWeightGrams: number;
}[] = [
  { id: "MARGARINE", label: "Margarine", localHint: "Small wrap / ~0.5 kg food portion", foodCapacityKg: 0.5, rubberWeightGrams: 4.5 },
  { id: "HALF", label: "Half", localHint: "Half-olonka takeaway / ~1.25 kg", foodCapacityKg: 1.25, rubberWeightGrams: 8.0 },
  { id: "OLONKA", label: "Olonka", localHint: "Standard market rubber / ~2.5 kg", foodCapacityKg: 2.5, rubberWeightGrams: 14.0 },
  { id: "APAPAYE", label: "Apapaye", localHint: "Heavy-duty market carrier / 5 kg+", foodCapacityKg: 5.0, rubberWeightGrams: 24.0 },
];

export const WHOLESALE_PACKS: {
  id: WholesalePackId;
  label: string;
  piecesPerPack: number;
  note: string;
}[] = [
  { id: "POLYTHENE_BUNDLE", label: "Polythene Bags Bundle", piecesPerPack: 100, note: "100 pcs / standard Makola bundle" },
  { id: "SACK", label: "Sack", piecesPerPack: 1000, note: "10 Bundles (1,000 pcs)" },
  { id: "BAY", label: "Bay (Bale)", piecesPerPack: 2500, note: "25 Bundles (2,500 pcs wholesale)" },
];

export const SUSTAINABLE_SWAPS: {
  id: SustainableSwapId;
  label: string;
  badge: string;
  kgCo2PerKgReplaced: number;
  perMealGramsCo2: number;
  detail: string;
}[] = [
  {
    id: "FLEGT_TIMBER_KRAFT",
    label: "Responsibly Sourced Timber (FLEGT / FSC Kraft & Wood Cutlery)",
    badge: "FLEGT-VPA LEGAL TIMBER",
    kgCo2PerKgReplaced: 1.18,
    perMealGramsCo2: 18,
    detail: "Ghana Forestry Commission FLEGT-VPA / FSC certified pulp bags, grease-resistant paper & wood cutlery — zero illegal logging.",
  },
  {
    id: "PALM_EFB_PULP",
    label: "Palm EFB Unlined Takeaway Packs (Post-2027 EPS Swap)",
    badge: "OIL-PALM RESIDUE",
    kgCo2PerKgReplaced: 0.65,
    perMealGramsCo2: 11,
    detail: "Molded from Ghanaian Empty Fruit Bunches (PALM_EFB_FIBER); compostable & zero forest timber cut.",
  },
  {
    id: "LEAF_AND_CLAY",
    label: "Waakye / Plantain Leaf Liner + Lead-Free Clay Craftware",
    badge: "INDIGENOUS ZERO-PLASTIC",
    kgCo2PerKgReplaced: 0.22,
    perMealGramsCo2: 4,
    detail: "Traditional dine-in & food-wrap system compatible with EcoCycle BSF organic recovery.",
  },
];

export const FREIGHT_SERVICES: {
  id: FreightServiceId;
  label: string;
  kgCo2PerKgKm: number;
  portDrayageKgCo2PerKg: number;
}[] = [
  { id: "GHL_AIR_EXPRESS", label: "GHL / DHL Air Express (Kotoka KIA)", kgCo2PerKgKm: 0.0006, portDrayageKgCo2PerKg: 0.04 },
  { id: "GHL_SEA_TEMA", label: "GHL Sea Container + Tema Port Clearing", kgCo2PerKgKm: 0.000016, portDrayageKgCo2PerKg: 0.03 },
  { id: "ECOWAS_ROAD", label: "ECOWAS Cross-Border Road Freight", kgCo2PerKgKm: 0.0001, portDrayageKgCo2PerKg: 0.01 },
  { id: "LOCAL_ACCRA", label: "Local Accra / Ghana Mill Direct", kgCo2PerKgKm: 0.00008, portDrayageKgCo2PerKg: 0.0 },
];

export const ORIGIN_LANES: { id: OriginLaneId; label: string; distanceKm: number }[] = [
  { id: "CHINA_ASIA", label: "China / Asia Import (~11,500 km)", distanceKm: 11500 },
  { id: "EUROPE_UK", label: "Europe / UK Import (~5,100 km)", distanceKm: 5100 },
  { id: "WEST_AFRICA", label: "Regional West Africa (~650 km)", distanceKm: 650 },
  { id: "GHANA_LOCAL", label: "Accra / Eastern / Western Ghana (~25 km)", distanceKm: 25 },
];

export const KITCHEN_FUELS: { id: KitchenFuelId; label: string; mealGramsCo2: number }[] = [
  { id: "CHARCOAL_WOOD", label: "Raw Forest Charcoal", mealGramsCo2: 420 },
  { id: "LPG_CYLINDER", label: "LPG Cylinder (NPA CRM)", mealGramsCo2: 195 },
  { id: "PKS_COCONUT_BRIQUETTE", label: "PKS / Coconut Husk Briquettes", mealGramsCo2: 95 },
  { id: "SOLAR_ELECTRIC", label: "Solar-Backed Electric / Pre-Cooled", mealGramsCo2: 45 },
];

const VIRGIN_LDPE_KG_CO2_PER_KG = 2.5;

export function computeWholesaleAndImportImpact(params: {
  sizeId: LocalBagSizeId;
  packId: WholesalePackId;
  packCount: number;
  swapId: SustainableSwapId;
  freightId: FreightServiceId;
  originId: OriginLaneId;
  customShipmentKg: number | null;
}) {
  const size = LOCAL_BAG_SIZES.find((s) => s.id === params.sizeId) ?? LOCAL_BAG_SIZES[2];
  const pack = WHOLESALE_PACKS.find((p) => p.id === params.packId) ?? WHOLESALE_PACKS[0];
  const swap = SUSTAINABLE_SWAPS.find((s) => s.id === params.swapId) ?? SUSTAINABLE_SWAPS[0];
  const freight = FREIGHT_SERVICES.find((f) => f.id === params.freightId) ?? FREIGHT_SERVICES[0];
  const origin = ORIGIN_LANES.find((o) => o.id === params.originId) ?? ORIGIN_LANES[0];

  const qty = Math.max(1, params.packCount || 1);
  const totalPieces = qty * pack.piecesPerPack;
  const rubberMassKg = Number(((totalPieces * size.rubberWeightGrams) / 1000).toFixed(2));
  const shipmentKg = params.customShipmentKg && params.customShipmentKg > 0 ? params.customShipmentKg : rubberMassKg;

  const rubberEmbodiedKgCo2 = Number((rubberMassKg * VIRGIN_LDPE_KG_CO2_PER_KG).toFixed(2));
  const swapEmbodiedKgCo2 = Number((rubberMassKg * swap.kgCo2PerKgReplaced).toFixed(2));

  const importFreightKgCo2 = Number(
    (shipmentKg * (origin.distanceKm * freight.kgCo2PerKgKm + freight.portDrayageKgCo2PerKg)).toFixed(2)
  );
  const localFreightKgCo2 = Number((shipmentKg * (25 * 0.00008)).toFixed(2));

  const totalCurrentKgCo2 = Number((rubberEmbodiedKgCo2 + importFreightKgCo2).toFixed(2));
  const totalLocalSwapKgCo2 = Number((swapEmbodiedKgCo2 + localFreightKgCo2).toFixed(2));
  const netSavedKgCo2 = Number(Math.max(0, totalCurrentKgCo2 - totalLocalSwapKgCo2).toFixed(2));
  const pctReduction = totalCurrentKgCo2 > 0 ? Math.round((netSavedKgCo2 / totalCurrentKgCo2) * 100) : 0;

  return {
    size,
    pack,
    swap,
    freight,
    origin,
    totalPieces,
    rubberMassKg,
    shipmentKg,
    rubberEmbodiedKgCo2,
    swapEmbodiedKgCo2,
    importFreightKgCo2,
    localFreightKgCo2,
    totalCurrentKgCo2,
    totalLocalSwapKgCo2,
    netSavedKgCo2,
    pctReduction,
  };
}

export function computeIndividualMealFootprint(params: {
  sizeId: LocalBagSizeId;
  useSustainableSwap: boolean;
  swapId: SustainableSwapId;
  freightId: FreightServiceId;
  originId: OriginLaneId;
  fuelId: KitchenFuelId;
  mealsPerWeek: number;
}) {
  const size = LOCAL_BAG_SIZES.find((s) => s.id === params.sizeId) ?? LOCAL_BAG_SIZES[2];
  const swap = SUSTAINABLE_SWAPS.find((s) => s.id === params.swapId) ?? SUSTAINABLE_SWAPS[0];
  const freight = FREIGHT_SERVICES.find((f) => f.id === params.freightId) ?? FREIGHT_SERVICES[0];
  const origin = ORIGIN_LANES.find((o) => o.id === params.originId) ?? ORIGIN_LANES[0];
  const fuel = KITCHEN_FUELS.find((k) => k.id === params.fuelId) ?? KITCHEN_FUELS[0];

  const rubberMealGramsCo2 = Math.round(size.rubberWeightGrams * VIRGIN_LDPE_KG_CO2_PER_KG + 22);
  const packagingGramsCo2 = params.useSustainableSwap ? swap.perMealGramsCo2 : rubberMealGramsCo2;

  // Assume ~0.18 kg imported packaging/specialty food share per meal when importing
  const importShareKg = params.originId === "GHANA_LOCAL" ? 0.05 : 0.18;
  const freightGramsCo2 = Math.round(
    importShareKg * (origin.distanceKm * freight.kgCo2PerKgKm + freight.portDrayageKgCo2PerKg) * 1000
  );

  const fuelGramsCo2 = fuel.mealGramsCo2;
  const totalMealGramsCo2 = packagingGramsCo2 + freightGramsCo2 + fuelGramsCo2;

  // Baseline: Imported rubber + GHL Air/Sea + raw charcoal
  const baselineGramsCo2 = rubberMealGramsCo2 + freightGramsCo2 + 420;
  const savedPerMealGrams = Math.max(0, baselineGramsCo2 - totalMealGramsCo2);
  const annualKgCo2 = Number(((totalMealGramsCo2 * Math.max(1, params.mealsPerWeek) * 52) / 1000).toFixed(1));
  const annualSavedKgCo2 = Number(((savedPerMealGrams * Math.max(1, params.mealsPerWeek) * 52) / 1000).toFixed(1));

  return {
    packagingGramsCo2,
    freightGramsCo2,
    fuelGramsCo2,
    totalMealGramsCo2,
    savedPerMealGrams,
    annualKgCo2,
    annualSavedKgCo2,
  };
}