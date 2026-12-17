import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./styles/globals.css";

import { GroceryListProvider } from "./context/GroceryListContext";
import { AuthProvider } from "../context/AuthContext";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Duggan Family Recipe App",
  description: "Family recipes and a shared grocery list",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AuthProvider>
          <GroceryListProvider>
            <div className="min-h-screen flex flex-col">
              {/* Navigation bar */}
              <header className="bg-green-700 text-white py-4 px-6 flex flex-wrap items-center justify-between gap-2 print:hidden">
                <Link href="/" className="text-2xl font-bold">
                  Recipe App
                </Link>
                <nav className="flex gap-4 text-lg">
                  <Link href="/recipes" className="hover:underline">Recipes</Link>
                  <Link href="/grocery-list" className="hover:underline">Grocery list</Link>
                </nav>
              </header>

              {/* Main content */}
              <main className="flex-grow container mx-auto p-6">{children}</main>

              {/* Footer */}
              <footer className="bg-gray-900 text-white text-center py-4 print:hidden">
                &copy; {new Date().getFullYear()} Recipe App
              </footer>
            </div>
          </GroceryListProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

