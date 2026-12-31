import Link from 'next/link';
import { Instagram, MessageCircle, Mail } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { BRAND, CONTACT_EMAIL, FREE_SHIPPING_FROM, INSTAGRAM, SHIPPING_FEE, WHATSAPP } from '@/lib/config';
import { money } from '@/lib/pricing';

export const metadata = { title: 'Our story & contact | Nourish Nest by Bano' };

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      <Header />
      <div className="container-custom max-w-3xl py-12 md:py-16">
        <h1 className="font-display text-4xl font-semibold md:text-5xl">Our story</h1>
        {/* TODO(Bano): replace this paragraph with your own story, it is the most personal page on the site */}
        <p className="mt-5 text-lg leading-relaxed text-bark/80">
          {BRAND.name} {BRAND.by} makes homemade breakfast blends, and sells the nuts, seeds and dried fruits that go with them.
          Add your own story here: how it started, how the blends are made, and what you care about.
        </p>

        <section id="delivery" className="mt-14 scroll-mt-32">
          <h2 className="font-display text-2xl font-semibold">Delivery &amp; payment</h2>
          <ul className="mt-4 space-y-2 text-bark/80">
            <li>Delivery is free on orders over {money(FREE_SHIPPING_FROM)}, otherwise {money(SHIPPING_FEE)}.</li>
            <li>Pay by Cash on Delivery, bank transfer or via WhatsApp.</li>
            <li>We confirm every order with you before it ships.</li>
          </ul>
        </section>

        <section id="contact" className="mt-14 scroll-mt-32">
          <h2 className="font-display text-2xl font-semibold">Contact</h2>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><MessageCircle size={18} /> WhatsApp</a>
            <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className="btn-outline"><Instagram size={18} /> @nourishnestbybano</a>
            {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`} className="btn-outline"><Mail size={18} /> Email</a>}
          </div>
        </section>

        <Link href="/shop" className="btn-primary mt-14">Start shopping</Link>
      </div>
      <Footer />
    </main>
  );
}
