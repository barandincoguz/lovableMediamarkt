"use client";

import { useEffect } from "react";
import styles from "./error.module.scss";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <span className={styles.eyebrow}>MediaMarkt Demo</span>
        <h1>Etwas ist schiefgelaufen.</h1>
        <p>
          Die Seite konnte nicht korrekt geladen werden. Bitte versuche es erneut
          oder kehre zur Startseite zur&uuml;ck.
        </p>
        <div className={styles.actions}>
          <button type="button" onClick={reset}>
            Erneut versuchen
          </button>
          <a href="/">Zur Startseite</a>
        </div>
      </div>
    </div>
  );
}
