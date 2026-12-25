"use client";

import { useEffect } from "react";

import { StatusScreen } from "@/components/status-screen";
import { Button } from "@/components/ui/button";

/**
 * Something broke while showing the page (e.g. the database is out). Plain
 * words and a way to try again; the technical message stays in the console.
 */
export function ErrorScreen({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusScreen
      title="Não foi possível abrir esta página"
      actions={
        <Button className="h-11 px-5" onClick={() => retry()}>
          Tentar de novo
        </Button>
      }
    >
      <p>
        Foi um problema nosso, não seu. Espere alguns segundos e tente de novo.
      </p>
    </StatusScreen>
  );
}
