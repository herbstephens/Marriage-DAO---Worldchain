'use client'

import { useState } from 'react'
import { useWriteContract } from 'wagmi'
import { CONTRACTS, HUMAN_BOND_ABI } from '@/lib/contracts'
import type { Screen } from '@/app/page'

export function DivorceScreen({
  onNavigate,
  refetch,
  address,
  partner,
}: {
  onNavigate: (s: Screen) => void
  refetch: () => void
  address?: string
  partner?: string
}) {
  const [confirmed, setConfirmed] = useState(false)
  const [step, setStep] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const { writeContractAsync } = useWriteContract()

  async function handleDissolve() {
    if (!partner || !confirmed) return
    setStep('submitting')
    setErrorMsg('')

    try {
      await writeContractAsync({
        address: CONTRACTS.HumanBond,
        abi: HUMAN_BOND_ABI,
        functionName: 'divorce',
        args: [partner as `0x${string}`],
        chainId: 480,
      })
      setStep('done')
      refetch()
    } catch (err: any) {
      setErrorMsg(err?.shortMessage ?? err?.message ?? 'Transaction failed')
      setStep('error')
    }
  }

  if (step === 'done') {
    return (
      <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="card-label">Bond dissolved</div>
        <div className="alert alert-success">
          <span>✓</span>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Bond dissolution complete</div>
            <div style={{ fontSize: 12 }}>
              Pending yield was distributed equally. Both parties are free to form new bonds.
              Historical data is preserved on-chain.
            </div>
          </div>
        </div>
        <button className="btn btn-secondary" onClick={() => onNavigate('home')}>
          Return to Home
        </button>
      </div>
    )
  }

  return (
    <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <button
          onClick={() => onNavigate('dashboard')}
          style={{ marginLeft: -4, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 12 }}
        >
          ← Back
        </button>
        <div className="card-label" style={{ marginBottom: 6 }}>Bond dissolution</div>
        <h2>Dissolve Bond</h2>
      </div>

      <div className="alert alert-info" style={{ fontSize: 12 }}>
        Either partner can initiate dissolution unilaterally. Pending TIME yield will be auto-distributed 50/50 before the bond closes.
      </div>

      {/* Partner */}
      <div className="card">
        <div className="card-label" style={{ marginBottom: '8px' }}>Current partner</div>
        <div className="address-display">{partner ?? '—'}</div>
      </div>

      {/* What happens */}
      <div className="card">
        <div className="card-label" style={{ marginBottom: '12px' }}>What happens</div>
        <ul className="feature-list" style={{ margin: 0 }}>
          {[
            'Pending TIME yield split 50/50',
            'Bond marked inactive on-chain',
            'Both addresses freed for new bonds',
            'History permanently preserved',
            'Vow NFTs remain with each party',
          ].map((text, i) => (
            <li key={i} className="feature-item" style={{ fontSize: '12px', color: 'var(--muted)' }}>
              {text}
            </li>
          ))}
        </ul>
      </div>

      {/* Confirmation checkbox */}
      <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', fontSize: '13px', lineHeight: '1.5' }}>
        <input
          type="checkbox"
          checked={confirmed}
          onChange={e => setConfirmed(e.target.checked)}
          style={{ marginTop: '2px', accentColor: 'var(--amber)', cursor: 'pointer' }}
        />
        <span style={{ color: 'var(--muted)' }}>
          I understand this action is irreversible. The bond will be dissolved and both parties notified on-chain.
        </span>
      </label>

      {step === 'error' && (
        <div className="alert alert-error">
          <span>✕</span>
          <div style={{ fontSize: 12 }}>{errorMsg}</div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button
          className="btn btn-danger"
          onClick={handleDissolve}
          disabled={!confirmed || step === 'submitting'}
          style={{ opacity: !confirmed ? 0.4 : undefined }}
        >
          {step === 'submitting'
            ? <><span className="spinner" /> Dissolving…</>
            : 'Confirm Dissolution'
          }
        </button>

        <button className="btn btn-secondary" onClick={() => onNavigate('dashboard')}>
          Cancel
        </button>
      </div>
    </div>
  )
}
