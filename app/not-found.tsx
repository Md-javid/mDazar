export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="eyebrow">404</p>
      <h1 className="font-serif text-5xl font-light text-ivory">This page doesn&apos;t exist.</h1>
      <a href="/" className="rounded-full border border-champagne/50 px-6 py-3 text-sm text-ivory hover:bg-champagne/10">Return home</a>
    </main>
  );
}
