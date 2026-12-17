import type { Metadata } from "next";
import "./global.css";
import { QueryProvider } from "@/components/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { Figtree } from "next/font/google";
import { cn } from "@/lib/utils";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Recruitment ERP",
  description: "Internal HR & Recruitment Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn("font-sans", figtree.variable)}>
      <body className="bg-background text-foreground antialiased">
        <QueryProvider>{children}</QueryProvider>
        <Toaster position="top-right" richColors theme="dark" />
      </body>
    </html>
  );
}
