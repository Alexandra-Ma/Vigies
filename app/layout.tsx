import type { Metadata } from 'next'
import './globals.css'
import { TopBar } from '@/components/layout/TopBar'

export const metadata: Metadata = {
  title: 'Vigies — Maraude',
  description: "Application de gestion des maraudes et de l'accueil au centre",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){var t=localStorage.getItem('theme');if(t)document.documentElement.setAttribute('data-theme',t)})()` }} />
      </head>
      <body className="h-full flex flex-col bg-(--color-bg)">
        <TopBar />
        <main className="flex-1 min-h-0 overflow-auto">
          <div className="max-w-6xl mx-auto px-4 py-5 sm:px-6 sm:py-8 w-full">
            {children}
          </div>
        </main>
      </body>
    </html>
  )
}
