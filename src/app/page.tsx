import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900">
          Sui GraphQL Beta Demo
        </h1>
        <p className="mt-2 text-lg text-gray-600">
          Explore Sui blockchain data using GraphQL Beta endpoints
        </p>
      </div>
      <div className="mb-8 p-6 bg-blue-50 rounded-lg">
        <h2 className="text-2xl font-bold mb-2">📚 Documentation</h2>
        <p className="text-gray-700 mb-4">
          Learn how to use Sui GraphQL Beta with detailed examples and guides.
        </p>
        <Link
          href="/docs"
          className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          View Documentation
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <FeatureCard
          title="Epoch Information"
          description="Query current and historical epoch data"
          href="/demo/epoch"
        />
        <FeatureCard
          title="Transactions"
          description="Search and analyze transactions"
          href="/demo/transactions"
        />
        <FeatureCard
          title="Objects"
          description="Explore on-chain objects and their versions"
          href="/demo/objects"
        />
        <FeatureCard
          title="Checkpoints"
          description="Browse checkpoint history with pagination"
          href="/demo/checkpoints"
        />
        <FeatureCard
          title="Dynamic Fields"
          description="View dynamic fields on objects"
          href="/demo/dynamic-fields"
        />
        <FeatureCard
          title="Address Explorer"
          description="View address transactions and balances"
          href="/demo/address"
        />
      </div>
    </div>
  );
}

function FeatureCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="block p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
    >
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      <p className="mt-2 text-gray-600">{description}</p>
      <span className="inline-block mt-4 text-blue-600 hover:text-blue-800">
        Explore →
      </span>
    </Link>
  );
}