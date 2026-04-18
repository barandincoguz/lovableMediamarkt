import { FiRefreshCw } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function RetryPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiRefreshCw style={{ color: "#f59e0b" }} />
        <div>
          <h4>Tekrar İste (Hatalı Şifre)</h4>
          <p>
            Müşterinin ekranında "Hatalı SMS Kodu" uyarısı çıkartır ve yeni bir
            şifre girmesini ister.
          </p>
        </div>
      </div>
      <div className={styles.actions}>
        <button
          className={styles.btnOrange}
          disabled={isPending}
          onClick={() => onRun("show-retry")}
        >
          Hatalı Şifre (SMS Tekrar)
        </button>
      </div>
    </div>
  );
}
