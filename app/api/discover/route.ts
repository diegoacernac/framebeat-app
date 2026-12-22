import { NextRequest, NextResponse } from "next/server";
import { discoverMedia } from "@/lib/tmdb";
import { parseDiscoverParams } from "@/lib/discover";
import { markRentOrBuyOnly } from "@/lib/rental";

// Devuelve una página de "¿Qué vemos?" con los mismos filtros de la URL.
// La usa el scroll infinito de DiscoverResults.
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  // Sin filtros = lo más popular en Perú (igual que la página)
  const { kind, filters } = parseDiscoverParams(Object.fromEntries(sp));

  const page = Math.max(1, Math.min(Number(sp.get("page")) || 1, 500));

  try {
    const { results, totalPages } = await discoverMedia({ ...filters, page });
    return NextResponse.json({ results: await markRentOrBuyOnly(kind, results), totalPages });
  } catch {
    return NextResponse.json({ error: "Error al cargar resultados" }, { status: 500 });
  }
}
