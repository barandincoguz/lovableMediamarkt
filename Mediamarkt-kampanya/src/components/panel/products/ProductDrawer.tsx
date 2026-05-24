"use client";

import { useState, useEffect, type FormEvent } from "react";
import { X } from "lucide-react";

interface Category { id: number; name: string; slug: string; }

interface ProductFormData {
  id?: number;
  name: string; sku: string; description: string; imageUrl: string;
  priceEur: string; currency: string; badge: string; isActive: boolean;
  categoryId: string; galleryImagesRaw: string;
}

interface Props {
  product?: Partial<ProductFormData> & { id?: number; priceInCents?: number };
  categories: Category[];
  isPending: boolean;
  onSubmit: (data: Record<string, unknown>) => void;
  onClose: () => void;
}

const empty: ProductFormData = {
  name: "", sku: "", description: "", imageUrl: "",
  priceEur: "", currency: "EUR", badge: "", isActive: true,
  categoryId: "", galleryImagesRaw: "",
};

const inputCls = "w-full bg-[#0f172a] border border-[#334155] rounded px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#e30613]";
const labelCls = "block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1";

export function ProductDrawer({ product, categories, isPending, onSubmit, onClose }: Props) {
  const [form, setForm] = useState<ProductFormData>(() => {
    if (!product) return empty;
    return {
      ...empty,
      ...product,
      priceEur: product.priceInCents ? (product.priceInCents / 100).toFixed(2) : product.priceEur ?? "",
      categoryId: product.categoryId ? String(product.categoryId) : "",
      galleryImagesRaw: Array.isArray((product as any).galleryImages)
        ? (product as any).galleryImages.join(", ")
        : product.galleryImagesRaw ?? "",
      badge: product.badge ?? "",
    };
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (key: keyof ProductFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ ...form, categoryId: Number(form.categoryId), isActive: form.isActive });
  };

  const isEdit = !!product?.id;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onMouseDown={onClose}>
      <div
        data-testid="panel-products-drawer"
        className="bg-[#1e293b] border-l border-[#334155] w-[480px] max-w-full h-full overflow-y-auto shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#334155] sticky top-0 bg-[#1e293b] z-10">
          <h2 className="text-base font-bold text-white">
            {isEdit ? "Ürünü Düzenle" : "Yeni Ürün Ekle"}
          </h2>
          <button type="button" data-testid="panel-products-drawer-cancel" onClick={onClose} className="text-slate-400 hover:text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1">
          <div className="px-6 py-5 space-y-4 flex-1 overflow-y-auto">
          <div>
            <label className={labelCls}>Ürün Adı *</label>
            <input className={inputCls} value={form.name} onChange={set("name")} required placeholder="Samsung Galaxy S24" />
          </div>
          <div>
            <label className={labelCls}>SKU *</label>
            <input className={inputCls} value={form.sku} onChange={set("sku")} required placeholder="SAM-S24-256" />
          </div>
          <div>
            <label className={labelCls}>Açıklama *</label>
            <textarea className={inputCls} value={form.description} onChange={set("description")} required rows={3} placeholder="Ürün açıklaması..." />
          </div>
          <div>
            <label className={labelCls}>Görsel URL *</label>
            <input className={inputCls} value={form.imageUrl} onChange={set("imageUrl")} required placeholder="https://..." />
          </div>
          <div>
            <label className={labelCls}>Fiyat (EUR) *</label>
            <input className={inputCls} type="number" step="0.01" min="0" value={form.priceEur} onChange={set("priceEur")} required placeholder="299.99" />
          </div>
          <div>
            <label className={labelCls}>Kategori *</label>
            <select className={inputCls} value={form.categoryId} onChange={set("categoryId")} required>
              <option value="">Kategori seç...</option>
              {categories.map((c) => (<option key={c.id} value={c.id}>{c.name}</option>))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Para Birimi</label>
            <input className={inputCls} value={form.currency} onChange={set("currency")} placeholder="EUR" />
          </div>
          <div>
            <label className={labelCls}>Rozet (opsiyonel)</label>
            <input className={inputCls} value={form.badge} onChange={set("badge")} placeholder="Yeni, İndirim..." />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={set("isActive")} className="w-4 h-4 accent-[#e30613]" />
            <span className="text-sm text-slate-300">Aktif (mağazada görünür)</span>
          </label>
          <div>
            <label className={labelCls}>Galeri Görselleri (virgülle ayrılmış URL'ler)</label>
            <input className={inputCls} value={form.galleryImagesRaw} onChange={set("galleryImagesRaw")} placeholder="https://img1.jpg, https://img2.jpg" />
          </div>
          </div>

          <div className="flex justify-end gap-3 px-6 py-4 border-t border-[#334155] sticky bottom-0 bg-[#1e293b]">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded border border-[#334155] text-slate-300 hover:bg-[#334155] transition-colors">
              İptal
            </button>
            <button
              type="submit"
              data-testid="panel-products-drawer-submit"
              disabled={isPending}
              className="px-5 py-2 text-sm rounded bg-[#e30613] text-white font-semibold hover:bg-[#c0000f] disabled:opacity-50 transition-colors"
            >
              {isPending ? "Kaydediliyor..." : isEdit ? "Güncelle" : "Oluştur"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
