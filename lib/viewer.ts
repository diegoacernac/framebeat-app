import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Viewer = { id: string };

// Quién mira, para decidir qué se le muestra. Comprueba la firma y el
// vencimiento de la sesión aquí mismo, sin consultar a Supabase en cada página.
// A cambio, una sesión cerrada desde otro dispositivo sigue valiendo hasta que
// vence su token (1 hora): todo lo que guarde o borre debe usar
// supabase.auth.getUser(), que sí lo consulta.
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data ? { id: data.claims.sub } : null;
});
