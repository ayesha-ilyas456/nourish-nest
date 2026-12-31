'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { ShoppingCart, Heart, Search, Menu, X, User, ChevronDown } from 'lucide-react';
import { GROUPS, categoriesInGroup, FREE_SHIPPING_FROM } from '@/lib/config';
import { money } from '@/lib/pricing';
import BrandLogo from './BrandLogo';

export default function Header() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const { cart, wishlist } = useStore();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setIsMenuOpen(false);
  };

  const navLink =
    'whitespace-nowrap text-sm font-medium text-white/90 transition-colors hover:text-white';

  return (
    <header
      className={`sticky top-0 z-40 bg-[#5a2c12] transition-shadow ${
        isScrolled
          ? 'shadow-[0_6px_24px_-16px_rgba(90,44,18,.8)]'
          : 'border-b border-white/10'
      }`}
    >
      {/* Announcement bar */}
      {/* 
      <div className="bg-[#5a2c12] px-4 py-2 text-center text-xs text-white sm:text-sm">
        Free delivery on orders over {money(FREE_SHIPPING_FROM)}. Cash on Delivery available.
      </div> 
      */}

      <div className="container-custom">
        <div className="flex items-center justify-between gap-4 py-3">
          {/* Mobile menu button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="-ml-2 p-2 text-white lg:hidden"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center">
            <BrandLogo
              size={80}
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
          </Link>

          {/* Desktop navigation */}
          <nav
            className="hidden items-center gap-5 lg:flex xl:gap-7"
            aria-label="Main"
          >
            <Link href="/" className={navLink}>
              Home
            </Link>

            <Link href="/shop" className={navLink}>
              Shop
            </Link>

            <Link href="/category/new-arrivals" className={navLink}>
              New Arrivals
            </Link>

            <Link
              href="/category/sale"
              className="whitespace-nowrap text-sm font-semibold text-white hover:text-white/80"
            >
              Sale
            </Link>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search */}
            <form
              onSubmit={submitSearch}
              className="hidden items-center rounded-full bg-white/10 px-4 py-2 xl:flex"
              role="search"
            >
              <Search size={16} className="text-white/70" />

              <input
                type="search"
                placeholder="Search products"
                aria-label="Search products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="ml-2 w-24 bg-transparent text-sm text-white outline-none placeholder:text-white/60 2xl:w-40"
              />
            </form>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative rounded-full p-2 text-white transition-colors hover:bg-white/10"
              aria-label={`Wishlist, ${wishlist.length} items`}
            >
              <Heart size={21} />

              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-rust text-[11px] font-semibold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative rounded-full p-2 text-white transition-colors hover:bg-white/10"
              aria-label={`Cart, ${cartCount} items`}
            >
              <ShoppingCart size={21} />

              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-rust text-[11px] font-semibold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Admin */}
            <Link
              href="/admin/login"
              className="hidden rounded-full p-2 text-white transition-colors hover:bg-white/10 md:block"
              aria-label="Admin login"
            >
              <User size={21} />
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="custom-scrollbar absolute left-0 right-0 top-full max-h-[75vh] overflow-y-auto border-t border-white/10 bg-[#5a2c12] shadow-xl lg:hidden">
          <div className="space-y-5 p-5">
            {/* Mobile search */}
            <form
              onSubmit={submitSearch}
              className="flex items-center rounded-full bg-white/10 px-4 py-3"
              role="search"
            >
              <Search size={16} className="text-white/70" />

              <input
                type="search"
                aria-label="Search products"
                placeholder="Search products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="ml-2 w-full bg-transparent text-sm text-white outline-none placeholder:text-white/60"
              />
            </form>

            {/* Mobile navigation */}
            <div className="flex flex-col">
              {[
                ['/', 'Home'],
                ['/shop', 'Shop all'],
                ['/category/new-arrivals', 'New Arrivals'],
                ['/category/sale', 'Sale'],
                ['/about', 'Our story & contact'],
              ].map(([href, label]) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setIsMenuOpen(false)}
                  className="py-2.5 font-medium text-white"
                >
                  {label}
                </Link>
              ))}
            </div>

            {/* Mobile categories */}
            {GROUPS.map((g) => (
              <div
                key={g.slug}
                className="border-t border-white/10 pt-4"
              >
                <Link
                  href={`/category/${g.slug}`}
                  onClick={() => setIsMenuOpen(false)}
                  className="font-display text-lg font-semibold text-white"
                >
                  {g.label}
                </Link>

                <div className="mt-2 flex flex-wrap gap-2">
                  {categoriesInGroup(g.slug).map((c) => (
                    <Link
                      key={c.slug}
                      href={`/category/${c.slug}`}
                      onClick={() => setIsMenuOpen(false)}
                      className="rounded-full bg-white/10 px-3.5 py-1.5 text-sm text-white/90 transition-colors hover:bg-white/20"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}