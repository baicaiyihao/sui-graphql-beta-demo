import { NextRequest, NextResponse } from 'next/server';
import { betaClient } from '@/lib/graphql/beta-client';
import { EXECUTE_TRANSACTION } from '@/lib/graphql/mutations';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactionBcs, signatures } = body;

    if (!transactionBcs || !signatures) {
      return NextResponse.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const result = await betaClient.query(EXECUTE_TRANSACTION, {
      tx: transactionBcs,
      sigs: signatures,
    });

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Transaction execution failed:', error);
    return NextResponse.json(
      { error: error.message || 'Transaction execution failed' },
      { status: 500 }
    );
  }
}