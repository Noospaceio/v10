# Noospace — McKenna Edition (Next.js + Tailwind + wagmi + Supabase)

Mystische, any↔any Noosphere im Geist von Terence McKenna. Vercel-ready.

## Deploy (Vercel)
1. ZIP entpacken, Inhalte direkt ins GitHub-Repo-Root legen (package.json im Root).
2. Vercel: Import from GitHub → Framework automatisch Next.js.
3. Optional (für WalletConnect QR): Environment `NEXT_PUBLIC_WALLETCONNECT_ID` setzen.
   - MetaMask (Injected) funktioniert auch ohne diese Variable.

## Lokal
```bash
npm install
npm run dev
```
Öffne http://localhost:3000

## Supabase Tabelle
Erstelle `entries` mit Spalten:
- id: bigint, primary key, auto increment
- text: text
- symbol: text
- tags: text[]
- wallet: text
- date: timestamptz
- stars: int4
