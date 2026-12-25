"use client";

import { ErrorScreen } from "@/components/error-screen";

import "./globals.css";

// Only when the root layout itself fails: it needs its own <html>.
export default function GlobalError(props: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="pt-BR">
      <body className="font-sans">
        <title>Erro | Vitrine 3D</title>
        <ErrorScreen {...props} />
      </body>
    </html>
  );
}
