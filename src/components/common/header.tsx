import { TestTube2 } from 'lucide-react';
import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-700 bg-gray-900/95 backdrop-blur supports-[backdrop-filter]:bg-gray-900/60">
      <div className="container flex h-16 max-w-7xl items-center">
        <Link href="/" className="flex items-center space-x-2">
          <TestTube2 className="h-6 w-6 text-indigo-500" />
          <span className="font-bold text-lg text-gray-100">Regulon</span>
        </Link>
      </div>
    </header>
  );
}
