import { FiCheckCircle } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function SuccessPage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiCheckCircle />
        <div>
          <h4>Başarı sayfası</h4>
          <p>Demo akışını başarılı şekilde bitiren ekranı açar.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" disabled={isPending} onClick={() => onRun("show-success")}>
          Başarılı tamamla
        </button>
      </div>
    </div>
  );
}
