"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createCheckoutSession } from "@/storefront/api";
import { useCartStore } from "@/storefront/state/cart-store";
import styles from "./CheckoutLauncher.module.scss";
import { FormEvent } from "react"; // Dosyanın en üstüne import bölümüne ekle
export function CheckoutLauncher() {
  const router = useRouter();
  const items = useCartStore((state) => state.items);

  // 1. Veriler temizlendi, alanlar boş başlatılıyor
  const [customer, setCustomer] = useState({
    salutation: "Herr",
    firstName: "",
    lastName: "",
    street: "",
    houseNumber: "",
    postalCode: "",
    city: "",
    phone: "",
    email: "",
  });

  const subtotal = items.reduce(
    (sum, item) => sum + item.priceInCents * item.quantity,
    0,
  );
  const shipping = subtotal >= 5900 ? 0 : 499;
  const grandTotal = subtotal + shipping;

  const createSession = useMutation({
    mutationFn: createCheckoutSession,
    onSuccess: (session) => {
      router.push(`/checkout/${session.slug}`);
    },
    onError: (error) => {
      console.error("Failed to create session:", error);
      toast.error(error instanceof Error ? error.message : "Bestellung konnte nicht vorbereitet werden.");
    }
  });

  // 2. Form gönderimi için handler fonksiyonu (Tip eklendi)
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); // Sayfanın yenilenmesini engeller

    createSession.mutate({
      cartItems: items,
      customerSnapshot: customer,
      // Eğer bir ödeme seçimi yapınız varsa buraya onu bağlamalısınız.
      // Şimdilik gerçekçi bir varsayılan ekliyoruz:
      selectedPaymentMethod: "Kreditkarte",
    });
  };

  if (!items.length) {
    return (
      <section className={styles.empty}>
        <h1>Es befinden sich keine Produkte im Warenkorb</h1>
        <p>Lege zuerst Artikel in den Warenkorb, bevor du die Kasse öffnest.</p>
      </section>
    );
  }

  return (
    <section className={styles.checkout}>
      <div className={styles.intro}>
        <span className={styles.eyebrow}>Kasse</span>
        <h1>Lieferadresse und Kontakt</h1>
        <p>
          Bitte fülle die folgenden Felder aus, um deine Bestellung
          abzuschließen.
        </p>
        <div className={styles.checkoutSummary}>
          <div>
            <span>Artikel</span>
            <strong>{items.length}</strong>
          </div>
          <div>
            <span>Zwischensumme</span>
            <strong>
              {new Intl.NumberFormat("de-DE", {
                style: "currency",
                currency: "EUR",
              }).format(subtotal / 100)}
            </strong>
          </div>
        </div>
      </div>

      {/* 3. div yerine form etiketi kullanıldı ve onSubmit eklendi */}
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.sectionTitle}>
          <h2>Persönliche Daten</h2>
          <p>Bitte gib deine Liefer- und Kontaktdaten ein.</p>
        </div>
        <div className={styles.gridTwo}>
          <label>
            Anrede
            <select
              value={customer.salutation}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  salutation: event.target.value,
                }))
              }
              required
            >
              <option>Herr</option>
              <option>Frau</option>
              <option>Keine Angabe</option>
            </select>
          </label>
        </div>
        <div className={styles.gridTwo}>
          <label>
            Vorname
            <input
              value={customer.firstName}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  firstName: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            Nachname
            <input
              value={customer.lastName}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  lastName: event.target.value,
                }))
              }
              required
            />
          </label>
        </div>
        <div className={styles.sectionTitle}>
          <h2>Lieferadresse</h2>
        </div>
        <div className={styles.gridAddress}>
          <label className={styles.streetField}>
            Straße
            <input
              value={customer.street}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  street: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            Nr.
            <input
              value={customer.houseNumber}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  houseNumber: event.target.value,
                }))
              }
              required
            />
          </label>
        </div>
        <div className={styles.gridTwo}>
          <label>
            PLZ
            <input
              value={customer.postalCode}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  postalCode: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            Ort
            <input
              value={customer.city}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  city: event.target.value,
                }))
              }
              required
            />
          </label>
        </div>
        <div className={styles.sectionTitle}>
          <h2>Kontakt</h2>
        </div>
        <div className={styles.gridTwo}>
          <label>
            Telefonnummer
            <input
              type="tel"
              value={customer.phone}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  phone: event.target.value,
                }))
              }
              required
            />
          </label>
          <label>
            E-Mail-Adresse
            <input
              type="email"
              value={customer.email}
              onChange={(event) =>
                setCustomer((current) => ({
                  ...current,
                  email: event.target.value,
                }))
              }
              required
            />
          </label>
        </div>
        <div className={styles.checkoutFooter}>
          <div className={styles.costBox}>
            <div>
              <span>Zwischensumme</span>
              <strong>
                {new Intl.NumberFormat("de-DE", {
                  style: "currency",
                  currency: "EUR",
                }).format(subtotal / 100)}
              </strong>
            </div>
            <div>
              <span>Versand</span>
              <strong>
                {shipping === 0
                  ? "Kostenlos"
                  : new Intl.NumberFormat("de-DE", {
                      style: "currency",
                      currency: "EUR",
                    }).format(shipping / 100)}
              </strong>
            </div>
            <div className={styles.totalRow}>
              <span>Gesamt</span>
              <strong>
                {new Intl.NumberFormat("de-DE", {
                  style: "currency",
                  currency: "EUR",
                }).format(grandTotal / 100)}
              </strong>
            </div>
          </div>

          {/* 4. Buton tipi "submit" yapıldı. Tıklandığında formu çalıştıracak */}
          <button type="submit" disabled={createSession.isPending}>
            {createSession.isPending
              ? "Bestellung wird vorbereitet..."
              : "Zahlungspflichtig bestellen"}
          </button>
        </div>
        {createSession.error ? (
          <p className={styles.error}>{createSession.error.message}</p>
        ) : null}
      </form>
    </section>
  );
}
