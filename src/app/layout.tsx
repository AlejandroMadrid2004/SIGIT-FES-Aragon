import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Sidebar from "@/components/Sidebar"; 
import { cookies } from "next/headers"; // Importamos para detectar la sesión
import "./globals.css"; // Asegúrate de tener tus estilos globales

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SIGIT - FES Aragón",
  description: "Sistema Integral de Gestión de Incidencias Técnicas",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // 1. Verificamos si hay una sesión activa desde el servidor
  const cookieStore = await cookies();
  const estaLogueado = cookieStore.has("rolUsuario");

  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="bg-slate-50 text-slate-900">
        <div className="flex">
          {/* 2. El Sidebar solo se renderiza si hay sesión */}
          {estaLogueado && <Sidebar />}
          
          {/* 3. Ajuste dinámico del margen */}
          {/* Si está logueado, aplica ml-64. Si no, ocupa toda la pantalla. */}
          <main className={`flex-1 min-h-screen ${estaLogueado ? "ml-64" : "ml-0"}`}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
