import type { Metadata } from "next";
import { Geist, Geist_Mono, Fraunces } from "next/font/google";
import { Suspense } from "react";
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
} from "@clerk/nextjs";
import Sidebar from "../src/components/sidebar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Invoice App",
  description: "Create invoices, track payments, and manage clients.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider>
          <Suspense>
            <Show when="signed-out">
              <header className="flex items-center justify-end gap-4 border-b p-4">
                <SignInButton />
                <SignUpButton />
              </header>
              {children}
            </Show>
            <Show when="signed-in">
              <div className="flex flex-1 flex-col md:flex-row">
                <Sidebar />
                <div className="min-w-0 flex-1">{children}</div>
              </div>
            </Show>
          </Suspense>
        </ClerkProvider>
      </body>
    </html>
  );
}