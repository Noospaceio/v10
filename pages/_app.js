import '@/styles/globals.css'
import { WagmiConfig, createConfig, http } from 'wagmi'
import { mainnet, polygon } from 'wagmi/chains'
import { injected } from 'wagmi/connectors'
import { walletConnect } from 'wagmi/connectors'

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_ID || 'demo-project-id-change-me'

const config = createConfig({
  chains: [mainnet, polygon],
  connectors: [
    injected({ shimDisconnect: true }),
    walletConnect({ projectId })
  ],
  transports: {
    [mainnet.id]: http(),
    [polygon.id]: http(),
  }
})

export default function App({ Component, pageProps }) {
  return (
    <WagmiConfig config={config}>
      <Component {...pageProps} />
    </WagmiConfig>
  )
}
