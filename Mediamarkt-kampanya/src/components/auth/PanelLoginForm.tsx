"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./PanelLoginForm.module.scss";

export function PanelLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      className={styles.form}
      onSubmit={async (event) => {
        event.preventDefault();
        setError("");

        const response = await fetch("/api/panel/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ password })
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          setError(payload.error || "Erişim reddedildi");
          return;
        }

        router.push("/panel");
      }}
    >
      <h1>Demo panel girişi</h1>
      <label>
        Panel şifresi
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Laboratuvar panel şifresini gir"
        />
      </label>
      <button type="submit">Giriş yap</button>
      {error ? <p>{error}</p> : null}
    </form>
  );
}
