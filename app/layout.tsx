import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import PWARegister from "@/components/pwa-register";
import PWAInstallPrompt from "@/components/pwa-install-prompt";
import { Toaster, toast } from "sonner";
import "./globals.css";

toast.success("Cliente actualizado correctamente");
toast.error("No se pudo actualizar el cliente");
toast.warning("Revisá los datos ingresados");
toast.info("Procesando solicitud...");

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lalo Internet | Portal de Clientes",
  description: "Gestioná tu servicio de internet.",
  applicationName: "Lalo Internet",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Lalo Internet",
  },
};

export const viewport: Viewport = {
  themeColor: "#102B50",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PWARegister />
        <PWAInstallPrompt />
        <Toaster position="top-right" richColors closeButton duration={3000} />
        {children}
      </body>
    </html>
  );
}
