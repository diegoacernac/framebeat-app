import type { Metadata } from "next";

// La página es un componente de cliente y no puede declarar su propio título
export const metadata: Metadata = { title: "Entrar" };

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
