'use client'

import { useState, useEffect } from 'react'
import { useMiniKit } from '@worldcoin/minikit-react'
import { useReadContract } from 'wagmi'
import { CONTRACTS, HUMAN_BOND_ABI } from '@/lib/contracts'
import { HomeScreen }     from '@/components/screens/HomeScreen'
import { ProposeScreen }  from '@/components/screens/ProposeScreen'
import { InboxScreen }    from '@/components/screens/InboxScreen'
import { DashboardScreen } from '@/components/screens/DashboardScreen'
import { DivorceScreen }  from '@/components/screens/DivorceScreen'

export type Screen = 'home' | 'propose' | 'inbox' | 'dashboard' | 'dissolve'

export default function App() {
  const { isInstalled, walletAddress } = useMiniKit()
  const [screen, setScreen] = useState<Screen>('home')

  const address = walletAddress as `0x${string}` | undefined

  // Read dashboard state for logged-in user
  const { data: dashboard, refetch: refetchDashboard } = useReadContract({
    address: CONTRACTS.HumanBond,
    abi: HUMAN_BOND_ABI,
    functionName: 'getUserDashboard',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  })

  // Count incoming proposals for badge
  const { data: proposals, refetch: refetchProposals } = useReadContract({
    address: CONTRACTS.HumanBond,
    abi: HUMAN_BOND_ABI,
    functionName: 'getIncomingProposals',
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  })

  const isMarried     = dashboard?.isMarried ?? false
  const partner       = dashboard?.partner
  const pendingYield  = dashboard?.pendingYield ?? 0n
  const inboxCount    = proposals?.length ?? 0

  function refetch() {
    refetchDashboard()
    refetchProposals()
  }

  // Auto-navigate married users to dashboard
  useEffect(() => {
    if (isMarried && screen === 'home') setScreen('dashboard')
  }, [isMarried])

  if (!isInstalled) {
    return <NotInWorldApp />
  }

  return (
    <>
      {/* Header */}
      <header className="app-header">
        <div className="logo">Human<span>Bond</span></div>
        {address && (
          <div className="address-pill">
            {address.slice(0, 6)}…{address.slice(-4)}
          </div>
        )}
      </header>

      {/* Screen content */}
      <main className="main-content fade-in" key={screen}>
        {screen === 'home'      && <HomeScreen      onNavigate={setScreen} isMarried={isMarried} />}
        {screen === 'propose'   && <ProposeScreen   onNavigate={setScreen} refetch={refetch} address={address} />}
        {screen === 'inbox'     && <InboxScreen     onNavigate={setScreen} refetch={refetch} address={address} proposals={proposals ?? []} />}
        {screen === 'dashboard' && <DashboardScreen onNavigate={setScreen} refetch={refetch} address={address} partner={partner} pendingYield={pendingYield} />}
        {screen === 'dissolve'  && <DivorceScreen   onNavigate={setScreen} refetch={refetch} address={address} partner={partner} />}
      </main>

      {/* Bottom nav (only when logged in and world app ready) */}
      {address && (
        <BottomNav
          screen={screen}
          onNavigate={setScreen}
          inboxCount={inboxCount}
          isMarried={isMarried}
        />
      )}
    </>
  )
}

function BottomNav({
  screen, onNavigate, inboxCount, isMarried
}: {
  screen: Screen
  onNavigate: (s: Screen) => void
  inboxCount: number
  isMarried: boolean
}) {
  return (
    <nav className="bottom-nav">
      <button className={`nav-item ${screen === 'home' ? 'active' : ''}`} onClick={() => onNavigate('home')}>
        <span className="nav-icon">◈</span>
        Home
      </button>

      {!isMarried && (
        <button className={`nav-item ${screen === 'propose' ? 'active' : ''}`} onClick={() => onNavigate('propose')}>
          <span className="nav-icon">⊕</span>
          Propose
        </button>
      )}

      <button
        className={`nav-item ${screen === 'inbox' ? 'active' : ''}`}
        onClick={() => onNavigate('inbox')}
        style={{ position: 'relative' }}
      >
        <span className="nav-icon">⊜</span>
        Inbox
        {inboxCount > 0 && <span className="nav-badge">{inboxCount}</span>}
      </button>

      {isMarried && (
        <button className={`nav-item ${screen === 'dashboard' ? 'active' : ''}`} onClick={() => onNavigate('dashboard')}>
          <span className="nav-icon">⊞</span>
          Bond
        </button>
      )}
    </nav>
  )
}

function NotInWorldApp() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100dvh', padding: '40px 24px', textAlign: 'center', gap: '16px' }}>
      <div className="protocol-badge" style={{ display: 'inline-flex' }}>HumanBond Protocol</div>
      <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '8px' }}>Open in World App</h2>
      <p style={{ color: 'var(--muted)', fontSize: '13px', lineHeight: '1.7', maxWidth: '300px' }}>
        This Mini App requires World App for identity verification. Scan the QR code or open the link inside World App.
      </p>
      <a
        href="https://worldcoin.org/download"
        style={{ marginTop: '8px', color: 'var(--amber)', fontSize: '12px', textDecoration: 'underline' }}
        target="_blank"
        rel="noopener noreferrer"
      >
        Download World App →
      </a>
    </div>
  )
}
