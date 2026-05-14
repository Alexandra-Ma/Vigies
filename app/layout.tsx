import type { Metadata } from 'next'
import './globals.css'
import { TopBar } from '@/components/layout/TopBar'

export const metadata: Metadata = {
  title: 'Vigies — Maraude',
  description: "Application de gestion des maraudes et de l'accueil au centre",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="h-full flex flex-col bg-[var(--color-bg)]">
        <TopBar />
        <main className="flex-1 min-h-0 overflow-auto">
          <div className="max-w-6xl mx-auto px-6 py-8 w-full">
            {children}
          </div>
        </main>
      </body>
    </html>
  )
}
