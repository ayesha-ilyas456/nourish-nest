'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import BrandLogo from '@/components/BrandLogo';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, firebaseConfigured } from '@/lib/firebase';

const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'admin@nourishnest.com';
const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'change-me-now';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (firebaseConfigured) {
        if (!auth) throw new Error('Firebase Authentication is unavailable');
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        if (process.env.NODE_ENV === 'production') {
          throw new Error('Firebase Authentication is not configured');
        }
        await new Promise((r) => setTimeout(r, 500));
        if (email.trim().toLowerCase() !== ADMIN_EMAIL.toLowerCase() || password !== ADMIN_PASSWORD) {
          toast.error('Email or password is not right');
          return;
        }
        localStorage.setItem('nn_admin', 'true');
      }
      toast.success('Welcome back');
      router.push('/admin/dashboard');
    } catch (error) {
      console.error('Admin sign-in failed:', error);
      toast.error('Sign-in failed. Check your credentials and Firebase setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4">
      <div className="w-full max-w-md animate-pop rounded-3xl border border-line bg-white p-8 shadow-[0_30px_60px_-30px_rgba(90,44,18,.35)] md:p-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo size={120} className="h-28 w-28" />
          <h1 className="mt-3 font-display text-2xl font-semibold">Admin sign in</h1>
          <p className="text-sm text-bark/65">Sign in to manage products and orders</p>
        </div>

        <form onSubmit={login} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
            <div className="relative">
              <Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-bark/45" />
              <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className="field pl-10" />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-semibold">Password</label>
            <div className="relative">
              <Lock size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-bark/45" />
              <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="field pl-10 pr-10" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-3 top-1/2 -translate-y-1/2 text-bark/50 hover:text-rust">
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3">
            {loading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" aria-label="Signing in" /> : 'Sign in'}
          </button>
        </form>

        {!firebaseConfigured && process.env.NODE_ENV !== 'production' && (
          <p className="mt-6 rounded-lg bg-parchment p-3 text-center text-xs text-bark/70">Dev hint: {ADMIN_EMAIL} / {ADMIN_PASSWORD}</p>
        )}
        <p className="mt-6 text-center text-sm"><Link href="/" className="text-rust hover:underline">Back to the shop</Link></p>
      </div>
    </main>
  );
}
