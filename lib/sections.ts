export interface SectionMeta {
  id: string;
  label: string;
}

export const SECTIONS: SectionMeta[] = [
  { id: "overview", label: "Executive Overview" },
  { id: "products", label: "Pay Mex Products" },
  { id: "kiilonova", label: "Kiilonova Evolution Engine" },
  { id: "quant-lab", label: "BitInvestment Quant Lab" },
  { id: "fund-advantage", label: "Fund Technology Advantage" },
  { id: "investor-economics", label: "Investor Economics" },
  { id: "market", label: "Mexico–China Market Model" },
  { id: "ebitda", label: "EBITDA & Pricing Simulator" },
  { id: "series-a", label: "Series A & Dilution" },
  { id: "partnership", label: "Partnership Proposal" },
  { id: "data-room", label: "Data Room" },
];
