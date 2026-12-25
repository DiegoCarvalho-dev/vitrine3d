import type { Metadata } from "next";
import Link from "next/link";

import { StatusScreen } from "@/components/status-screen";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Página não encontrada | Vitrine 3D",
};

export default function NotFound() {
  return (
    <StatusScreen
      title="Página não encontrada"
      actions={
        <Link href="/" className={buttonVariants({ className: "h-11 px-5" })}>
          Ir para o início
        </Link>
      }
    >
      <p>O endereço pode estar errado ou a página não existe mais.</p>
    </StatusScreen>
  );
}
