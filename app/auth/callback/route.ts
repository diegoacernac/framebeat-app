import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_NEXT = "/onboarding/username";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Se arma como URL y se compara el origen: "@otro-sitio.com" pegado a
  // nuestro dominio mandaría a la persona a otra web tras iniciar sesión
  const next = new URL(searchParams.get("next") ?? DEFAULT_NEXT, origin);
  const destination = next.origin === origin ? next : new URL(DEFAULT_NEXT, origin);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(destination);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}