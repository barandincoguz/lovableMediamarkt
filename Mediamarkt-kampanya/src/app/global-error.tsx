"use client";

import styles from "./error.module.scss";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error(error);

  return (
    <html lang="de">
      <body>
        <div className={styles.screen}>
          <div className={styles.card}>
            <span className={styles.eyebrow}>Systemfehler</span>
            <h1>Die Anwendung konnte nicht korrekt aufgebaut werden.</h1>
            <p>
              Ein globaler Fehler ist aufgetreten. Bitte lade die Seite neu oder
              versuche den letzten Schritt erneut.
            </p>
            <div className={styles.actions}>
              <button type="button" onClick={reset}>
                Neu laden
              </button>
              <a href="/">Zur Startseite</a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
