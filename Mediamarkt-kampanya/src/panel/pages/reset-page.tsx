import { FiRotateCcw } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function ResetPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiRotateCcw />
        <div>
          <h4>Sıfırlama sayfası</h4>
          <p>Akışı tekrar başlangıca alır ve öğrenciyi giriş ekranına döndürür.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" disabled={isPending} onClick={() => onRun("reset-flow")}>
          Akışı sıfırla
        </button>
      </div>
    </div>
  );
}
