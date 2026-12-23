export type LocalBagSizeId = "MARGARINE" | "HALF" | "OLONKA" | "APAPAYE";
export type WholesalePackId = "POLYTHENE_BUNDLE" | "SACK" | "BAY";
export type SustainableSwapId = "FLEGT_TIMBER_KRAFT" | "PALM_EFB_PULP" | "LEAF_AND_CLAY";
export type FreightServiceId = "GHL_SEA_TEMA" | "GHL_AIR_EXPRESS" | "ECOWAS_ROAD" | "LOCAL_ACCRA";
export type OriginLaneId = "CHINA_ASIA" | "EUROPE_UK" | "WEST_AFRICA" | "GHANA_LOCAL";
export type KitchenFuelId = "CHARCOAL_WOOD" | "LPG_CYLINDER" | "PKS_COCONUT_BRIQUETTE" | "SOLAR_ELECTRIC";

export const DEFAULT_FREIGHT_ID: FreightServiceId = "GHL_SEA_TEMA";

// Cradle-to-gate virgin LDPE granulate (~1.87 kg CO2e/kg, PlasticsEurope LCI)
// plus blown-film extrusion & bag conversion (~0.63 kg CO2e/kg).
export const VIRGIN_LDPE_KG_CO2_PER_KG = 2.5;
export const VIRGIN_LDPE_SOURCE =
  "PlasticsEurope Public LCI (LDPE granulate ~1.87 kg CO2e/kg cradle-to-gate) + blown-film bag conversion estimate (~2.50 kg CO2e/kg total).";

export const FOOTPRINT_METHODOLOGY_SOURCES: {
  domain: string;
  citation: string;
  scopeNote: string;
}[] = [
  {
    domain: "Maritime & Air Freight",
    citation: "UK DESNZ (formerly DEFRA) 2025 Government GHG Conversion Factors for Company Reporting",
    scopeNote:
      "Average container ship = 0.016 kg CO2e/t-km (0.000016 kg/kg-km); long-haul dedicated air freight = 0.531 kg CO2e/t-km without radiative forcing (0.899 with RF); average laden HGV road = ~0.10 kg CO2e/t-km.",
  },
  {
    domain: "Virgin LDPE Packaging",
    citation: "PlasticsEurope Public LCI Database (LDPE Eco-profile)",
    scopeNote:
      "Cradle-to-gate LDPE granulate (~1.87 kg CO2e/kg) plus film extrusion/conversion (~2.50 kg CO2e/kg). Per-meal LDPE baseline includes +22 g CO2e end-of-life/litter overhead estimate.",
  },
  {
    domain: "Cooking Fuels & Stove Efficiency",
    citation:
      "IPCC 2006 / 2019 Refinement (Vol. 2 & Ch. 4 Table 4.3.3 charcoal production); Clean Cooking Alliance MRV Framework (2022); WHO Indoor Air Quality Guidelines",
    scopeNote:
      "Per-meal fuel values are comparative planning estimates assuming typical urban Ghanaian stove efficiency and partial non-renewable biomass (fNRB); field fuel-weighing studies should replace defaults before formal MRV claims.",
  },
  {
    domain: "Ghana Electricity Grid",
    citation: "Ghana BUR4 to UNFCCC (2024: 0.40 kg CO2/kWh) & Ember Yearly Electricity Data (2024 lifecycle avg: 0.461 kg CO2e/kWh)",
    scopeNote:
      "Solar-backed/midday pre-cooled electric cooking assumes ~0.25 kWh/meal shifted into Accra's 11:00-14:00 GMT lower-carbon solar window (~0.18 kg CO2e/kWh).",
  },
];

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
  source: string;
}[] = [
  {
    id: "FLEGT_TIMBER_KRAFT",
    label: "Responsibly Sourced Timber (FLEGT / FSC Kraft & Wood Cutlery)",
    badge: "FLEGT-VPA LEGAL TIMBER",
    kgCo2PerKgReplaced: 1.18,
    perMealGramsCo2: 18,
    detail:
      "Ghana Forestry Commission FLEGT-VPA / FSC certified pulp bags, grease-resistant paper & wood cutlery - zero illegal logging.",
    source: "Comparative unbleached kraft pulp LCA estimate (~1.18 kg CO2e/kg cradle-to-gate; verify against supplier FSC/PEFC EPD).",
  },
  {
    id: "PALM_EFB_PULP",
    label: "Palm EFB Unlined Takeaway Packs (Post-2027 EPS Swap)",
    badge: "OIL-PALM RESIDUE",
    kgCo2PerKgReplaced: 0.65,
    perMealGramsCo2: 11,
    detail: "Molded from Ghanaian Empty Fruit Bunches (PALM_EFB_FIBER); compostable & zero forest timber cut.",
    source: "Agricultural-residue molded fiber estimate (~0.65 kg CO2e/kg; excludes virgin timber harvesting; pending local mill LCA).",
  },
  {
    id: "LEAF_AND_CLAY",
    label: "Waakye / Plantain Leaf Liner + Lead-Free Clay Craftware",
    badge: "INDIGENOUS ZERO-PLASTIC",
    kgCo2PerKgReplaced: 0.22,
    perMealGramsCo2: 4,
    detail: "Traditional dine-in & food-wrap system compatible with EcoCycle BSF organic recovery.",
    source: "Amortized multi-use clayware & local leaf harvest estimate (~0.22 kg CO2e/kg equivalent; assumes >=50 reuse cycles).",
  },
];

// Ordered with Sea Container (Tema) first as the realistic bulk-import default.
export const FREIGHT_SERVICES: {
  id: FreightServiceId;
  label: string;
  kgCo2PerKgKm: number;
  portDrayageKgCo2PerKg: number;
  source: string;
}[] = [
  {
    id: "GHL_SEA_TEMA",
    label: "GHL Sea Container + Tema Port Clearing",
    kgCo2PerKgKm: 0.000016,
    portDrayageKgCo2PerKg: 0.03,
    source: "UK DESNZ (DEFRA) 2025: 0.016 kg CO2e/t-km average container ship + 0.03 kg/kg Tema port drayage estimate.",
  },
  {
    id: "GHL_AIR_EXPRESS",
    label: "GHL / DHL Air Express (Kotoka KIA)",
    kgCo2PerKgKm: 0.000531,
    portDrayageKgCo2PerKg: 0.04,
    source: "UK DESNZ (DEFRA) 2025: 0.531 kg CO2e/t-km long-haul air freight (without RF; 0.899 with RF) + 0.04 kg/kg airport drayage.",
  },
  {
    id: "ECOWAS_ROAD",
    label: "ECOWAS Cross-Border Road Freight",
    kgCo2PerKgKm: 0.0001,
    portDrayageKgCo2PerKg: 0.01,
    source: "UK DESNZ (DEFRA) 2025 / GLEC order-of-magnitude average laden HGV (~0.10 kg CO2e/t-km) + border handling.",
  },
  {
    id: "LOCAL_ACCRA",
    label: "Local Accra / Ghana Mill Direct",
    kgCo2PerKgKm: 0.00008,
    portDrayageKgCo2PerKg: 0.0,
    source: "UK DESNZ (DEFRA) 2025 regional rigid/articulated truck benchmark (~0.08 kg CO2e/t-km, 25 km local haul).",
  },
];

export const ORIGIN_LANES: { id: OriginLaneId; label: string; distanceKm: number }[] = [
  { id: "CHINA_ASIA", label: "China / Asia Import (~11,500 km)", distanceKm: 11500 },
  { id: "EUROPE_UK", label: "Europe / UK Import (~5,100 km)", distanceKm: 5100 },
  { id: "WEST_AFRICA", label: "Regional West Africa (~650 km)", distanceKm: 650 },
  { id: "GHANA_LOCAL", label: "Accra / Eastern / Western Ghana (~25 km)", distanceKm: 25 },
];

export const KITCHEN_FUELS: {
  id: KitchenFuelId;
  label: string;
  mealGramsCo2: number;
  source: string;
}[] = [
  {
    id: "CHARCOAL_WOOD",
    label: "Raw Forest Charcoal",
    mealGramsCo2: 420,
    source:
      "Comparative estimate aligned with IPCC 2006/2019 (Table 4.3.3 charcoal kiln + fNRB) & CCA MRV Framework; upper-bound LCAs can exceed 420 g/meal.",
  },
  {
    id: "LPG_CYLINDER",
    label: "LPG Cylinder (NPA CRM)",
    mealGramsCo2: 195,
    source: "IPCC 2006 Vol. 2 LPG combustion factor (~63.1 kg CO2/GJ) at WHO clean-stove thermal efficiency (~55-60%).",
  },
  {
    id: "PKS_COCONUT_BRIQUETTE",
    label: "PKS / Coconut Husk Briquettes",
    mealGramsCo2: 95,
    source:
      "Waste-biomass feedstock estimate (IPCC biogenic CO2 exclusion + non-CO2 CH4/N2O & carbonization/binding overhead per CCA MRV Guidance).",
  },
  {
    id: "SOLAR_ELECTRIC",
    label: "Solar-Backed Electric / Pre-Cooled",
    mealGramsCo2: 45,
    source:
      "Midday solar-assisted induction estimate (~0.25 kWh/meal x ~0.18 kg CO2e/kWh); grid-average Ghana BUR4 (0.40) / Ember 2024 (0.461 kg/kWh) yields ~100-115 g/meal.",
  },
];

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
  const freight =
    FREIGHT_SERVICES.find((f) => f.id === params.freightId) ??
    FREIGHT_SERVICES.find((f) => f.id === DEFAULT_FREIGHT_ID) ??
    FREIGHT_SERVICES[0];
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
  const freight =
    FREIGHT_SERVICES.find((f) => f.id === params.freightId) ??
    FREIGHT_SERVICES.find((f) => f.id === DEFAULT_FREIGHT_ID) ??
    FREIGHT_SERVICES[0];
  const origin = ORIGIN_LANES.find((o) => o.id === params.originId) ?? ORIGIN_LANES[0];
  const fuel = KITCHEN_FUELS.find((k) => k.id === params.fuelId) ?? KITCHEN_FUELS[0];

  const rubberMealGramsCo2 = Math.round(size.rubberWeightGrams * VIRGIN_LDPE_KG_CO2_PER_KG + 22);
  const packagingGramsCo2 = params.useSustainableSwap ? swap.perMealGramsCo2 : rubberMealGramsCo2;

  // Imported packaging/specialty share (~0.18 kg) vs. local Ghanaian swap haul (0.05 kg over 25 km)
  const importShareKg = params.originId === "GHANA_LOCAL" ? 0.05 : 0.18;
  const importFreightGramsCo2 = Math.round(
    importShareKg * (origin.distanceKm * freight.kgCo2PerKgKm + freight.portDrayageKgCo2PerKg) * 1000
  );
  const localFreightGramsCo2 = Math.round(0.05 * (25 * 0.00008) * 1000);
  const freightGramsCo2 = params.useSustainableSwap ? localFreightGramsCo2 : importFreightGramsCo2;

  const fuelGramsCo2 = fuel.mealGramsCo2;
  const totalMealGramsCo2 = packagingGramsCo2 + freightGramsCo2 + fuelGramsCo2;

  // Baseline: Imported virgin LDPE rubber + selected import freight + raw forest charcoal (420 g/meal)
  const baselineGramsCo2 = rubberMealGramsCo2 + importFreightGramsCo2 + 420;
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