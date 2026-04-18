"use client";

import Image from "next/image";
import Link from "next/link";
import { FiMinus, FiPlus, FiShield } from "react-icons/fi";
import { formatCurrencyFromCents } from "@/lib/format";
import { useCartStore } from "@/storefront/state/cart-store";
import styles from "./CartClient.module.scss";

export function CartClient() {
  const items = useCartStore((state) => state.items);
  const increaseItem = useCartStore((state) => state.increaseItem);
  const decreaseItem = useCartStore((state) => state.decreaseItem);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const total = items.reduce(
    (sum, item) => sum + item.priceInCents * item.quantity,
    0
  );
  const shipping = total >= 5900 ? 0 : 499;
  const grandTotal = total + shipping;

  if (!items.length) {
    return (
      <section className={styles.empty}>
        <h1>Dein Warenkorb ist leer</h1>
        <p>Lege mindestens ein Produkt in den Warenkorb, um die Demo-Kasse zu starten.</p>
        <Link href="/">Zurück zum Shop</Link>
      </section>
    );
  }

  return (
    <section className={styles.cart}>
      <div className={styles.list}>
        <div className={styles.listHeader}>
          <div>
            <span className={styles.eyebrow}>Warenkorb</span>
            <h1>Artikel in deinem Warenkorb</h1>
          </div>
          <Link href="/" className={styles.continueShopping}>
            Weiter einkaufen
          </Link>
        </div>
        {items.map((item) => (
          <article key={item.productId} className={styles.item}>
            <Image src={item.imageUrl} alt={item.name} width={160} height={110} />
            <div className={styles.meta}>
              <h2>{item.name}</h2>
              <p>Art.-Nr. {item.productId.toString().padStart(6, "0")}</p>
              <div className={styles.quantityBox}>
                <span>Menge</span>
                <div className={styles.stepper}>
                  <button type="button" onClick={() => decreaseItem(item.productId)}>
                    <FiMinus />
                  </button>
                  <strong>{item.quantity}</strong>
                  <button type="button" onClick={() => increaseItem(item.productId)}>
                    <FiPlus />
                  </button>
                </div>
              </div>
              <div className={styles.priceRow}>
                <span>Einzelpreis</span>
                <strong>{formatCurrencyFromCents(item.priceInCents)}</strong>
              </div>
            </div>
            <div className={styles.sideActions}>
              <strong>{formatCurrencyFromCents(item.priceInCents * item.quantity)}</strong>
              <button type="button" onClick={() => removeItem(item.productId)}>
                Entfernen
              </button>
            </div>
          </article>
        ))}
      </div>
      <aside className={styles.summary}>
        <span className={styles.eyebrow}>Bestellübersicht</span>
        <h2>Deine Zusammenfassung</h2>
        <div className={styles.summaryLine}>
          <span>Zwischensumme</span>
          <strong>{formatCurrencyFromCents(total)}</strong>
        </div>
        <div className={styles.summaryLine}>
          <span>Versand</span>
          <strong>
            {shipping === 0 ? "Kostenlos" : formatCurrencyFromCents(shipping)}
          </strong>
        </div>
        <div className={`${styles.summaryLine} ${styles.totalLine}`}>
          <span>Gesamtsumme</span>
          <strong>{formatCurrencyFromCents(grandTotal)}</strong>
        </div>
        <div className={styles.assurance}>
          <FiShield />
          <p>30 Tage Rückgaberecht und sichere Lieferung im Demo-Shop.</p>
        </div>
        <Link href="/checkout">Ausgewählte Produkte bezahlen</Link>
        <button type="button" onClick={clearCart}>
          Warenkorb leeren
        </button>
      </aside>
    </section>
  );
}
