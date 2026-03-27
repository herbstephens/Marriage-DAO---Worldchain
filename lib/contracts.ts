import { type Address } from 'viem'

// ── World Chain Mainnet (chainId 480) ──────────────────────────────────────
export const WORLD_CHAIN_ID = 480

export const CONTRACTS = {
  HumanBond:   '0xB3cbCB0294995FE1aCD7187B94aEDBD4555c5A63' as Address,
  VowNFT:      '0x8c64c304854F9284ddb976918dF37Bd4f5949F22' as Address,
  MilestoneNFT:'0x566c4a366625F08A714dd092f8bD2F0E86f906f5' as Address,
  TimeToken:   '0x39e629681a9db65D9352961d8dCD4C96C4A1169a' as Address,
} as const

// ── HumanBond ABI (functions used by the frontend) ──────────────────────────
export const HUMAN_BOND_ABI = [
  // propose(address proposed, uint256 root, uint256 proposerNullifier, uint256[8] proof)
  {
    name: 'propose',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'proposed',          type: 'address'    },
      { name: 'root',              type: 'uint256'    },
      { name: 'proposerNullifier', type: 'uint256'    },
      { name: 'proof',             type: 'uint256[8]' },
    ],
    outputs: [],
  },
  // accept(address proposer, uint256 root, uint256 acceptorNullifier, uint256[8] proof)
  {
    name: 'accept',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'proposer',          type: 'address'    },
      { name: 'root',              type: 'uint256'    },
      { name: 'acceptorNullifier', type: 'uint256'    },
      { name: 'proof',             type: 'uint256[8]' },
    ],
    outputs: [],
  },
  // claimYield(address partner)
  {
    name: 'claimYield',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'partner', type: 'address' }],
    outputs: [],
  },
  // divorce(address partner)
  {
    name: 'divorce',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'partner', type: 'address' }],
    outputs: [],
  },
  // cancelProposal()
  {
    name: 'cancelProposal',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
  // manualCheckAndMint(address partner)
  {
    name: 'manualCheckAndMint',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'partner', type: 'address' }],
    outputs: [],
  },
  // getUserDashboard(address user) → UserDashboard
  {
    name: 'getUserDashboard',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [
      {
        name: 'd',
        type: 'tuple',
        components: [
          { name: 'isMarried',    type: 'bool'    },
          { name: 'partner',      type: 'address' },
          { name: 'pendingYield', type: 'uint256' },
          { name: 'timeBalance',  type: 'uint256' },
        ],
      },
    ],
  },
  // getIncomingProposals(address user) → Proposal[]
  {
    name: 'getIncomingProposals',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [
      {
        name: '',
        type: 'tuple[]',
        components: [
          { name: 'proposer',          type: 'address' },
          { name: 'proposed',          type: 'address' },
          { name: 'proposerNullifier', type: 'uint256' },
          { name: 'accepted',          type: 'bool'    },
          { name: 'timestamp',         type: 'uint256' },
        ],
      },
    ],
  },
  // hasPendingProposal(address proposer) → bool
  {
    name: 'hasPendingProposal',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'proposer', type: 'address' }],
    outputs: [{ name: '', type: 'bool' }],
  },
  // getMarriageView(address a, address b) → MarriageView
  {
    name: 'getMarriageView',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'a', type: 'address' },
      { name: 'b', type: 'address' },
    ],
    outputs: [
      {
        name: 'v',
        type: 'tuple',
        components: [
          { name: 'partnerA',          type: 'address' },
          { name: 'partnerB',          type: 'address' },
          { name: 'nullifierA',        type: 'uint256' },
          { name: 'nullifierB',        type: 'uint256' },
          { name: 'bondStart',         type: 'uint256' },
          { name: 'lastClaim',         type: 'uint256' },
          { name: 'lastMilestoneYear', type: 'uint256' },
          { name: 'active',            type: 'bool'    },
          { name: 'pendingYield',      type: 'uint256' },
          { name: 'marriageId',        type: 'bytes32' },
        ],
      },
    ],
  },
  // getPendingYield(address a, address b) → uint256
  {
    name: 'getPendingYield',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'a', type: 'address' },
      { name: 'b', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  // getBondStart(address a, address b) → uint256
  {
    name: 'getBondStart',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'a', type: 'address' },
      { name: 'b', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const

// ── TIME Token ABI ──────────────────────────────────────────────────────────
export const TIME_TOKEN_ABI = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const

// ── World ID action strings (must match what was used at deploy time) ───────
export const WORLD_APP_ID = process.env.NEXT_PUBLIC_WORLD_APP_ID as `app_${string}`
export const ACTION_PROPOSE = 'propose-bond'
export const ACTION_ACCEPT  = 'accept-bond'
