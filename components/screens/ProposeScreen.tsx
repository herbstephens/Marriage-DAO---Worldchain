'use client'

import { useState } from 'react'
import { MiniKit, VerificationLevel } from '@worldcoin/minikit-js'
import { useWriteContract } from 'wagmi'
import { isAddress } from 'viem'
import { CONTRACTS, HUMAN_BOND_ABI, WORLD_APP_ID, ACTION_PROPOSE } from '@/lib/contracts'
import type { Screen } from '@/app/page'

type Step = 'input' | 'verifying' | 'submitting' | 'done' | 'error'

export function ProposeScreen({
  onNavigate,
  refetch,
  address,
}: {
  onNavigate: (s: Screen) => void
  refetch: () => void
  address?: string
}) {
  const [partnerAddress, setPartnerAddress] = useState('')
  const [step, setStep] = useState<Step>('input')
  const [errorMsg, setErrorMsg] = useState('')
  const [txHash, setTxHash] = useState('')

  const { writeContractAsync } = useWriteContract()

  const isValid = isAddress(partnerAddress) && partnerAddress.toLowerCase() !== address?.toLowerCase()

  async function handlePropose() {
    if (!isValid || !address) return
    setStep('verifying')
    setErrorMsg('')

    try {
      // 1. Trigger World ID verification inside World App
      const result = await MiniKit.commandsAsync.verify({
        action: ACTION_PROPOSE,
        signal: address,
        verification_level: VerificationLevel.Orb,
      })

      if (result.finalPayload.status === 'error') {
        throw new Error('World ID verification failed or was cancelled')
      }

      const { proof, merkle_root, nullifier_hash } = result.finalPayload

      setStep('submitting')

      // 2. Send transaction to HumanBond.propose()
      const hash = await writeContractAsync({
        address: CONTRACTS.HumanBond,
        abi: HUMAN_BOND_ABI,
        functionName: 'propose',
        args: [
          partnerAddress as `0x${string}`,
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
    }
  }

  return (
    <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <button className="btn-ghost" style={{ marginLeft: -4, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)', fontSize: 12 }} onClick={() => onNavigate('home')}>
          ← Back
        </button>
        <div className="card-label" style={{ marginBottom: 6 }}>Initiate proposal</div>
        <h2>Bond Proposal</h2>
      </div>

      {step === 'done' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="alert alert-success">
            <span>✓</span>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>Proposal submitted</div>
              <div style={{ fontSize: 12 }}>Your partner must now verify their identity and accept.</div>
            </div>
          </div>
          <div className="address-display">
            <span style={{ color: 'var(--muted)' }}>tx </span>
            <span className="highlight">{txHash.slice(0, 20)}…{txHash.slice(-8)}</span>
          </div>
          <button className="btn btn-secondary" onClick={() => onNavigate('home')}>
            Return to Home
          </button>
        </div>
      ) : (
        <>
          <div className="card">
            <div className="card-label" style={{ marginBottom: '14px' }}>How it works</div>
            <ol style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', counterReset: 'steps' }}>
              {[
                'Enter partner\'s wallet address',
                'Verify your identity via World ID (Orb)',
                'Proposal is recorded on-chain',
                'Partner receives it in their Inbox',
              ].map((text, i) => (
                <li key={i} style={{ display: 'flex', gap: '12px', fontSize: '12px', color: i === 0 ? 'var(--off-white)' : 'var(--muted)' }}>
                  <span style={{ color: 'var(--amber)', fontWeight: 600, minWidth: 16 }}>{i + 1}.</span>
                  {text}
                </li>
              ))}
            </ol>
          </div>

          <div className="input-group">
            <label className="input-label">Partner wallet address</label>
            <input
              className="input-field"
              placeholder="0x..."
              value={partnerAddress}
              onChange={e => setPartnerAddress(e.target.value.trim())}
              disabled={step !== 'input' && step !== 'error'}
              spellCheck={false}
            />
            {partnerAddress && !isAddress(partnerAddress) && (
              <div style={{ fontSize: '11px', color: 'var(--danger)' }}>Invalid address format</div>
            )}
            {partnerAddress.toLowerCase() === address?.toLowerCase() && (
              <div style={{ fontSize: '11px', color: 'var(--danger)' }}>Cannot propose to yourself</div>
            )}
          </div>

          {step === 'error' && (
            <div className="alert alert-error">
              <span>✕</span>
              <div style={{ fontSize: 12 }}>{errorMsg}</div>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              className="btn btn-primary"
              onClick={handlePropose}
              disabled={!isValid || step === 'verifying' || step === 'submitting'}
            >
              {step === 'verifying'  && <><span className="spinner" /> Verifying identity…</>}
              {step === 'submitting' && <><span className="spinner" /> Submitting…</>}
              {(step === 'input' || step === 'error') && 'Verify & Submit Proposal'}
            </button>

            <div className="alert alert-info" style={{ fontSize: 12 }}>
              World ID Orb verification is required. Each human can only propose once at a time.
            </div>
          </div>
        </>
      )}
    </div>
  )
}
