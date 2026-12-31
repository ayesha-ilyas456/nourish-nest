'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, ShoppingBag, Tag, LogOut, Plus, Pencil, Trash2, Menu, Sparkles,
  Banknote, ClipboardList, Clock, AlertTriangle, ChevronDown, ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';
import BrandLogo from '@/components/BrandLogo';
import ProductVisual from '@/components/ProductVisual';
import CountUp from '@/components/admin/CountUp';
import SalesChart from '@/components/admin/SalesChart';
import { AskYourData, InsightList } from '@/components/admin/InsightsPanel';
import ProductModal, { EMPTY_PRODUCT, ProductForm } from '@/components/admin/ProductModal';
import { useCatalog } from '@/lib/catalog';
import { useCatalogReady } from '@/lib/hooks';
import { CATEGORIES, GROUPS } from '@/lib/config';
import { finalPrice, money } from '@/lib/pricing';
import { unitsSold } from '@/lib/analytics';
import type { Order, OrderStatus, Product } from '@/lib/types';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, firebaseConfigured } from '@/lib/firebase';
import { initializeCloudProducts, subscribeOrders } from '@/lib/catalog';

type Tab = 'overview' | 'products' | 'orders' | 'categories' | 'ai';
const STATUSES: OrderStatus[] = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const STATUS_STYLE: Record<OrderStatus, string> = {
  Pending: 'bg-[#fbf1dc] text-[#8a5a12]',
  Confirmed: 'bg-[#e8eef5] text-[#2f5578]',
  Shipped: 'bg-[#f1e6f3] text-[#6b3b78]',
  Delivered: 'bg-[#e4f1e8] text-[#1f6a42]',
  Cancelled: 'bg-[#f6e3dd] text-[#9a3a17]',
};
const LOW_STOCK = 8;

const dateStr = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export default function AdminDashboard() {
  const router = useRouter();
  const ready = useCatalogReady();
  const [authed, setAuthed] = useState(false);
  const [authResolved, setAuthResolved] = useState(false);
  const [tab, setTab] = useState<Tab>('overview');
  const [sidebar, setSidebar] = useState(false);
  const [modal, setModal] = useState<{ id: string | null; form: ProductForm } | null>(null);
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [openOrder, setOpenOrder] = useState<string | null>(null);

  const { products, orders, addProduct, updateProduct, deleteProduct, setOrderStatus, clearSampleOrders, resetCatalog } = useCatalog();

  useEffect(() => {
    if (!firebaseConfigured) {
      if (process.env.NODE_ENV !== 'production' && localStorage.getItem('nn_admin') === 'true') setAuthed(true);
      else router.replace('/admin/login');
      setAuthResolved(true);
      return;
    }
    if (!auth) {
      toast.error('Firebase Authentication is unavailable');
      router.replace('/admin/login');
      setAuthResolved(true);
      return;
    }
    let active = true;
    let unsubscribeOrders = () => {};
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      unsubscribeOrders();
      unsubscribeOrders = () => {};
      if (!user) {
        setAuthed(false);
        setAuthResolved(true);
        router.replace('/admin/login');
        return;
      }
      setAuthed(true);
      setAuthResolved(true);
      unsubscribeOrders = subscribeOrders((error) => {
        console.error('Unable to load shared orders:', error);
        toast.error('Could not load orders. Check your Firestore rules.');
      });
    }, (error) => {
      if (!active) return;
      console.error('Unable to restore the Firebase admin session:', error);
      toast.error('Unable to check your sign-in. Please sign in again.');
      setAuthResolved(true);
      router.replace('/admin/login');
    });
    return () => {
      active = false;
      unsubscribeAuth();
      unsubscribeOrders();
    };
  }, [router]);

  useEffect(() => {
    if (!ready || !authed || !firebaseConfigured) return;
    void initializeCloudProducts().catch((error: unknown) => {
      console.error('Unable to initialize the Firebase product catalogue:', error);
      toast.error('Could not initialize products. Check your Firestore rules.');
    });
  }, [ready, authed]);

  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'Cancelled');
    return {
      revenue: valid.reduce((s, o) => s + o.total, 0),
      orders: orders.length,
      pending: orders.filter((o) => o.status === 'Pending').length,
      low: products.filter((p) => p.stock <= LOW_STOCK).length,
    };
  }, [orders, products]);

  const topProducts = useMemo(() => {
    const u = unitsSold(orders, 30);
    return [...products].map((p) => ({ p, n: u.get(p.id) ?? 0 })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 5);
  }, [orders, products]);

  if (!authResolved) {
    return <div className="flex min-h-screen items-center justify-center bg-cream text-bark/60">Checking admin sign-in…</div>;
  }
  if (!authed) {
    return <div className="flex min-h-screen items-center justify-center bg-cream text-bark/60">Redirecting to admin sign-in…</div>;
  }

  const hasSample = orders.some((o) => o.sample);
  const logout = () => {
    if (firebaseConfigured && auth) void signOut(auth).catch((error) => {
      console.error('Admin sign-out failed:', error);
      toast.error('Could not sign out');
    });
    localStorage.removeItem('nn_admin');
    router.push('/admin/login');
  };

  const openAdd = () => setModal({ id: null, form: EMPTY_PRODUCT });
  const openEdit = (p: Product) => { const { id, ...rest } = p; setModal({ id, form: { ...EMPTY_PRODUCT, ...rest } }); };
  const saveProduct = async (form: ProductForm) => {
    try {
      if (modal?.id) { await updateProduct(modal.id, form); toast.success('Product updated'); }
      else { await addProduct(form); toast.success('Product added'); }
      setModal(null);
    } catch (error) {
      console.error('Unable to save product:', error);
      toast.error('Could not save product. Check your Firebase permissions.');
    }
  };
  const remove = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    try {
      await deleteProduct(p.id);
      toast.success('Product deleted');
    } catch (error) {
      console.error('Unable to delete product:', error);
      toast.error('Could not delete product. Check your Firebase permissions.');
    }
  };
  const changeOrderStatus = async (id: string, status: OrderStatus) => {
    try {
      await setOrderStatus(id, status);
      toast.success(`${id} marked ${status}`);
    } catch (error) {
      console.error('Unable to update order status:', error);
      toast.error('Could not update order. Check your Firebase permissions.');
    }
  };

  const nav: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'products', label: 'Products', icon: <Package size={18} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={18} /> },
    { id: 'categories', label: 'Categories', icon: <Tag size={18} /> },
    { id: 'ai', label: 'AI insights', icon: <Sparkles size={18} /> },
  ];

  const statCards = [
    { label: 'Revenue', node: <CountUp value={stats.revenue} format={(n) => money(n)} />, icon: Banknote, tint: 'bg-[#fbf1dc] text-bark' },
    { label: 'Orders', node: <CountUp value={stats.orders} />, icon: ClipboardList, tint: 'bg-[#eef0e2] text-olive' },
    { label: 'Pending', node: <CountUp value={stats.pending} />, icon: Clock, tint: 'bg-[#fbeee6] text-rust' },
    { label: 'Low stock', node: <CountUp value={stats.low} />, icon: AlertTriangle, tint: 'bg-[#f6e3dd] text-[#9a3a17]' },
  ];

  const shownOrders: Order[] = orderFilter === 'All' ? orders : orders.filter((o) => o.status === orderFilter);
  const th = 'px-4 py-3 text-left text-xs font-semibold text-bark/60';

  return (
    <div className="flex min-h-screen bg-cream text-bark">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-white transition-transform duration-300 lg:static lg:translate-x-0 ${sidebar ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 border-b border-line p-5">
          <BrandLogo size={72} className="h-16 w-16" />
          <div className="leading-tight">
            <p className="text-xs text-olive">Admin</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard">
          {nav.map((n) => (
            <button key={n.id} onClick={() => { setTab(n.id); setSidebar(false); }} aria-current={tab === n.id ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${tab === n.id ? 'bg-rust text-white' : 'text-bark/80 hover:bg-parchment'}`}>
              {n.icon} {n.label}
            </button>
          ))}
        </nav>
        <div className="space-y-1 border-t border-line p-3">
          <Link href="/" className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-bark/80 hover:bg-parchment"><ExternalLink size={18} /> View shop</Link>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-bark/80 hover:bg-parchment"><LogOut size={18} /> Log out</button>
        </div>
      </aside>
      {sidebar && <div className="fixed inset-0 z-30 bg-bark/40 lg:hidden" onClick={() => setSidebar(false)} />}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-line bg-white/90 px-5 py-3.5 backdrop-blur">
          <button onClick={() => setSidebar(true)} className="text-bark lg:hidden" aria-label="Open menu"><Menu size={22} /></button>
          <h1 className="font-display text-xl font-semibold">{nav.find((n) => n.id === tab)?.label}</h1>
          <div className="ml-auto flex items-center gap-3">
            {tab === 'products' && <button onClick={openAdd} className="btn-primary px-5 py-2"><Plus size={16} /> Add product</button>}
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-honey text-sm font-bold text-bark" aria-hidden="true">B</span>
          </div>
        </header>

        <main className="flex-1 space-y-6 p-5 md:p-8">
          {hasSample && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand/60 bg-[#fbf1dc] px-5 py-3 text-sm">
              <p><strong>Sample data.</strong> The products, prices and orders here are placeholders. Edit or delete them, and clear the sample orders when you are ready.</p>
              <div className="flex gap-2">
                <button onClick={async () => {
                  try { await clearSampleOrders(); toast.success('Sample orders cleared'); }
                  catch (error) { console.error('Unable to clear sample orders:', error); toast.error('Could not clear sample orders'); }
                }} className="rounded-full bg-white px-4 py-1.5 font-semibold text-rust ring-1 ring-line hover:bg-rust hover:text-white">Clear sample orders</button>
              </div>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {statCards.map((s) => (
                  <div key={s.label} className="surface flex items-center gap-4 p-5">
                    <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${s.tint}`}><s.icon size={22} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-2xl font-bold">{s.node}</p>
                      <p className="text-xs text-bark/65">{s.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 xl:grid-cols-3">
                <section className="surface p-6 xl:col-span-2">
                  <h2 className="mb-4 font-display text-lg font-semibold">Revenue, last 14 days</h2>
                  <SalesChart orders={orders} />
                </section>
                <section className="surface p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-display text-lg font-semibold"><Sparkles size={17} className="text-rust" /> AI insights</h2>
                    <button onClick={() => setTab('ai')} className="text-xs font-semibold text-rust hover:underline">See all</button>
                  </div>
                  <InsightList products={products} orders={orders} limit={3} />
                </section>
              </div>

              <div className="grid gap-6 xl:grid-cols-3">
                <section className="surface overflow-hidden xl:col-span-2">
                  <div className="flex items-center justify-between p-6 pb-3">
                    <h2 className="font-display text-lg font-semibold">Recent orders</h2>
                    <button onClick={() => setTab('orders')} className="text-xs font-semibold text-rust hover:underline">All orders</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-cream"><tr>{['Order', 'Customer', 'Total', 'Status', 'Date'].map((h) => <th key={h} className={th}>{h}</th>)}</tr></thead>
                      <tbody>
                        {orders.slice(0, 5).map((o) => (
                          <tr key={o.id} className="border-t border-line">
                            <td className="px-4 py-3 font-mono text-xs">{o.id}</td>
                            <td className="px-4 py-3 font-medium">{o.customer}</td>
                            <td className="px-4 py-3">{money(o.total)}</td>
                            <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLE[o.status]}`}>{o.status}</span></td>
                            <td className="px-4 py-3 text-bark/65">{dateStr(o.date)}</td>
                          </tr>
                        ))}
                        {orders.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-bark/60">No orders yet. They appear here as customers check out.</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="surface p-6">
                  <h2 className="mb-4 font-display text-lg font-semibold">Top sellers, 30 days</h2>
                  {topProducts.length === 0 ? <p className="text-sm text-bark/65">No sales yet.</p> : (
                    <ul className="space-y-3">
                      {topProducts.map(({ p, n }) => (
                        <li key={p.id} className="flex items-center gap-3">
                          <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-parchment"><ProductVisual product={p} /></div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{p.name}</p>
                            <div className="mt-1 h-1.5 rounded-full bg-parchment"><div className="h-full rounded-full bg-rust" style={{ width: `${(n / topProducts[0].n) * 100}%` }} /></div>
                          </div>
                          <span className="text-sm font-semibold">{n}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <section className="surface overflow-hidden">
              <div className="flex items-center justify-between p-5 pb-3">
                <p className="text-sm text-bark/70">{products.length} products</p>
                <button onClick={async () => {
                  if (!confirm('Restore the original sample products? Product changes will be lost.')) return;
                  try {
                    await resetCatalog();
                    toast.success(firebaseConfigured ? 'Sample products restored; orders were kept' : 'Sample data restored');
                  } catch (error) {
                    console.error('Unable to restore sample data:', error);
                    toast.error('Could not restore sample products');
                  }
                }} className="text-xs text-bark/60 underline-offset-4 hover:text-rust hover:underline">Restore sample data</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-cream"><tr>{['Product', 'Category', 'Price', 'Tags', 'Stock', ''].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id} className="border-t border-line hover:bg-cream/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-parchment"><ProductVisual product={p} /></div>
                            <div className="min-w-0"><p className="max-w-[200px] truncate font-medium">{p.name}</p><p className="text-xs text-bark/60">{p.weight}</p></div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-bark/80">{p.category}</td>
                        <td className="px-4 py-3 font-semibold text-rust">{money(finalPrice(p))}{p.discount ? <span className="ml-1 text-xs font-normal text-bark/55 line-through">{money(p.price)}</span> : null}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {p.isNew && <span className="rounded-full bg-honey/40 px-2 py-0.5 text-xs">New</span>}
                            {p.isBestSelling && <span className="rounded-full bg-olive/15 px-2 py-0.5 text-xs text-olive">Best</span>}
                            {p.isSale && <span className="rounded-full bg-rust/10 px-2 py-0.5 text-xs text-rust">Sale</span>}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.stock === 0 ? 'bg-[#f6e3dd] text-[#9a3a17]' : p.stock <= LOW_STOCK ? 'bg-[#fbf1dc] text-[#8a5a12]' : 'bg-[#e4f1e8] text-[#1f6a42]'}`}>
                            {p.stock === 0 ? 'Sold out' : `${p.stock} left`}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`} className="rounded-lg p-2 text-bark/70 hover:bg-parchment hover:text-rust"><Pencil size={16} /></button>
                            <button onClick={() => remove(p)} aria-label={`Delete ${p.name}`} className="rounded-lg p-2 text-bark/70 hover:bg-parchment hover:text-rust"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && <tr><td colSpan={6} className="px-4 py-12 text-center text-bark/60">No products yet. Add your first one.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ORDERS */}
          {tab === 'orders' && (
            <section className="surface overflow-hidden">
              <div className="flex flex-wrap gap-2 p-5 pb-3">
                {(['All', ...STATUSES] as const).map((s) => {
                  const n = s === 'All' ? orders.length : orders.filter((o) => o.status === s).length;
                  return <button key={s} onClick={() => setOrderFilter(s)} aria-pressed={orderFilter === s} className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${orderFilter === s ? 'bg-rust text-white' : 'bg-parchment text-bark hover:bg-sand/40'}`}>{s} ({n})</button>;
                })}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-cream"><tr>{['', 'Order', 'Customer', 'City', 'Total', 'Payment', 'Date', 'Status'].map((h, i) => <th key={i} className={th}>{h}</th>)}</tr></thead>
                  <tbody>
                    {shownOrders.map((o) => (
                      <React.Fragment key={o.id}>
                        <tr className="border-t border-line hover:bg-cream/60">
                          <td className="px-3 py-3"><button onClick={() => setOpenOrder(openOrder === o.id ? null : o.id)} aria-label="Show items" aria-expanded={openOrder === o.id} className="rounded p-1 hover:bg-parchment"><ChevronDown size={16} className={`transition-transform ${openOrder === o.id ? 'rotate-180' : ''}`} /></button></td>
                          <td className="px-4 py-3 font-mono text-xs font-semibold">{o.id}</td>
                          <td className="px-4 py-3 font-medium">{o.customer}</td>
                          <td className="px-4 py-3 text-bark/80">{o.city}</td>
                          <td className="px-4 py-3 font-semibold text-rust">{money(o.total)}</td>
                          <td className="px-4 py-3 text-bark/80">{o.payment}</td>
                          <td className="px-4 py-3 text-bark/65">{dateStr(o.date)}</td>
                          <td className="px-4 py-3">
                            <label className="sr-only" htmlFor={`st-${o.id}`}>Status for {o.id}</label>
                            <select id={`st-${o.id}`} value={o.status} onChange={(e) => { void changeOrderStatus(o.id, e.target.value as OrderStatus); }} className={`rounded-full border-0 px-3 py-1.5 text-xs font-semibold ${STATUS_STYLE[o.status]}`}>
                              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </td>
                        </tr>
                        {openOrder === o.id && (
                          <tr className="bg-cream/70">
                            <td />
                            <td colSpan={7} className="px-4 py-4">
                              <div className="grid gap-4 text-sm md:grid-cols-2">
                                <ul className="space-y-1">
                                  {o.items.map((l) => <li key={l.productId} className="flex justify-between gap-4"><span>{l.name} × {l.qty}</span><span className="text-bark/70">{money(l.unitPrice * l.qty)}</span></li>)}
                                </ul>
                                <div className="text-bark/75">
                                  <p>Phone: {o.phone}</p>
                                  {o.address && <p>Address: {o.address}</p>}
                                  {o.sample && <p className="mt-1 text-xs text-olive">Sample order</p>}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                    {shownOrders.length === 0 && <tr><td colSpan={8} className="px-4 py-12 text-center text-bark/60">No orders here.</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-8">
              {GROUPS.map((g) => (
                <section key={g.slug}>
                  <h2 className="mb-3 font-display text-lg font-semibold">{g.label}</h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {CATEGORIES.filter((c) => c.group === g.slug).map((c) => {
                      const list = products.filter((p) => p.category === c.name);
                      const units = list.reduce((s, p) => s + p.stock, 0);
                      return (
                        <div key={c.slug} className="surface p-5">
                          <div className="flex items-center justify-between">
                            <p className="font-display text-lg font-semibold">{c.name}</p>
                            <Link href={`/category/${c.slug}`} target="_blank" aria-label={`View ${c.name} on the shop`} className="text-bark/50 hover:text-rust"><ExternalLink size={16} /></Link>
                          </div>
                          <p className="mt-1 text-sm text-bark/70">{list.length} {list.length === 1 ? 'product' : 'products'} · {units} units in stock</p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
              <p className="flex items-start gap-2 rounded-xl bg-parchment p-4 text-sm text-bark/75">To add or rename a category, edit <code className="rounded bg-white px-1.5 py-0.5 text-xs">lib/config.ts</code>. The menus, shop filters and this page update on their own.</p>
            </div>
          )}

          {/* AI INSIGHTS */}
          {tab === 'ai' && (
            <div className="grid gap-6 xl:grid-cols-5">
              <section className="surface p-6 xl:col-span-3">
                <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-semibold"><Sparkles size={17} className="text-rust" /> What stands out</h2>
                <InsightList products={products} orders={orders} />
              </section>
              <section className="surface p-6 xl:col-span-2">
                <h2 className="mb-4 font-display text-lg font-semibold">Ask your data</h2>
                <AskYourData products={products} orders={orders} />
              </section>
            </div>
          )}
        </main>
      </div>

      {modal && <ProductModal initial={modal.form} onClose={() => setModal(null)} onSave={saveProduct} />}
    </div>
  );
}
