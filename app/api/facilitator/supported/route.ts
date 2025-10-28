/**
 * Supported payment kinds endpoint
 * GET /api/facilitator/supported
 * 
 * This endpoint is required by x402 middleware to discover which payment methods
 * the facilitator supports
 */

import { NextResponse } from 'next/server';

export async function GET() {
  // Treasury wallet address (where payments are sent)
  const treasuryAddress = process.env.TREASURY_WALLET_ADDRESS || 
    'CmGgLQL36Y9ubtTsy2zmE46TAxwCBm66onZmPPhUWNqv';

  return NextResponse.json({
    kinds: [
      {
        kind: 'solana',
        networks: ['solana-devnet', 'solana-mainnet', 'solana'],
        feePayers: {
          'solana-devnet': treasuryAddress,
          'solana-mainnet': treasuryAddress,
          'solana': treasuryAddress,
        },
        tokens: [
          {
            symbol: 'USDC',
            name: 'USD Coin',
            decimals: 6,
            addresses: {
              'solana-devnet': '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
              'solana-mainnet': 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
              'solana': 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
            },
          },
        ],
      },
    ],
    facilitator: {
      name: 'Custom x402 Facilitator',
      version: '1.0.0',
      endpoints: {
        verify: '/api/facilitator/verify',
        settle: '/api/facilitator/settle',
        status: '/api/facilitator/status',
      },
    },
  });
}

// Handle OPTIONS for CORS
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

