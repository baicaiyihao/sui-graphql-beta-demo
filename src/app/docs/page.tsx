'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';

type Section = 'quickstart' | 'queries' | 'mutations' | 'pagination' | 'examples';

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState<Section>('quickstart');

  const sections: { id: Section; title: string }[] = [
    { id: 'quickstart', title: 'Quick Start' },
    { id: 'queries', title: 'Queries' },
    { id: 'mutations', title: 'Mutations' },
    { id: 'pagination', title: 'Pagination' },
    { id: 'examples', title: 'Examples' },
  ];

  return (
    <div className="flex gap-8">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0">
        <div className="sticky top-4">
          <h2 className="text-lg font-semibold mb-4">Documentation</h2>
          <nav className="space-y-1">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                  activeSection === section.id
                    ? 'bg-blue-600 text-white'
                    : 'hover:bg-gray-100'
                }`}
              >
                {section.title}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1">
        {activeSection === 'quickstart' && <QuickStartSection />}
        {activeSection === 'queries' && <QueriesSection />}
        {activeSection === 'mutations' && <MutationsSection />}
        {activeSection === 'pagination' && <PaginationSection />}
        {activeSection === 'examples' && <ExamplesSection />}
      </main>
    </div>
  );
}

function QuickStartSection() {
  return (
    <Card title="Quick Start Guide">
      <div className="prose max-w-none">
        <h3 className="text-xl font-semibold mb-4">Getting Started with Sui GraphQL Beta</h3>
        
        <div className="mb-6">
          <h4 className="font-semibold mb-2">Endpoints</h4>
          <div className="bg-gray-100 p-4 rounded-lg font-mono text-sm">
            <p>Mainnet: https://graphql.mainnet.sui.io/graphql</p>
            <p>Testnet: https://graphql.testnet.sui.io/graphql</p>
            <p>Devnet: https://graphql.devnet.sui.io/graphql</p>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="font-semibold mb-2">Basic Query Example</h4>
          <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
{`query {
  epoch {
    referenceGasPrice
    epochId
    totalCheckpoints
  }
}`}
          </pre>
        </div>

        <div className="mb-6">
          <h4 className="font-semibold mb-2">TypeScript Implementation</h4>
          <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
{`const response = await fetch('/api/graphql', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    query: \`
      query {
        epoch {
          referenceGasPrice
        }
      }
    \`
  })
});

const data = await response.json();`}
          </pre>
        </div>
      </div>
    </Card>
  );
}

function QueriesSection() {
  const queryExamples = [
    {
      title: 'Get Transaction by Digest',
      query: `query GetTransaction($digest: String!) {
  transaction(digest: $digest) {
    digest
    sender {
      address
    }
    gasInput {
      gasPrice
      gasBudget
    }
    effects {
      status
      timestamp
    }
  }
}`,
      variables: `{
  "digest": "FdK...qK2"
}`
    },
    {
      title: 'Get Address Information',
      query: `query GetAddress($address: String!) {
  address(address: $address) {
    balance {
      totalBalance
    }
    coins {
      nodes {
        coinBalance
        coinType {
          repr
        }
      }
    }
    objects(first: 10) {
      nodes {
        address
        digest
      }
    }
  }
}`,
      variables: `{
  "address": "0x..."
}`
    },
    {
      title: 'Get Objects by Type',
      query: `query GetObjectsByType($type: String!) {
  objects(filter: { type: $type }) {
    nodes {
      address
      digest
      version
      asMoveObject {
        contents {
          json
        }
      }
    }
  }
}`,
      variables: `{
  "type": "0x2::coin::Coin<0x2::sui::SUI>"
}`
    },
  ];

  return (
    <Card title="Query Examples">
      <div className="space-y-6">
        {queryExamples.map((example, index) => (
          <div key={index} className="border-b pb-6 last:border-b-0">
            <h3 className="text-lg font-semibold mb-3">{example.title}</h3>
            
            <div className="mb-3">
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Query:</h4>
              <pre className="bg-gray-900 text-white p-3 rounded-lg overflow-x-auto text-sm">
                {example.query}
              </pre>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold text-gray-600 mb-2">Variables:</h4>
              <pre className="bg-gray-100 p-3 rounded-lg overflow-x-auto text-sm">
                {example.variables}
              </pre>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function MutationsSection() {
  return (
    <Card title="Mutations">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">Execute Transaction</h3>
          <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
{`mutation ExecuteTransaction($tx: String!, $sigs: [String!]!) {
  executeTransaction(
    transactionDataBcs: $tx,
    signatures: $sigs
  ) {
    errors
    effects {
      status
      epoch {
        epochId
      }
      gasEffects {
        gasSummary {
          computationCost
          storageCost
        }
      }
    }
  }
}`}
          </pre>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Simulate Transaction</h3>
          <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
{`mutation SimulateTransaction($tx: String!) {
  simulateTransaction(transactionDataBcs: $tx) {
    errors
    effects {
      status
      gasEffects {
        gasSummary {
          computationCost
          storageCost
          storageRebate
        }
      }
    }
  }
}`}
          </pre>
        </div>
      </div>
    </Card>
  );
}

function PaginationSection() {
  return (
    <Card title="Pagination">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">Forward Pagination</h3>
          <p className="text-gray-600 mb-3">
            Paginate from genesis to latest using `first` and `after`:
          </p>
          <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
{`query ForwardPagination($after: String) {
  checkpoints(first: 5, after: $after) {
    pageInfo {
      hasNextPage
      endCursor
    }
    nodes {
      digest
      sequenceNumber
      timestamp
    }
  }
}`}
          </pre>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Backward Pagination</h3>
          <p className="text-gray-600 mb-3">
            Paginate from latest to genesis using `last` and `before`:
          </p>
          <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
{`query BackwardPagination($before: String) {
  checkpoints(last: 5, before: $before) {
    pageInfo {
      hasPreviousPage
      startCursor
    }
    nodes {
      digest
      sequenceNumber
      timestamp
    }
  }
}`}
          </pre>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Implementation Example</h3>
          <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto">
{`const [cursor, setCursor] = useState<string | null>(null);
const [items, setItems] = useState<any[]>([]);

async function loadMore() {
  const result = await query(PAGINATED_QUERY, {
    first: 10,
    after: cursor
  });
  
  setItems([...items, ...result.data.nodes]);
  setCursor(result.data.pageInfo.endCursor);
}`}
          </pre>
        </div>
      </div>
    </Card>
  );
}

function ExamplesSection() {
  const examples = [
    {
      title: 'Find all transactions affecting an object',
      description: 'Track the history of a specific object through all transactions',
      query: `query ($objectID: SuiAddress!) {
  transactions(filter: {affectedObject: $objectID}) {
    nodes {
      digest
      sender {
        address
      }
      effects {
        objectChanges {
          nodes {
            address
          }
        }
      }
    }
  }
}`
    },
    {
      title: 'Get staking balance changes',
      description: 'Track staking and unstaking history for an address',
      query: `query ($address: SuiAddress!) {
  transactions(filter: {
    function: "0x3::sui_system::request_add_stake"
    sentAddress: $address
  }) {
    nodes {
      digest
      effects {
        balanceChanges {
          nodes {
            owner {
              address
            }
            amount
          }
        }
      }
    }
  }
}`
    },
    {
      title: 'Fetch dynamic fields',
      description: 'Access dynamic fields on objects like tables and bags',
      query: `query ($id: SuiAddress!) {
  address(address: $id) {
    dynamicFields {
      nodes {
        name {
          type {
            repr
          }
          json
        }
        value {
          __typename
          ... on MoveValue {
            type {
              repr
            }
            json
          }
        }
      }
    }
  }
}`
    },
  ];

  return (
    <Card title="Real-World Examples">
      <div className="space-y-6">
        {examples.map((example, index) => (
          <div key={index} className="border-b pb-6 last:border-b-0">
            <h3 className="text-lg font-semibold mb-2">{example.title}</h3>
            <p className="text-gray-600 mb-3">{example.description}</p>
            <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto text-sm">
              {example.query}
            </pre>
          </div>
        ))}
      </div>
    </Card>
  );
}