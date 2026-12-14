import type { Metadata } from "next";
import { PitchDeck } from "@/components/pitch/PitchDeck";

export const metadata: Metadata = {
  title: "Pitch · Pay-Mex-Bitinvestment",
};

export default function PitchPage() {
  return <PitchDeck />;
}
