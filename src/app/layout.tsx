import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./styles/globals.css";

import { GroceryListProvider } from "./context/GroceryListContext";
import { AuthProvider } from "../context/AuthContext";
import { RecipesProvider } from "../context/RecipesContext";
import SiteHeader from "./components/SiteHeader";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Duggan Family Recipes",
  description: "Family recipes and a shared grocery list",
};

export const viewport: Viewport = {
  themeColor: "#1c2841",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} antialiased`}>
        <AuthProvider>
          <RecipesProvider>
          <GroceryListProvider>
            <div className="min-h-screen flex flex-col">
              <SiteHeader />
              <main className="flex-grow w-full max-w-6xl mx-auto px-4 py-8 sm:px-6">{children}</main>
              <footer className="bg-smoky text-silver text-center py-6 text-sm print:hidden">
                <p>
                  Made with love in the <span className="text-gold font-semibold">Duggan</span> family kitchen
                </p>
                <p className="mt-1 text-silver/70">&copy; {new Date().getFullYear()}</p>
              </footer>
            </div>
          </GroceryListProvider>
          </RecipesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
