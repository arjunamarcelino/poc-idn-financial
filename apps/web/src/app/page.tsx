import Link from 'next/link';

export default function Home() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Financial AI Extractor</h1>
        <p className="mt-2 text-gray-600">
          Upload financial report PDFs, extract structured data, and export to Excel.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/upload"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <h2 className="text-lg font-semibold">Upload Document</h2>
          <p className="mt-1 text-sm text-gray-500">Upload a new PDF for processing</p>
        </Link>

        <Link
          href="/documents"
          className="rounded-lg border bg-white p-6 shadow-sm transition hover:shadow-md"
        >
          <h2 className="text-lg font-semibold">View Documents</h2>
          <p className="mt-1 text-sm text-gray-500">Browse uploaded documents and results</p>
        </Link>
      </div>
    </div>
  );
}
