import { FiMessageSquare } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function MessagePage({ onRun, isPending }: PanelPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiMessageSquare />
        <div>
          <h4>Mesaj sayfası</h4>
          <p>Operatör notunu öğrencinin ekranına ara katman olarak düşürür.</p>
        </div>
      </div>
      <div className={styles.actions}>
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            onRun("show-message", "Oturum, operatör tarafından manuel demo inceleme için işaretlendi.")
          }
        >
          Mesaj gönder
        </button>
      </div>
    </div>
  );
}
