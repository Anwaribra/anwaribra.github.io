import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-var(--mhdr-h)-1.5rem)] flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Page Not Found</h2>
        <p className="text-gray-400 mb-4">The page you're looking for doesn't exist.</p>
        <Link 
          href="/" 
          className="text-accent-green hover:underline"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
} 
