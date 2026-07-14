import type { Metadata } from 'next'
import './globals.css'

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
      <body className="h-full flex flex-col bg-(--color-bg)" suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
