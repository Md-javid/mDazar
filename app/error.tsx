"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="font-serif text-4xl font-light text-ivory">The page couldn&apos;t load properly.</h1>
      <button onClick={reset} className="rounded-full border border-champagne/50 px-6 py-3 text-sm text-ivory hover:bg-champagne/10">Try again</button>
    </main>
  );
}
