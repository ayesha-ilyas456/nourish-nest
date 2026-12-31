'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Instagram, MessageCircle, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { BRAND, CONTACT_EMAIL, GROUPS, INSTAGRAM, WHATSAPP, categoriesInGroup } from '@/lib/config';
import BrandLogo from './BrandLogo';
import AiAssistant from './AiAssistant';

export default function Footer() {
  const [email, setEmail] = useState('');

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return toast.error('Please enter a valid email');
    // Hook this up to your email tool (Mailchimp, Brevo, etc.) when ready
    toast.success('Thanks for subscribing!');
    setEmail('');
  };

  const link = 'text-cream/75 transition-colors duration-200 hover:text-honey';

  return (
    <footer className="relative overflow-hidden bg-bark text-cream">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden="true">
        <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-cream" />
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-cream" />
      </div>

      <div className="container-custom">
        
        {/* <section aria-labelledby="newsletter-heading" className="relative my-10 flex flex-col gap-7 overflow-hidden rounded-[2rem] bg-cream px-6 py-7 text-bark shadow-[0_24px_60px_-28px_rgba(0,0,0,.8)] sm:px-8 md:my-14 md:flex-row md:items-center md:justify-between md:gap-10 md:px-10 md:py-9">
          <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-honey/35" aria-hidden="true" />
          <div className="relative flex items-start gap-4">
            <span className="mt-0.5 hidden rounded-2xl bg-bark p-3 text-cream sm:block">
              <Mail size={21} />
            </span>
            <div>
              <h2 id="newsletter-heading" className="font-display text-2xl font-semibold md:text-3xl">Hear about new blends first</h2>
              <p className="mt-2 text-sm text-bark/65">Fresh arrivals, special offers and a little breakfast inspiration.</p>
            </div>
          </div>
          <form onSubmit={subscribe} className="relative flex w-full max-w-lg flex-col gap-2 sm:flex-row">
            <label htmlFor="newsletter" className="sr-only">Email address</label>
            <input id="newsletter" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className="w-full rounded-full border border-bark/15 bg-white px-5 py-3.5 text-sm text-bark placeholder:text-bark/45 focus:border-rust focus:outline-none sm:flex-1" />
            <button type="submit" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-rust px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-bark">
              Subscribe <ArrowRight size={16} />
            </button>
          </form>
        </section> */}

        <div className="relative grid grid-cols-2 gap-x-8 gap-y-12 border-b border-cream/15 pb-12 md:grid-cols-4 md:gap-10 md:pb-14">
          <div className="col-span-2 md:col-span-1">
            <br></br>
            <br></br>
            <br></br>
            <Link href="/" aria-label="Nourish Nest home" className="inline-flex rounded-full">
              <span className="rounded-full bg-cream p-1 shadow-lg">
                <BrandLogo size={112} className="h-24 w-24" />
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-cream/65">{BRAND.tagline}. Thoughtfully packed with care.</p>
            <div className="mt-5 flex items-center gap-3">
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full border border-cream/20 p-2.5 text-cream transition-colors hover:border-honey hover:bg-honey hover:text-bark"><Instagram size={18} /></a>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="rounded-full border border-cream/20 p-2.5 text-cream transition-colors hover:border-honey hover:bg-honey hover:text-bark"><MessageCircle size={18} /></a>
              {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`} aria-label="Email" className="rounded-full border border-cream/20 p-2.5 text-cream transition-colors hover:border-honey hover:bg-honey hover:text-bark"><Mail size={18} /></a>}
            </div>
          </div>

          {GROUPS.map((g) => (
            <div key={g.slug}>
              <br></br>
            <br></br>
            <br></br>
              <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-honey">{g.label}</h3>
              <ul className="mt-5 space-y-3 text-sm">
                {categoriesInGroup(g.slug).map((c) => (
                  <li key={c.slug}><Link href={`/category/${c.slug}`} className={link}>{c.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}

          <div>
             <br></br>
            <br></br>
            <br></br>
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-honey">Help &amp; information</h3>
            
            <ul className="mt-5 space-y-3 text-sm">
              <li><Link href="/shop" className={link}>Shop all</Link></li>
              <li><Link href="/category/new-arrivals" className={link}>New arrivals</Link></li>
              <li><Link href="/category/sale" className={link}>Sale</Link></li>
              <li><Link href="/about" className={link}>Our story</Link></li>
              <li><Link href="/about#delivery" className={link}>Delivery &amp; payment</Link></li>
              <li><Link href="/about#contact" className={link}>Contact</Link></li>
            </ul>
          </div>
        </div>

        <div className="relative flex flex-col items-center justify-between gap-3 py-6 text-center text-xs text-cream/55 sm:flex-row sm:text-left">
          <p>© {new Date().getFullYear()} {BRAND.name} {BRAND.by}. All rights reserved.</p>
          {CONTACT_EMAIL && <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-honey"><Mail size={14} /> {CONTACT_EMAIL}</a>}
        </div>
      </div>
      {/* The chat assistant lives in the footer so it appears on every storefront page but not in /admin */}
      <AiAssistant />
    </footer>
  );
}
