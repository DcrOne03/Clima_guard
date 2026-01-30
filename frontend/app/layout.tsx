/**
 * Main Layout
 */

import type { Metadata } from 'next'
import { WalletProvider } from '../contexts/WalletContext'
import './globals.css'

export const metadata: Metadata = {
  title: 'ClimateGuard - Decentralized Climate Insurance',
  description: 'Parametric insurance for farmers on Cardano blockchain',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  )
}
