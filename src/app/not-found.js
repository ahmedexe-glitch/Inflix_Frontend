import Link from "next/link";

export const metadata = {
  title: "Page Not Found | 404 - INFLIX",
  description: "The page you are looking for does not exist or has been moved.",
};

export default function NotFound() {
  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-16 bg-inflix-light">
      <div className="text-center max-w-md">
        <h1 className="text-6xl md:text-8xl font-bold mb-4 text-inflix-brand">
          404
        </h1>
        <h2 className="text-2xl md:text-3xl font-semibold mb-4 text-inflix-primary">
          Page Not Found
        </h2>
        <p className="text-base mb-8 text-inflix-muted">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold text-white transition-opacity hover:opacity-90 inflix-btn-primary"
        >
          Back to Home
        </Link>
      </div>
    </main>
  );
}
