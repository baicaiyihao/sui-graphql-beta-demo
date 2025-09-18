import { NextRequest, NextResponse } from 'next/server';

const GRAPHQL_ENDPOINTS = {
  mainnet: 'https://graphql.mainnet.sui.io/graphql',
  testnet: 'https://graphql.testnet.sui.io/graphql',
  devnet: 'https://graphql.devnet.sui.io/graphql',
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const network = request.headers.get('x-sui-network') || 'testnet';
    const endpoint = GRAPHQL_ENDPOINTS[network as keyof typeof GRAPHQL_ENDPOINTS];

    if (!endpoint) {
      return NextResponse.json(
        { error: 'Invalid network' },
        { status: 400 }
      );
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('GraphQL proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}