'use client'

import { useState } from 'react'
import { useWriteContract, useReadContract } from 'wagmi'
import { formatEther } from 'viem'
import { CONTRACTS, HUMAN_BOND_ABI } from '@/lib/contracts'
import type { Screen } from '@/app/page'

export function DashboardScreen({
  onNavigate,
  refetch,
  address,
  partner,
  pendingYield,
}: {
  onNavigate: (s: Screen) => void
  refetch: () => void
  address?: string
  partner?: string
  pendingYield: bigint
}) {
  const [claiming, setClaiming] = useState(false)
  const [minting,  setMinting]  = useState(false)
  const [txMsg,    setTxMsg]    = useState('')
  const [txType,   setTxType]   = useState<'success'|'error'|null>(null)

  const { writeContractAsync } = useWriteContract()

  // Get full marriage view for duration etc.
  const { data: marriageView } = useReadContract({
    address: CONTRACTS.HumanBond,
    abi: HUMAN_BOND_ABI,
    functionName: 'getMarriageView',
    args: address && partner ? [address as `0x${string}`, partner as `0x${string}`] : undefined,
    query: { enabled: !!address && !!partner },
  })

  function daysActive() {
    if (!marriageView?.bondStart) return '—'
    const secs = Math.floor(Date.now() / 1000) - Number(marriageView.bondStart)
    const days = Math.floor(secs / 86400)
    return days.toString()
  }

  function bondDate() {
    if (!marriageView?.bondStart) return '—'
    return new Date(Number(marriageView.bondStart) * 1000).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    })
  }

  async function claimYield() {
    if (!partner) return
    setClaiming(true)
    setTxMsg('')
    setTxType(null)
    try {
      await writeContractAsync({
        address: CONTRACTS.HumanBond,
        abi: HUMAN_BOND_ABI,
        functionName: 'claimYield',
        args: [partner as `0x${string}`],
        chainId: 480,
      })
      setTxMsg('Yield claimed — TIME tokens sent to both parties.')
      setTxType('success')
      refetch()
    } catch (err: any) {
      setTxMsg(err?.shortMessage ?? err?.message ?? 'Transaction failed')
      setTxType('error')
    } finally {
      setClaiming(false)
    }
  }

  async function mintMilestone() {
    if (!partner) return
    setMinting(true)
    setTxMsg('')
    setTxType(null)
    try {
      await writeContractAsync({
        address: CONTRACTS.HumanBond,
        abi: HUMAN_BOND_ABI,
        functionName: 'manualCheckAndMint',
        args: [partner as `0x${string}`],
        chainId: 480,
      })
      setTxMsg('Anniversary NFT minted to both parties.')
      setTxType('success')
      refetch()
    } catch (err: any) {
      setTxMsg(err?.shortMessage ?? err?.message ?? 'Transaction failed')
      setTxType('error')
    } finally {
      setMinting(false)
    }
  }

  const yieldFormatted = parseFloat(formatEther(pendingYield)).toFixed(2)
  const hasYield = pendingYield > 0n

  return (
    <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <div className="card-label" style={{ marginBottom: 6 }}>Active bond</div>
        <h2>Bond Dashboard</h2>
      </div>

      {/* Bond status card */}
      <div className="card">
        <div className="card-header">
          <div className="status-dot" />
          <div className="card-label">Status: Active</div>
        </div>

        <div className="stat-grid">
          <div className="stat-box">
            <div className="stat-value">{daysActive()}</div>
            <div className="stat-label">Days Active</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{yieldFormatted}</div>
            <div className="stat-label">TIME Pending</div>
          </div>
          <div className="stat-box">
            <div className="stat-value">{marriageView?.lastMilestoneYear?.toString() ?? '0'}</div>
            <div className="stat-label">Milestones</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ fontSize: '1rem', color: 'var(--off-white)' }}>{bondDate()}</div>
            <div className="stat-label">Bond Date</div>
          </div>
        </div>
      </div>

      {/* Partner */}
      <div className="card">
        <div className="card-label" style={{ marginBottom: '8px' }}>Partner address</div>
        <div className="address-display">{partner ?? '—'}</div>
      </div>

      {/* Bond ID */}
      {marriageView?.marriageId && (
        <div className="card">
          <div className="card-label" style={{ marginBottom: '8px' }}>Bond ID</div>
          <div className="bond-id">{marriageView.marriageId}</div>
        </div>
      )}

      {/* Transaction feedback */}
      {txMsg && txType && (
        <div className={`alert alert-${txType}`}>
          <span>{txType === 'success' ? '✓' : '✕'}</span>
          <div style={{ fontSize: 12 }}>{txMsg}</div>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <button
          className="btn btn-primary"
          onClick={claimYield}
          disabled={!hasYield || claiming}
        >
          {claiming
            ? <><span className="spinner" /> Claiming…</>
            : hasYield
              ? `Claim ${yieldFormatted} TIME`
              : 'No Yield to Claim Yet'
          }
        </button>

        <button
          className="btn btn-secondary"
          onClick={mintMilestone}
          disabled={minting}
        >
          {minting
            ? <><span className="spinner" /> Minting…</>
            : 'Mint Anniversary NFT'
          }
        </button>

        <div className="divider" />

        <button
          className="btn btn-danger"
          onClick={() => onNavigate('dissolve')}
        >
          Dissolve Bond
        </button>
      </div>

      {/* Worldscan link */}
      <a
        href={`https://worldscan.org/address/${CONTRACTS.HumanBond}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{ fontSize: '11px', color: 'var(--muted)', textAlign: 'center', textDecoration: 'none' }}
      >
        View contract on Worldscan →
      </a>
    </div>
  )
}
