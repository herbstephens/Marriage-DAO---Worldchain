'use client'

import type { Screen } from '@/app/page'

export function HomeScreen({
  onNavigate,
  isMarried,
}: {
  onNavigate: (s: Screen) => void
  isMarried: boolean
}) {
  return (
    <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Protocol header */}
      <div>
        <div className="protocol-badge">
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 6px var(--success)' }} />
          World Chain Mainnet
        </div>
        <h1>Two-Person<br />DAO Protocol</h1>
        <p className="hero-description">
          Form a cryptographically verified partnership between any two humans.
          Shared treasury, daily TIME yield, immutable on-chain history.
        </p>
      </div>

      {/* Features */}
      <div className="card">
        <div className="card-label" style={{ marginBottom: '14px' }}>Protocol features</div>
        <ul className="feature-list">
          <li className="feature-item">World ID verified — one bond per human</li>
          <li className="feature-item">Soulbound Vow NFT — proof of bond</li>
          <li className="feature-item">1 TIME token per day together</li>
          <li className="feature-item">Annual milestone NFTs</li>
          <li className="feature-item">Single-signature dissolution</li>
        </ul>
      </div>

      {/* Contracts */}
      <div className="card">
        <div className="card-label" style={{ marginBottom: '14px' }}>Deployed contracts</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[
            ['HumanBond',    '0xB3cbCB02...c5A63'],
            ['VowNFT',       '0x8c64c304...49F22'],
            ['MilestoneNFT', '0x566c4a36...906f5'],
            ['TIME Token',   '0x39e62968...1169a'],
          ].map(([label, addr]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
              <span style={{ color: 'var(--muted)' }}>{label}</span>
              <span className="address-pill" style={{ fontSize: '10px' }}>{addr}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {isMarried ? (
          <button className="btn btn-primary" onClick={() => onNavigate('dashboard')}>
            View Your Bond →
          </button>
        ) : (
          <>
            <button className="btn btn-primary" onClick={() => onNavigate('propose')}>
              Initiate Bond Proposal
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('inbox')}>
              View Incoming Proposals
            </button>
          </>
        )}
      </div>

      {/* Footer note */}
      <p style={{ fontSize: '11px', color: 'var(--muted)', textAlign: 'center', lineHeight: '1.6' }}>
        HumanBond is non-discriminatory — open to any two verified humans regardless of identity, relationship type, or jurisdiction.
      </p>
    </div>
  )
}
