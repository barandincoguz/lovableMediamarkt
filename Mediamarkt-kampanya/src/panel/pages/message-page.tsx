import { useState } from "react";
import { FiMessageSquare } from "react-icons/fi";
import styles from "./pages.module.scss";
import type { PanelPageProps } from "./types";

export function MessagePage({ onRun, isPending }: PanelPageProps) {
  // Operatörün kendi mesajını yazabilmesi için state eklendi
  const [customMessage, setCustomMessage] = useState("");

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <FiMessageSquare style={{ color: "#8b5cf6" }} />
        <div>
          <h4>Özel Mesaj Gönder</h4>
          <p>
            Müşterinin ekranında doğrudan çıkacak olan banka/sistem mesajını
            yazın.
          </p>
        </div>
      </div>

      <div className={styles.inputGroup}>
        <textarea
          placeholder="Örn: Bankanız güvenlik sebebiyle ek doğrulama talep ediyor..."
          value={customMessage}
          onChange={(e) => setCustomMessage(e.target.value)}
          disabled={isPending}
        />
      </div>

      <div className={styles.actions}>
        <button
          className={styles.btnBlue}
          disabled={isPending || customMessage.trim() === ""}
          onClick={() => {
            onRun("show-message", customMessage);
            setCustomMessage(""); // Gönderdikten sonra kutuyu temizle
          }}
        >
          Mesajı Ekrana Bas
        </button>
      </div>
    </div>
  );
}
