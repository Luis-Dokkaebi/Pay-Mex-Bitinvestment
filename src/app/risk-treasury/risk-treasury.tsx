"use client";

import { useState } from "react";
import { Tabs } from "@/components/ui";
import { RiskTab } from "./risk-tab";
import { FxTab } from "./fx-tab";
import { TreasuryTab } from "./treasury-tab";

const TABS = [
  { id: "risk", label: "Risk Intelligence" },
  { id: "fx", label: "FX Shield" },
  { id: "treasury", label: "Treasury Intelligence" },
] as const;

export function RiskTreasury() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("risk");
  return (
    <div>
      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "risk" && <RiskTab />}
      {tab === "fx" && <FxTab />}
      {tab === "treasury" && <TreasuryTab />}
    </div>
  );
}
