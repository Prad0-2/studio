import Header from '@/components/common/header';
import TestCaseGenerator from '@/app/components/test-case-generator';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <TestCaseGenerator />
        </div>
      </main>
    </div>
  );
}
