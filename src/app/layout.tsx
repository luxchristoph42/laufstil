import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "StrideAI – Laufband KI-Analyse",
  description: "Echtzeit-Laufstilanalyse mit Google MediaPipe",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="bg-zinc-950 text-white antialiased">{children}</body>
    </html>
  );
}
