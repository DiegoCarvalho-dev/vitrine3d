import { describe, expect, it } from "vitest";

import {
  checkedAtLabel,
  deliveryLabel,
  lowestPublicPrice,
  statusCounts,
  creciLabel,
} from "./format";

describe("textos do tour", () => {
  it("sem data de entrega = pronto para morar", () => {
    expect(deliveryLabel(null)).toBe("Pronto para morar");
    const today = new Date("2026-11-21T12:00:00Z");
    expect(deliveryLabel("2028-06-30", today)).toBe(
      "Entrega prevista para junho de 2028",
    );
    expect(deliveryLabel("2024-03-01", today)).toBe(
      "Pronto para morar (entregue em março de 2024)",
    );
  });

  it("informações conferidas (sem pular de dia por fuso)", () => {
    expect(checkedAtLabel("2026-11-01")).toBe(
      "Informações conferidas em 1 de novembro de 2026",
    );
    expect(checkedAtLabel(null)).toBeNull();
  });

  it("conta unidades por status", () => {
    expect(
      statusCounts([
        { status: "disponivel" },
        { status: "vendido" },
        { status: "disponivel" },
      ]),
    ).toEqual({ disponivel: 2, reservado: 0, vendido: 1 });
  });

  it("'a partir de' ignora sob consulta e vendidas", () => {
    expect(
      lowestPublicPrice([
        { preco_publico: 300000, status: "vendido" },
        { preco_publico: null, status: "disponivel" },
        { preco_publico: 450000, status: "disponivel" },
        { preco_publico: 420000, status: "reservado" },
      ]),
    ).toBe(420000);
    expect(
      lowestPublicPrice([{ preco_publico: null, status: "disponivel" }]),
    ).toBeNull();
  });
});

describe("creciLabel (#113)", () => {
  it("não repete a palavra quando o corretor já escreveu CRECI", () => {
    expect(creciLabel("CRECI-SP 123456")).toBe("CRECI-SP 123456");
    expect(creciLabel("creci 123456-F")).toBe("creci 123456-F");
  });

  it("acrescenta CRECI quando vem só o número", () => {
    expect(creciLabel(" 123456-F ")).toBe("CRECI 123456-F");
  });
});
