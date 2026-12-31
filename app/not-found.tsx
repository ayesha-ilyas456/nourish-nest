import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container-custom py-28 text-center">
        <h1 className="font-display text-4xl font-semibold">That page is not in the nest</h1>
        <p className="mt-2 text-bark/70">The link may be old, or the page may have moved.</p>
        <Link href="/" className="btn-primary mt-8">Back to home</Link>
      </div>
      <Footer />
    </main>
  );
}
