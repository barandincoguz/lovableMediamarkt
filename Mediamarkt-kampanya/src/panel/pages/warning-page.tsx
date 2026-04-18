import { FiAlertTriangle } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function WarningPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiAlertTriangle />
        <div>
          <h4>Uyarı sayfası</h4>
          <p>Risk veya inceleme gerektiğinde uyarı durumunu gösterir.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" disabled={isPending} onClick={() => onRun("show-warning")}>
          Uyarıya geçir
        </button>
      </div>
    </div>
  );
}
