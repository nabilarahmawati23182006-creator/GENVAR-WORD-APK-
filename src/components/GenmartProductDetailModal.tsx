import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flag,
  Heart,
  HelpCircle,
  MessageCircle,
  Minus,
  MoreVertical,
  Play,
  Plus,
  RotateCcw,
  Share2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  ThumbsUp,
  Ticket,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  buildProductVariations,
  formatRp,
  type ProductReviewEntry,
  type ProductVariation,
} from '../data/genmartUltimateData';
import type { ProductItem } from '../types';

interface GenmartProductDetailModalProps {
  product: ProductItem | null;
  allProducts: ProductItem[];
  reviews: ProductReviewEntry[];
  isFavorite: boolean;
  cartCount: number;
  onClose: () => void;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: ProductItem, variation: ProductVariation, qty: number) => void;
  onBuyNow: (product: ProductItem, variation: ProductVariation, qty: number) => void;
  onOpenCart: () => void;
  onOpenChat: (sellerName: string, productTitle: string) => void;
  onAddReview: (review: ProductReviewEntry) => void;
  onMarkHelpful: (reviewId: string) => void;
  onSelectOtherProduct: (product: ProductItem) => void;
  onOpenToast: (msg: string) => void;
}

export const GenmartProductDetailModal: React.FC<GenmartProductDetailModalProps> = ({
  product,
  allProducts,
  reviews,
  isFavorite,
  cartCount,
  onClose,
  onToggleFavorite,
  onAddToCart,
  onBuyNow,
  onOpenCart,
  onOpenChat,
  onAddReview,
  onMarkHelpful,
  onSelectOtherProduct,
  onOpenToast,
}) => {
  const variations = useMemo(
    () => (product ? buildProductVariations(product.id, product.price, product.stock || 25) : []),
    [product]
  );

  const [selectedVarIdx, setSelectedVarIdx] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [sheetMode, setSheetMode] = useState<'cart' | 'buy' | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [draftRating, setDraftRating] = useState(5);
  const [draftComment, setDraftComment] = useState('');

  if (!product) return null;

  const activeVar = variations[selectedVarIdx] || variations[0];
  const activePrice = product.price + (activeVar?.priceDelta || 0);
  const activeOriginal = product.originalPrice + (activeVar?.priceDelta || 0);
  const discountPct =
    activeOriginal > activePrice ? Math.round((1 - activePrice / activeOriginal) * 100) : 0;

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const avgRating =
    productReviews.length > 0
      ? productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length
      : product.rating;

  const aiReviewSummary =
    productReviews.length === 0
      ? 'Belum ada ulasan tertulis lokal. Jadilah pembeli pertama yang membagikan pengalaman asli.'
      : avgRating >= 4.5
        ? `Berdasarkan ${productReviews.length} ulasan lokal, pembeli menilai produk ini memuaskan (rata-rata ${avgRating.toFixed(1)}/5).`
        : `Berdasarkan ${productReviews.length} ulasan lokal, penilaian rata-rata ${avgRating.toFixed(1)}/5. Periksa komentar pembeli sebelum membeli.`;

  const storeProducts = allProducts.filter((p) => p.id !== product.id).slice(0, 6);
  const totalSlides = variations.length;

  const submitReview = () => {
    const clean = draftComment.trim();
    if (!clean) {
      onOpenToast('Tulis komentar ulasan terlebih dahulu.');
      return;
    }
    onAddReview({
      id: `rev-${Date.now()}`,
      productId: product.id,
      author: 'Pengguna GENVAR',
      rating: draftRating,
      variationName: activeVar?.name || 'Standar',
      comment: clean,
      createdAt: 'Baru saja',
      helpfulCount: 0,
      verifiedBuyer: true,
    });
    setDraftComment('');
    setDraftRating(5);
    setReviewFormOpen(false);
    onOpenToast('Ulasan asli Anda tersimpan! Terima kasih telah menilai.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-slate-50 text-slate-900"
      role="dialog"
      aria-modal="true"
      aria-label={`Detail Produk ${product.title}`}
    >
      {/* Top Navigation Bar (Layar 2 & 7) */}
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b border-emerald-100 bg-white/95 px-3 py-2.5 backdrop-blur-sm">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali ke katalog toko"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="truncate text-xs font-bold text-slate-900">{product.title}</p>
          <p className="text-[10px] text-emerald-700 font-semibold">{product.seller} · GENMART</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenToast(`Tautan produk "${product.title}" disalin.`)}
          aria-label="Bagikan produk"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-emerald-50"
        >
          <Share2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onOpenCart}
          aria-label="Buka keranjang belanja"
          className="relative flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-emerald-50"
        >
          <ShoppingCart className="h-4 w-4" />
          {cartCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-700 px-1 text-[9px] font-black text-white">
              {cartCount}
            </span>
          )}
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Menu titik tiga produk"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-emerald-50"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-11 z-30 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              <button
                type="button"
                onClick={() => { setMenuOpen(false); onClose(); }}
                className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-emerald-50"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-emerald-700" />
                <span>Kembali ke halaman utama</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenToast(`Laporan produk "${product.title}" masuk antrean moderasi lokal.`);
                }}
                className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Laporkan produk ini</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenChat(product.seller, product.title);
                }}
                className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-800 hover:bg-emerald-50"
              >
                <HelpCircle className="h-3.5 w-3.5 text-emerald-700" />
                <span>Butuh bantuan?</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto pb-24">
        <div className="mx-auto max-w-4xl space-y-2.5">
          {/* Layar 2: Media Carousel + Video Button + Zoom */}
          <section className="relative aspect-square sm:aspect-[16/10] w-full overflow-hidden bg-slate-900">
            <div
              className="flex h-full w-full items-center justify-center transition-colors"
              style={{
                background: product.imageUrl
                  ? '#0f172a'
                  : `linear-gradient(135deg, ${activeVar?.colorHex || product.gradient[0]}, #064e3b)`,
              }}
            >
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={`${product.title} - ${activeVar?.name}`}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-white p-6 text-center">
                  <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-white/15 ring-2 ring-white/30">
                    <ShoppingBag className="h-14 w-14 text-white" />
                  </div>
                  <p className="text-sm font-extrabold">{activeVar?.name}</p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSlideIdx((s) => (s - 1 + totalSlides) % totalSlides)}
              aria-label="Foto sebelumnya"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/65"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((s) => (s + 1) % totalSlides)}
              aria-label="Foto berikutnya"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/45 text-white hover:bg-black/65"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenToast('Video ulasan produk memerlukan tautan media resmi penjual.')}
                className="inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm"
              >
                <Play className="h-3 w-3 fill-white" />
                <span>Video</span>
              </button>
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-700/90 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm"
              >
                <ZoomIn className="h-3 w-3" />
                <span>Zoom</span>
              </button>
            </div>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white tabular-nums">
              {slideIdx + 1}/{totalSlides}
            </span>
          </section>

          {/* Strip Variasi Cepat & Harga (Layar 2B) */}
          <section className="bg-white p-4 space-y-3 border-y border-slate-100">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-slate-700">{variations.length} Variasi Tersedia</span>
                <button
                  type="button"
                  onClick={() => setSheetMode('cart')}
                  className="font-bold text-emerald-700 hover:underline"
                >
                  Pilih Variasi &amp; Stok &gt;
                </button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                {variations.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVarIdx(idx);
                      setSlideIdx(idx);
                    }}
                    className={`shrink-0 flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                      selectedVarIdx === idx
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    } ${v.stock === 0 ? 'opacity-50 line-through' : ''}`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <span>{v.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-mono text-2xl font-black text-emerald-700 tabular-nums">
                    {formatRp(activePrice)}
                  </span>
                  {discountPct > 0 && (
                    <>
                      <span className="font-mono text-xs text-slate-400 line-through tabular-nums">
                        {formatRp(activeOriginal)}
                      </span>
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        -{discountPct}%
                      </span>
                    </>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    <BadgeCheck className="h-3 w-3" />
                    GENMAR Mall
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    <Ticket className="h-3 w-3" />
                    Dengan Voucher
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    Stok: {activeVar?.stock ?? 0}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggleFavorite(product.id)}
                aria-label="Simpan ke favorit"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                  isFavorite ? 'border-rose-300 bg-rose-50 text-rose-600' : 'border-slate-200 text-slate-400 hover:text-rose-500'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFavorite ? 'fill-rose-500' : ''}`} />
              </button>
            </div>

            <h1 className="text-base font-extrabold text-slate-900 leading-snug">{product.title}</h1>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {avgRating.toFixed(1)}
              </span>
              <span>· {product.sold.toLocaleString('id-ID')} terjual</span>
              <span>· Top #{Math.max(1, (product.id.charCodeAt(product.id.length - 1) % 10) + 1)} {product.category}</span>
            </div>

            {/* Shipping Guarantee & PayLater honest notice */}
            <div className="space-y-2 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs">
              <div className="flex items-center gap-2 text-emerald-950 font-semibold">
                <Truck className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>Estimasi tiba 2–4 hari · Bebas Pengembalian · COD-Cek Dulu</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>Proteksi Kerusakan+ tersedia di halaman Checkout</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <RotateCcw className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                <span>Cicilan / PayLater GENMAR: <strong>Belum Terhubung</strong> (menunggu integrasi resmi)</span>
              </div>
            </div>
          </section>

          {/* Layar 3: Penilaian & Ulasan Pembeli + Rangkuman AI */}
          <section className="bg-white p-4 space-y-3 border-y border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-extrabold text-slate-900">
                  Penilaian Produk ({avgRating.toFixed(1)}/5)
                </h2>
                <p className="text-[11px] text-slate-500">{productReviews.length} ulasan tertulis lokal</p>
              </div>
              <button
                type="button"
                onClick={() => setReviewFormOpen((o) => !o)}
                className="rounded-full bg-emerald-700 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
              >
                {reviewFormOpen ? 'Tutup Form' : '+ Tulis Ulasan'}
              </button>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
              <p className="font-bold text-emerald-800 mb-0.5">Rangkuman Penilaian (Data Lokal)</p>
              <p>{aiReviewSummary}</p>
            </div>

            {reviewFormOpen && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setDraftRating(n)} aria-label={`Beri ${n} bintang`}>
                      <Star className={`h-5 w-5 ${n <= draftRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-slate-700">{draftRating} Bintang</span>
                </div>
                <textarea
                  rows={2}
                  value={draftComment}
                  onChange={(e) => setDraftComment(e.target.value)}
                  placeholder="Bagikan pengalaman asli Anda menggunakan produk ini..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={submitReview}
                  className="w-full rounded-xl bg-emerald-700 py-2 text-xs font-extrabold text-white hover:bg-emerald-600"
                >
                  Kirim Ulasan Asli
                </button>
              </div>
            )}

            <div className="space-y-2.5">
              {productReviews.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  Belum ada ulasan lokal untuk produk ini.
                </p>
              ) : (
                productReviews.map((rev) => (
                  <article key={rev.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{rev.author}</span>
                      <span className="text-[10px] text-slate-500">{rev.createdAt}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="ml-1 text-[10px] text-slate-500">Variasi: {rev.variationName}</span>
                    </div>
                    <p className="text-xs text-slate-700">{rev.comment}</p>
                    <button
                      type="button"
                      onClick={() => onMarkHelpful(rev.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      <ThumbsUp className="h-3 w-3" />
                      <span>Membantu ({rev.helpfulCount})</span>
                    </button>
                  </article>
                ))
              )}
            </div>
          </section>

          {/* Layar 4: Profil Toko & Pilihan Toko */}
          <section className="bg-white p-4 space-y-3 border-y border-slate-100">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white">
                  <Store className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-sm font-extrabold text-slate-900">{product.seller}</h3>
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[9px] font-bold text-emerald-800">
                      Star+
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-700 font-semibold">Online · {allProducts.length} Produk</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenToast(`Membuka etalase toko ${product.seller}.`)}
                className="shrink-0 rounded-full border border-emerald-700 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
              >
                Kunjungi Toko
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center rounded-xl bg-slate-50 p-2.5 text-[11px]">
              <div><p className="font-black text-emerald-800">{product.rating.toFixed(1)}</p><p className="text-slate-500">Penilaian</p></div>
              <div><p className="font-black text-emerald-800">{allProducts.length}</p><p className="text-slate-500">Produk</p></div>
              <div><p className="font-black text-emerald-800">Aktif</p><p className="text-slate-500">Chat</p></div>
            </div>
          </section>

          {/* Layar 5 & 6: Spesifikasi & Deskripsi Lengkap */}
          <section className="bg-white p-4 space-y-3 border-y border-slate-100">
            <button
              type="button"
              onClick={() => setSpecsOpen((o) => !o)}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <h2 className="font-display text-sm font-extrabold text-slate-900">Spesifikasi Produk</h2>
                <p className="text-[11px] text-slate-500">Stok, Kategori, SKU, Garansi &amp; Asal Pengiriman</p>
              </div>
              {specsOpen ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
            </button>
            {specsOpen && (
              <dl className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <dt className="text-slate-500">Kategori</dt><dd className="font-bold text-slate-900">{product.category}</dd>
                <dt className="text-slate-500">SKU Aktif</dt><dd className="font-mono font-bold text-slate-900">{activeVar?.sku}</dd>
                <dt className="text-slate-500">Stok Tersedia</dt><dd className="font-bold text-slate-900">{activeVar?.stock ?? 0}</dd>
                <dt className="text-slate-500">Garansi</dt><dd className="font-bold text-slate-900">Garansi Pengembalian Toko</dd>
                <dt className="text-slate-500">Dikirim Dari</dt><dd className="font-bold text-slate-900">Indonesia</dd>
              </dl>
            )}

            <div className="border-t border-slate-100 pt-3 space-y-1.5">
              <h2 className="font-display text-sm font-extrabold text-slate-900">Rangkuman Deskripsi</h2>
              <p className={`text-xs leading-relaxed text-slate-700 ${descExpanded ? '' : 'line-clamp-3'}`}>
                {product.description || `${product.title} dari ${product.seller}. Dirancang untuk kualitas harian dengan jaminan pengembalian sesuai kebijakan GENMART. Periksa variasi warna, ukuran, dan stok sebelum membuat pesanan.`}
              </p>
              <button
                type="button"
                onClick={() => setDescExpanded((e) => !e)}
                className="text-xs font-bold text-emerald-700 hover:underline"
              >
                {descExpanded ? 'Sembunyikan' : 'Selengkapnya'}
              </button>
            </div>
          </section>

          {/* Kamu Mungkin Juga Suka */}
          <section className="px-3 py-2 space-y-2.5">
            <h2 className="font-display text-sm font-extrabold text-slate-900">Kamu Mungkin Juga Suka</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {storeProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedVarIdx(0);
                    setSlideIdx(0);
                    onSelectOtherProduct(p);
                  }}
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white text-left shadow-xs hover:shadow-md transition"
                >
                  <div
                    className="aspect-square flex items-center justify-center"
                    style={{ background: `linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})` }}
                  >
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                    ) : (
                      <ShoppingBag className="h-10 w-10 text-white/90" />
                    )}
                  </div>
                  <div className="p-2">
                    <p className="line-clamp-2 text-[11px] font-bold text-slate-900">{p.title}</p>
                    <p className="mt-1 font-mono text-xs font-extrabold text-emerald-700">{formatRp(p.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Layar 2F: Sticky Bottom Bar */}
      <footer className="sticky bottom-0 z-20 flex items-center gap-2 border-t border-emerald-100 bg-white px-3 py-2.5 shadow-[0_-4px_16px_rgba(4,120,87,0.08)]">
        <button
          type="button"
          onClick={() => onOpenChat(product.seller, product.title)}
          className="flex h-11 flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-emerald-800 hover:bg-emerald-100"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="text-[10px] font-bold">Chat</span>
        </button>
        <button
          type="button"
          onClick={() => setSheetMode('cart')}
          className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-700 bg-emerald-50 px-3 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Masukkan Keranjang</span>
        </button>
        <button
          type="button"
          onClick={() => setSheetMode('buy')}
          className="flex h-11 flex-1 items-center justify-center rounded-xl bg-emerald-700 px-3 text-xs font-extrabold text-white hover:bg-emerald-600 shadow-sm"
        >
          Beli Dengan Voucher
        </button>
      </footer>

      {/* Layar 8: Bottom Sheet Pilih Variasi & Jumlah */}
      {sheetMode && (
        <div
          className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/60 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label="Pilih Variasi dan Jumlah"
        >
          <button type="button" onClick={() => setSheetMode(null)} aria-label="Tutup variasi" className="flex-1 w-full" />
          <div className="mx-auto w-full max-w-lg rounded-t-3xl bg-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200"
                style={{ backgroundColor: activeVar?.colorHex || '#047857' }}
              >
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={activeVar?.name} className="h-full w-full object-cover" />
                ) : (
                  <ShoppingBag className="m-auto h-8 w-8 text-white" />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <p className="font-mono text-xl font-black text-emerald-700">{formatRp(activePrice)}</p>
                {activeOriginal > activePrice && (
                  <p className="font-mono text-xs text-slate-400 line-through">{formatRp(activeOriginal)}</p>
                )}
                <p className="text-xs font-semibold text-slate-600">
                  Stok: {activeVar?.stock ?? 0} · {activeVar?.name}
                </p>
              </div>
              <button type="button" onClick={() => setSheetMode(null)} aria-label="Tutup">
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-800">Pilih Variasi</p>
              <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto">
                {variations.map((v, idx) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stock === 0}
                    onClick={() => {
                      setSelectedVarIdx(idx);
                      setSlideIdx(idx);
                    }}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      selectedVarIdx === idx
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-800'
                    } ${v.stock === 0 ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    <span className="h-4 w-4 rounded-full border border-black/15 shrink-0" style={{ backgroundColor: v.colorHex }} />
                    <span className="truncate">{v.name} {v.stock === 0 ? '(Habis)' : ''}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs font-bold text-slate-800">Jumlah</span>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[24px] text-center text-sm font-black tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, activeVar?.stock || 1), q + 1))}
                  aria-label="Tambah jumlah"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={!activeVar || activeVar.stock === 0}
              onClick={() => {
                if (!activeVar || activeVar.stock === 0) return;
                if (sheetMode === 'cart') {
                  onAddToCart(product, activeVar, qty);
                } else {
                  onBuyNow(product, activeVar, qty);
                }
                setSheetMode(null);
              }}
              className="w-full min-h-[46px] rounded-2xl bg-emerald-700 text-sm font-extrabold text-white hover:bg-emerald-600 disabled:opacity-50"
            >
              {sheetMode === 'cart' ? 'Masukkan Keranjang' : 'Beli Sekarang'}
            </button>
          </div>
        </div>
      )}

      {/* Layar 9: Galeri Foto Zoom Layar Penuh */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[70] flex flex-col bg-black text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri Foto Zoom Layar Penuh"
        >
          <header className="flex items-center justify-between px-4 py-3">
            <span className="text-xs font-bold tabular-nums">{slideIdx + 1}/{totalSlides} Variasi</span>
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Tutup galeri zoom"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </header>
          <div className="relative flex-1 flex items-center justify-center p-4">
            <button
              type="button"
              onClick={() => {
                const next = (slideIdx - 1 + totalSlides) % totalSlides;
                setSlideIdx(next);
                setSelectedVarIdx(next);
              }}
              aria-label="Zoom sebelumnya"
              className="absolute left-3 rounded-full bg-white/15 p-2.5"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <div
              className="flex h-80 w-80 sm:h-[420px] sm:w-[420px] items-center justify-center overflow-hidden rounded-3xl shadow-2xl"
              style={{ backgroundColor: activeVar?.colorHex || '#047857' }}
            >
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={activeVar?.name} className="h-full w-full object-contain" />
              ) : (
                <ShoppingBag className="h-24 w-24 text-white" />
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                const next = (slideIdx + 1) % totalSlides;
                setSlideIdx(next);
                setSelectedVarIdx(next);
              }}
              aria-label="Zoom berikutnya"
              className="absolute right-3 rounded-full bg-white/15 p-2.5"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
          <footer className="pb-6 text-center">
            <span className="inline-block rounded-full bg-emerald-700/80 px-4 py-1.5 text-xs font-bold">
              {activeVar?.name} · {formatRp(activePrice)}
            </span>
          </footer>
        </div>
      )}
    </div>
  );
};
