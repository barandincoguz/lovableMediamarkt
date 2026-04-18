import { FiRotateCcw } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function ResetPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiRotateCcw style={{ color: "#64748b" }} />
        <div>
          <h4>Oturumu Yeniden Başlat</h4>
          <p>
            Müşterinin formlarını temizler ve ödeme akışını başlangıç aşamasına döndürür.
          </p>
        </div>
      </div>
      <div className={styles.actions}>
        <button
          className={styles.btnGray}
          disabled={isPending}
          onClick={() => onRun("reset-flow")}
        >
          Akışı Sıfırla
        </button>
      </div>
    </div>
  );
}
