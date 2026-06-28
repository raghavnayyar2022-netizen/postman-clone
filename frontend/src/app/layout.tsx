import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/store/appStore";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "API Client — Postman Clone",
  description: "A functional API client for building, sending, and inspecting HTTP requests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full h-full flex flex-col" style={{ fontFamily: "var(--pm-sans)" }}>
        <AppProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--pm-bg)",
                color: "var(--pm-text)",
                border: "1px solid var(--pm-border)",
                fontSize: "12.5px",
              },
            }}
          />
        </AppProvider>
      </body>
    </html>
  );
}
