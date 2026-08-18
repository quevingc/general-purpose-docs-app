import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-[1400px] flex-col items-start px-6 py-24">
      <p className="text-[14px] font-medium text-brand-teal">404</p>
      <h1 className="mt-2">Page not found</h1>
      <p className="mt-4 text-[16px] text-text-secondary">The page you're looking for doesn't exist.</p>
      <Link to="/" className="mt-6 text-[14px] text-brand-teal hover:underline">
        ← Back home
      </Link>
    </main>
  );
}
