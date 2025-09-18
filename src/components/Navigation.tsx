'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NetworkSelector } from './NetworkSelector';

const navItems = [
  { href: '/', label: 'Home' },
  { href: '/docs', label: 'Documentation' },
  { href: '/demo/epoch', label: 'Epoch' },
  { href: '/demo/transactions', label: 'Transactions' },
  { href: '/demo/address', label: 'Address' },
  { href: '/demo/objects', label: 'Objects' },
  { href: '/demo/defi', label: 'DeFi' }, 
  { href: '/demo/checkpoints', label: 'Checkpoints' },
  { href: '/demo/dynamic-fields', label: 'Dynamic Fields' },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-gray-900 whitespace-nowrap">
              Sui GraphQL Beta
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  pathname === item.href
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Network Selector */}
          <div className="flex items-center">
            <NetworkSelector />
          </div>
        </div>

        {/* Mobile Navigation (optional) */}
        <div className="md:hidden overflow-x-auto">
          <div className="flex space-x-2 py-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                  pathname === item.href
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 bg-gray-100'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}