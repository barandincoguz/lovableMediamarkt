"use client";

import type { CSSProperties } from "react";

interface Props {
  count: number;
  isPending: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
  onHardDelete: () => void;
}

const btn = (bg: string, color: string, disabled: boolean): CSSProperties => ({
  background: bg,
  color,
  border: "none",
  borderRadius: 6,
  padding: "0.5rem 1rem",
  fontWeight: 600,
  fontSize: "0.8125rem",
  opacity: disabled ? 0.5 : 1,
  cursor: disabled ? "not-allowed" : "pointer",
});

export function BulkActionBar({ count, isPending, onActivate, onDeactivate, onHardDelete }: Props) {
  if (count === 0) return null;
  return (
    <div
      data-testid="panel-products-bulk-bar"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        background: "#1e293b",
        border: "1px solid #334155",
        borderRadius: 8,
        padding: "0.625rem 1rem",
        marginBottom: "0.75rem",
      }}
    >
      <span style={{ color: "#e2e8f0", fontWeight: 600, fontSize: "0.875rem" }}>
        {count} seçili
      </span>
      <div style={{ marginLeft: "auto", display: "flex", gap: "0.5rem" }}>
        <button type="button" data-testid="panel-products-bulk-activate" disabled={isPending} onClick={onActivate} style={btn("#14532d", "#86efac", isPending)}>
          Aktif et
        </button>
        <button type="button" data-testid="panel-products-bulk-deactivate" disabled={isPending} onClick={onDeactivate} style={btn("#334155", "#cbd5e1", isPending)}>
          Pasife al
        </button>
        <button type="button" data-testid="panel-products-bulk-hard-delete" disabled={isPending} onClick={onHardDelete} style={btn("#7f1d1d", "#ff6b6b", isPending)}>
          Kalıcı sil
        </button>
      </div>
    </div>
  );
}
