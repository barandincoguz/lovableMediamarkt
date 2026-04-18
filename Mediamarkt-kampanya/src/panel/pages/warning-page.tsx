import { FiAlertTriangle } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function WarningPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiAlertTriangle style={{ color: "#ef4444" }} />
        <div>
          <h4>Ödeme Reddi</h4>
          <p>
            Müşteriye bankanın ödemeyi reddettiğini (bakiye yetersiz, limit vb.)
            gösteren uyarı ekranı.
          </p>
        </div>
      </div>
      <div className={styles.actions}>
        <button
          className={styles.btnRed}
          disabled={isPending}
          onClick={() => onRun("show-warning")}
        >
          Ödeme Reddedildi
        </button>
      </div>
    </div>
  );
}
