"use client";

import { useCallback, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FiEdit2, FiTrash2, FiPlus, FiArrowLeft } from "react-icons/fi";
import { toast } from "sonner";
import {
  fetchPanelProducts,
  fetchPanelCategories,
  createPanelProduct,
  updatePanelProduct,
  deletePanelProduct,
  hardDeletePanelProduct,
  bulkPanelProducts,
  type BulkProductAction,
} from "@/storefront/api";
import { ProductDrawer } from "./ProductDrawer";
import { BulkActionBar } from "./BulkActionBar";
import { formatCurrencyFromCents } from "@/lib/format";

export function ProductsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [modalProduct, setModalProduct] = useState<any | null | "new">(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const closeDrawer = useCallback(() => setModalProduct(null), []);

  const productsQuery = useQuery({
    queryKey: ["panel-products"],
    queryFn: fetchPanelProducts,
  });

  const categoriesQuery = useQuery({
    queryKey: ["panel-categories"],
    queryFn: fetchPanelCategories,
  });

  const createMutation = useMutation({
    mutationFn: createPanelProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["panel-products"] });
      setModalProduct(null);
      toast.success("Ürün oluşturuldu");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Record<string, unknown> }) =>
      updatePanelProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["panel-products"] });
      setModalProduct(null);
      toast.success("Ürün güncellendi");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: deletePanelProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["panel-products"] });
      setSelectedIds(new Set());
      toast.success("Ürün devre dışı bırakıldı");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const hardDeleteMutation = useMutation({
    mutationFn: hardDeletePanelProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["panel-products"] });
      setSelectedIds(new Set());
      toast.success("Ürün kalıcı olarak silindi");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const bulkMutation = useMutation({
    mutationFn: ({ action, ids }: { action: BulkProductAction; ids: number[] }) =>
      bulkPanelProducts(action, ids),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["panel-products"] });
      setSelectedIds(new Set());
      const verb =
        res.action === "activate" ? "aktif edildi" :
        res.action === "deactivate" ? "pasife alındı" : "kalıcı olarak silindi";
      toast.success(`${res.affected} ürün ${verb}`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: number; isActive: boolean }) =>
      updatePanelProduct(id, { isActive }),
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ["panel-products"] });
      const prev = queryClient.getQueryData<any[]>(["panel-products"]);
      queryClient.setQueryData<any[]>(["panel-products"], (old) =>
        (old ?? []).map((p) => (p.id === id ? { ...p, isActive } : p)),
      );
      return { prev };
    },
    onError: (err: Error, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(["panel-products"], ctx.prev);
      toast.error(err.message);
    },
    onSuccess: (_res, { isActive }) =>
      toast.success(isActive ? "Ürün aktif edildi" : "Ürün pasife alındı"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["panel-products"] }),
  });

  const handleSubmit = (data: Record<string, unknown>) => {
    if (modalProduct === "new") {
      createMutation.mutate(data);
    } else if (modalProduct?.id) {
      updateMutation.mutate({ id: modalProduct.id, data });
    }
  };

  const handleDelete = (product: any) => {
    if (window.confirm(`"${product.name}" ürününü devre dışı bırakmak istediğinize emin misiniz?`)) {
      deleteMutation.mutate(product.id);
    }
  };

  const handleHardDelete = (product: any) => {
    if (window.confirm(`"${product.name}" ürününü VERİTABANINDAN KALICI olarak silmek istediğinize emin misiniz? Bu işlem GERİ ALINAMAZ.`)) {
      hardDeleteMutation.mutate(product.id);
    }
  };

  const products = productsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const isMutating = createMutation.isPending || updateMutation.isPending;

  const selectedArray = () => products.filter((p: any) => selectedIds.has(p.id));

  const toggleRow = (id: number) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const allSelected = products.length > 0 && products.every((p: any) => selectedIds.has(p.id));
  const someSelected = selectedIds.size > 0 && !allSelected;

  const toggleAll = () =>
    setSelectedIds(allSelected ? new Set() : new Set(products.map((p: any) => p.id)));

  const handleBulkActivate = () =>
    bulkMutation.mutate({ action: "activate", ids: [...selectedIds] });

  const handleBulkDeactivate = () =>
    bulkMutation.mutate({ action: "deactivate", ids: [...selectedIds] });

  const handleBulkHardDelete = () => {
    const sel = selectedArray();
    const names = sel.slice(0, 5).map((p: any) => `- ${p.name}`).join("\n");
    const more = sel.length > 5 ? `\n- ... (+${sel.length - 5} ürün daha)` : "";
    const ok = window.confirm(
      `${sel.length} ürünü VERİTABANINDAN KALICI olarak silmek istediğinize emin misiniz?\n\n${names}${more}\n\nBu işlem GERİ ALINAMAZ.`,
    );
    if (ok) bulkMutation.mutate({ action: "hard-delete", ids: sel.map((p: any) => p.id) });
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1c", color: "#e2e8f0", padding: "2rem" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
        <button
          type="button"
          onClick={() => router.push("/panel")}
          style={{ display: "flex", alignItems: "center", gap: "0.4rem", color: "#94a3b8", background: "none", border: "none", cursor: "pointer", fontSize: "0.875rem" }}
        >
          <FiArrowLeft size={16} /> Panele Dön
        </button>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#fff", margin: 0 }}>
          Ürün Yönetimi
        </h1>
        <div style={{ marginLeft: "auto" }}>
          <button
            type="button"
            onClick={() => setModalProduct("new")}
            style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "#e30613", color: "#fff", border: "none", borderRadius: "6px", padding: "0.5rem 1rem", fontWeight: 600, fontSize: "0.875rem", cursor: "pointer" }}
          >
            <FiPlus size={16} /> Yeni Ürün Ekle
          </button>
        </div>
      </div>

      {/* Bulk Action Bar */}
      <BulkActionBar
        count={selectedIds.size}
        isPending={bulkMutation.isPending || toggleActiveMutation.isPending || deleteMutation.isPending || hardDeleteMutation.isPending}
        onActivate={handleBulkActivate}
        onDeactivate={handleBulkDeactivate}
        onHardDelete={handleBulkHardDelete}
      />

      {/* Table */}
      <div style={{ background: "#1e293b", borderRadius: "8px", border: "1px solid #334155", overflow: "hidden" }}>
        {productsQuery.isLoading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>Yükleniyor...</div>
        ) : products.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "#64748b" }}>
            Henüz ürün eklenmedi. "Yeni Ürün Ekle" butonuna tıklayın.
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem" }}>
            <thead>
              <tr style={{ background: "#0f172a", borderBottom: "1px solid #334155" }}>
                <th style={{ padding: "0.75rem 1rem", width: 40 }}>
                  <input
                    type="checkbox"
                    data-testid="panel-products-select-all"
                    checked={allSelected}
                    ref={(el) => { if (el) el.indeterminate = someSelected; }}
                    onChange={toggleAll}
                    style={{ width: 16, height: 16, accentColor: "#e30613", cursor: "pointer" }}
                  />
                </th>
                {["Görsel", "Ürün Adı", "SKU", "Kategori", "Fiyat", "Durum", "İşlemler"].map((h) => (
                  <th key={h} style={{ padding: "0.75rem 1rem", textAlign: "left", color: "#94a3b8", fontWeight: 600, fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {products.map((p: any, idx: number) => (
                <tr
                  key={p.id}
                  style={{ borderBottom: "1px solid #1e293b", background: idx % 2 === 0 ? "transparent" : "#0f172a40" }}
                >
                  <td style={{ padding: "0.75rem 1rem", width: 40 }}>
                    <input
                      type="checkbox"
                      data-testid={`panel-products-row-checkbox-${p.id}`}
                      checked={selectedIds.has(p.id)}
                      onChange={() => toggleRow(p.id)}
                      style={{ width: 16, height: 16, accentColor: "#e30613", cursor: "pointer" }}
                    />
                  </td>
                  <td style={{ padding: "0.75rem 1rem" }}>
                    <img src={p.imageUrl} alt={p.name} style={{ width: 48, height: 48, objectFit: "contain", background: "#fff", borderRadius: 4 }} />
                  </td>
                  <td style={{ padding: "0.75rem 1rem", maxWidth: 200 }}>
                    <div style={{ fontWeight: 600, color: "#f1f5f9", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                    {p.badge && <span style={{ fontSize: "0.7rem", background: "#e30613", color: "#fff", padding: "1px 6px", borderRadius: 3, marginTop: 2, display: "inline-block" }}>{p.badge}</span>}
                  </td>
                  <td style={{ padding: "0.75rem 1rem", color: "#94a3b8", fontFamily: "monospace" }}>{p.sku}</td>
                  <td style={{ padding: "0.75rem 1rem", color: "#94a3b8" }}>{p.category?.name ?? "-"}</td>
                  <td style={{ padding: "0.75rem 1rem", color: "#e30613", fontWeight: 700 }}>
                    {formatCurrencyFromCents(p.priceInCents, p.currency)}
                  </td>
                  <td style={{ padding: "0.75rem 1rem" }}>
                    <button
                      type="button"
                      data-testid={`panel-products-status-toggle-${p.id}`}
                      disabled={toggleActiveMutation.isPending && toggleActiveMutation.variables?.id === p.id}
                      onClick={() => toggleActiveMutation.mutate({ id: p.id, isActive: !p.isActive })}
                      style={{
                        fontSize: "0.75rem", padding: "2px 8px", borderRadius: 4, fontWeight: 600,
                        background: p.isActive ? "#14532d" : "#450a0a",
                        color: p.isActive ? "#86efac" : "#fca5a5",
                        border: "none",
                        cursor: toggleActiveMutation.isPending && toggleActiveMutation.variables?.id === p.id ? "not-allowed" : "pointer",
                      }}
                    >
                      {p.isActive ? "Aktif" : "Pasif"}
                    </button>
                  </td>
                  <td style={{ padding: "0.75rem 1rem" }}>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <button
                        type="button"
                        onClick={() => setModalProduct(p)}
                        title="Düzenle"
                        data-testid={`panel-products-edit-${p.id}`}
                        style={{ background: "#334155", border: "none", borderRadius: 4, padding: "6px", color: "#94a3b8", cursor: "pointer" }}
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        title="Devre Dışı Bırak (Pasife Al)"
                        disabled={deleteMutation.isPending}
                        style={{ background: "#450a0a", border: "none", borderRadius: 4, padding: "6px", color: "#fca5a5", cursor: "pointer" }}
                      >
                        <FiTrash2 size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleHardDelete(p)}
                        title="Kalıcı Olarak Sil"
                        disabled={hardDeleteMutation.isPending}
                        style={{ background: "#7f1d1d", border: "1px solid #991b1b", borderRadius: 4, padding: "6px", color: "#ff6b6b", cursor: "pointer", fontWeight: 700, fontSize: "10px", minWidth: 28 }}
                      >
                        ✕
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div style={{ marginTop: "1rem", color: "#475569", fontSize: "0.75rem" }}>
        Toplam {products.length} ürün · Pasif ürünler mağazada görünmez
      </div>

      {/* Modal */}
      {modalProduct !== null && (
        <ProductDrawer
          product={modalProduct === "new" ? undefined : modalProduct}
          categories={categories}
          isPending={isMutating}
          onSubmit={handleSubmit}
          onClose={closeDrawer}
        />
      )}
    </div>
  );
}
