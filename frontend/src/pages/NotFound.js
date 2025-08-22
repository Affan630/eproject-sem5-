import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-100 via-purple-100 to-indigo-200 dark:from-gray-900 dark:to-gray-800 px-4" role="main" aria-label="404 Not Found">
      <div className="bg-white/95 dark:bg-gray-900/95 rounded-3xl shadow-2xl p-10 flex flex-col items-center border border-blue-100 dark:border-gray-800 max-w-md w-full">
        <h1 className="text-7xl font-extrabold text-blue-500 mb-4" aria-label="404">404</h1>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Page Not Found</h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6 text-center">Sorry, the page you are looking for does not exist or has been moved.</p>
        <Link
          to="/dashboard"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-indigo-500 text-white font-bold shadow-lg hover:from-blue-600 hover:to-indigo-600 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400/60"
          aria-label="Go to Dashboard"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
} 