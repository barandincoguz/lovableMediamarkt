import { FiCheckCircle } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function SuccessPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiCheckCircle style={{ color: "#10b981" }} />
        <div>
          <h4>Başarı Sayfası</h4>
          <p>
            Müşteriye ödemenin başarıyla alındığını gösterir ve onay ekranını
            açar.
          </p>
        </div>
      </div>
      <div className={styles.actions}>
        <button
          className={styles.btnGreen}
          disabled={isPending}
          onClick={() => onRun("show-success")}
        >
          Ödemeyi Onayla (Başarılı)
        </button>
      </div>
    </div>
  );
}
