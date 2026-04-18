import { FiClock } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function WaitPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiClock />
        <div>
          <h4>Bekleme akışı</h4>
          <p>Öğrenciyi bekleme ekranlarında tutmak için kullanılır.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" disabled={isPending} onClick={() => onRun("show-wait")}>
          Lütfen bekleyin
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => onRun("show-secondary-wait")}
        >
          Beklet 2
        </button>
      </div>
    </div>
  );
}
