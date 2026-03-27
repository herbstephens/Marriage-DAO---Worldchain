'use client'

import { useState } from 'react'
import { MiniKit, VerificationLevel } from '@worldcoin/minikit-js'
import { useWriteContract } from 'wagmi'
import { CONTRACTS, HUMAN_BOND_ABI, ACTION_ACCEPT } from '@/lib/contracts'
import type { Screen } from '@/app/page'

type Proposal = {
  proposer: string
  proposed: string
  proposerNullifier: bigint
  accepted: boolean
  timestamp: bigint
}

type AcceptStep = 'idle' | 'verifying' | 'submitting' | 'done' | 'error'

export function InboxScreen({
  onNavigate,
  refetch,
  address,
  proposals,
}: {
  onNavigate: (s: Screen) => void
  refetch: () => void
  address?: string
  proposals: readonly Proposal[]
}) {
  const [acceptingFrom, setAcceptingFrom] = useState<string | null>(null)
  const [step, setStep] = useState<AcceptStep>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const [txHash, setTxHash] = useState('')

  const { writeContractAsync } = useWriteContract()

  function timeAgo(ts: bigint) {
    const secs = Math.floor(Date.now() / 1000) - Number(ts)
    if (secs < 60)   return `${secs}s ago`
    if (secs < 3600) return `${Math.floor(secs/60)}m ago`
    if (secs < 86400) return `${Math.floor(secs/3600)}h ago`
    return `${Math.floor(secs/86400)}d ago`
  }

  async function handleAccept(proposerAddress: string) {
    if (!address) return
    setAcceptingFrom(proposerAddress)
    setStep('verifying')
    setErrorMsg('')

    try {
      const result = await MiniKit.commandsAsync.verify({
        action: ACTION_ACCEPT,
        signal: address,
        verification_level: VerificationLevel.Orb,
      })

      if (result.finalPayload.status === 'error') {
        throw new Error('World ID verification failed or was cancelled')
      }

      const { proof, merkle_root, nullifier_hash } = result.finalPayload

      setStep('submitting')

      const hash = await writeContractAsync({
        address: CONTRACTS.HumanBond,
        abi: HUMAN_BOND_ABI,
        functionName: 'accept',
        args: [
          proposerAddress as `0x${string}`,
          BigInt(merkle_root),
          BigInt(nullifier_hash),
          proof.map(BigInt) as [bigint,bigint,bigint,bigint,bigint,bigint,bigint,bigint],
        ],
        chainId: 480,
      })

      setTxHash(hash)
      setStep('done')
      refetch()
    } catch (err: any) {
      setErrorMsg(err?.message ?? 'Transaction failed')
      setStep('error')
      setAcceptingFrom(null)
    }
  }

  if (step === 'done') {
    return (
      <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="card-label">Bond established</div>
        <div className="alert alert-success">
          <span>✓</span>
          <div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Bond accepted on-chain</div>
            <div style={{ fontSize: 12 }}>Two Vow NFTs have been minted. Your bond is active.</div>
          </div>
        </div>
        <div className="address-display">
          <span style={{ color: 'var(--muted)' }}>tx </span>
          <span className="highlight">{txHash.slice(0, 20)}…{txHash.slice(-8)}</span>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('dashboard')}>
          View Bond Dashboard →
        </button>
      </div>
    )
  }

  return (
    <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <button className="btn-ghost" style={{ marginLeft: -4, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 12 }} onClick={() => onNavigate('home')}>
          ← Back
        </button>
        <div className="card-label" style={{ marginBottom: 6 }}>Inbox</div>
        <h2>Incoming Proposals</h2>
      </div>

      {proposals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px', opacity: 0.3 }}>⊜</div>
          <div style={{ color: 'var(--muted)', fontSize: '13px' }}>No pending proposals</div>
          <div style={{ color: 'var(--muted)', fontSize: '11px', marginTop: '6px' }}>
            Share your wallet address for someone to propose a bond.
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {proposals.map((p) => {
            const isAccepting = acceptingFrom === p.proposer
            return (
              <div key={p.proposer} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div>
                    <div className="card-label" style={{ marginBottom: '4px' }}>Proposer</div>
                    <div className="address-display" style={{ fontSize: '11px' }}>
                      {p.proposer}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '10px', color: 'var(--muted)' }}>{timeAgo(p.timestamp)}</div>
                  </div>
                </div>

                {step === 'error' && isAccepting && (
                  <div className="alert alert-error" style={{ fontSize: 12 }}>
                    <span>✕</span>
                    <div>{errorMsg}</div>
                  </div>
                )}

                <button
                  className="btn btn-primary"
                  onClick={() => handleAccept(p.proposer)}
                  disabled={step === 'verifying' || step === 'submitting'}
                >
                  {isAccepting && step === 'verifying'  && <><span className="spinner" /> Verifying…</>}
                  {isAccepting && step === 'submitting' && <><span className="spinner" /> Confirming…</>}
                  {(!isAccepting || (step !== 'verifying' && step !== 'submitting')) && 'Accept & Form Bond'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      <div className="alert alert-info" style={{ fontSize: 12 }}>
        Accepting requires World ID Orb verification. Each person can only be in one active bond.
      </div>
    </div>
  )
}
