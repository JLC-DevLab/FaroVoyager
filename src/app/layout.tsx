import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Faro Voyager | Un mensaje, un día luz",
  description: "Observatorio interactivo y proyecto independiente de simulación científica de mensajes simbólicos hacia Voyager 1.",
};

export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="es"><body>{children}</body></html>;
}
