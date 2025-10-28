import { NextRequest, NextResponse } from 'next/server';
import { Connection } from '@solana/web3.js';

const USDC_DEVNET_MINT = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
const RPC_ENDPOINT = 'https://api.devnet.solana.com';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Facilitator verify request:', body);

    const { payment, paymentRequirements } = body;

    if (!payment || !paymentRequirements) {
      return NextResponse.json(
        { isValid: false, reason: 'Missing payment or paymentRequirements' },
        { status: 200 }
      );
    }

    // Extract Solana payment data
    const { payload } = payment;
    if (!payload || !payload.signature) {
      return NextResponse.json(
        { isValid: false, reason: 'Missing signature in payment payload' },
        { status: 200 }
      );
    }

    const { signature, from, to, amount, token } = payload;

    console.log('Verifying Solana transaction:', {
      signature,
      from,
      to,
      amount,
      token,
    });

    // Validate against payment requirements
    if (to !== paymentRequirements.payTo) {
      return NextResponse.json(
        { isValid: false, reason: 'Invalid payTo address' },
        { status: 200 }
      );
    }

    if (token !== paymentRequirements.asset) {
      return NextResponse.json(
        { isValid: false, reason: 'Invalid token mint' },
        { status: 200 }
      );
    }

    if (amount !== paymentRequirements.maxAmountRequired) {
      return NextResponse.json(
        { isValid: false, reason: 'Invalid amount' },
        { status: 200 }
      );
    }

    // Verify the transaction on-chain
    const connection = new Connection(RPC_ENDPOINT, 'confirmed');

    let transaction;
    try {
      transaction = await connection.getTransaction(signature, {
        maxSupportedTransactionVersion: 0,
      });
    } catch (error) {
      console.error('Error fetching transaction:', error);
      return NextResponse.json(
        { isValid: false, reason: 'Transaction not found' },
        { status: 200 }
      );
    }

    if (!transaction) {
      return NextResponse.json(
        { isValid: false, reason: 'Transaction not found' },
        { status: 200 }
      );
    }

    // Check if transaction was successful
    if (transaction.meta?.err) {
      return NextResponse.json(
        { isValid: false, reason: 'Transaction failed on-chain' },
        { status: 200 }
      );
    }

    console.log('✅ Transaction verified successfully');

    // Return x402 verification response
    return NextResponse.json(
      {
        isValid: true,
        transactionId: signature,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Facilitator verify error:', error);
    return NextResponse.json(
      { isValid: false, reason: 'Internal server error' },
      { status: 500 }
    );
  }
}
