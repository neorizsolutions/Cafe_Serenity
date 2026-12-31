'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="py-16 md:py-24 lg:py-32 bg-secondary/35 border-y border-border min-h-screen flex items-center justify-center">
      <div className="mx-auto w-full px-6 lg:px-8 max-w-md text-center space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl leading-tight">Something Went Wrong</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          An unexpected error occurred during execution. Please try reloading or reporting this to the system support desk.
        </p>
        <div className="pt-2 flex justify-center gap-4">
          <button
            onClick={() => reset()}
            suppressHydrationWarning
            className="flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow transition-colors hover:bg-primary/95"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="flex h-11 items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground hover:bg-secondary transition-colors"
          >
            Go Back Home
          </Link>
        </div>
      </div>
    </section>
  );
}
