import SearchBar from '@/components/SearchBar';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        {/* Header with Search */}
        <header className="mb-12">
          <SearchBar />
        </header>

        {/* Welcome Section */}
        <main className="max-w-4xl justify-center flex mx-auto">
          <h1 className='text-3xl font-bold text-white'>Welcome to city viewer</h1>
        </main>
      </div>
    </div>
  );
}
