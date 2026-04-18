import { FiRefreshCw } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function RetryPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiRefreshCw />
        <div>
          <h4>Tekrar sayfası</h4>
          <p>Akışı yeniden denetmek veya aynı adımı tekrar ettirmek için.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" disabled={isPending} onClick={() => onRun("show-retry")}>
          Tekrar iste
        </button>
      </div>
    </div>
  );
}
