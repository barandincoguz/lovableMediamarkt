import styles from "./error.module.scss";

export default function NotFound() {
  return (
    <div className={styles.screen}>
      <div className={styles.card}>
        <span className={styles.eyebrow}>404</span>
        <h1>Diese Seite wurde nicht gefunden.</h1>
        <p>
          Der aufgerufene Inhalt ist nicht verf&uuml;gbar oder wurde verschoben.
        </p>
        <div className={styles.actions}>
          <a href="/">Zur Startseite</a>
          <a href="/panel-login">Zum Panel</a>
        </div>
      </div>
    </div>
  );
}
