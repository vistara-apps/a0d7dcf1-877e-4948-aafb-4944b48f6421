import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from './components/ThemeProvider'
import { config } from './lib/wallet'
import { WagmiProvider } from 'wagmi'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

const queryClient = new QueryClient()

export const metadata: Metadata = {
  title: 'FairDraw Protocol',
  description: 'Trustless draws with on-chain insurance for complete peace of mind.',
  keywords: ['blockchain', 'lottery', 'fair draw', 'decentralized', 'insurance', 'Base'],
  authors: [{ name: 'FairDraw Protocol' }],
  openGraph: {
    title: 'FairDraw Protocol',
    description: 'Trustless draws with on-chain insurance for complete peace of mind.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <ThemeProvider defaultTheme="base">
              {children}
            </ThemeProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  )
}
