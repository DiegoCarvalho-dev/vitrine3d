import type { Metadata } from "next";

import { StatusScreen } from "@/components/status-screen";

export const metadata: Metadata = {
  title: "Tour não disponível | Vitrine 3D",
};

// A tour or unit that was unpublished, or a mistyped link (issue #113, U2).
export default function TourNotFound() {
  return (
    <StatusScreen title="Este tour não está disponível">
      <p>
        O link pode estar incompleto, ou o imóvel saiu do ar. Peça um link novo
        ao corretor que enviou este.
      </p>
    </StatusScreen>
  );
}
