import { FiClock } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function WaitPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiClock style={{ color: "#3b82f6" }} />
        <div>
          <h4>Bekleme / Yükleme Akışı</h4>
          <p>
            Müşteriye banka bağlantısı kuruluyor animasyonu veya bekleme uyarısı
            gösterir.
          </p>
        </div>
      </div>
      <div className={styles.actions}>
        <button
          className={styles.btnBlue}
          disabled={isPending}
          onClick={() => onRun("show-loading")}
        >
          Yükleniyor (Spinner)
        </button>
        <button
          className={styles.btnBlue}
          disabled={isPending}
          onClick={() => onRun("show-wait")}
        >
          Banka Bekletmesi 1
        </button>
        <button
          className={styles.btnBlue}
          disabled={isPending}
          onClick={() => onRun("show-secondary-wait")}
        >
          Ek Onay Bekletmesi
        </button>
      </div>
    </div>
  );
}
