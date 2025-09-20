import Header from '@/components/common/header';
import TestCaseGenerator from '@/app/components/test-case-generator';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-900">
      <Header />
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-100 sm:text-4xl">
                Regulon Dashboard
                </h1>
                <p className="mt-2 text-lg text-gray-400">
                AI-powered test case generation for regulated software.
                </p>
            </div>
            <TestCaseGenerator />
        </div>
      </main>
    </div>
  );
}
