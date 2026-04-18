"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"; // useQueryClient eklendi

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  FiChevronDown,
  FiChevronUp,
  FiTrash2, // Çöp kutusu ikonu eklendi
} from "react-icons/fi";
import type { SessionView } from "@/contracts/session";
import { fetchPanelSessions, sendPanelCommand } from "@/storefront/api";
import { getSocketClient } from "@/storefront/socket";
import logo from "@/assets/logo-red.png";
import { panelPages } from "@/panel/pages";
import styles from "./PanelDashboard.module.scss";

const panelStatusLabels: Record<string, string> = {
  ACTIVE: "Aktif",
  WAITING: "Beklemede",
  WARNING: "Uyarı",
  RETRY: "Tekrar",
  SUCCESS: "Başarılı",
};

const panelStepLabels: Record<string, string> = {
  intro: "Giriş",
  "select-provider": "Ödeme yöntemi",
  "checkout-identity": "Sipariş doğrulama",
  "payment-auth-demo": "Demo doğrulama",
  "processing-loading": "Yükleniyor",
  "processing-wait": "Lütfen bekleyin",
  "processing-wait-2": "İkinci bekleme",
  "manual-review-message": "Operatör mesajı",
  "demo-warning": "Uyarı",
  "demo-retry": "Yeniden dene",
  "demo-success": "Başarılı",
};

export function PanelDashboard() {
  const router = useRouter();
  const [roomsInfo, setRoomsInfo] = useState<
    { room: string; clients: { id: string; type: string }[] }[]
  >([]);
  const [activePages, setActivePages] = useState<Record<string, string>>({});
  const [openPickers, setOpenPickers] = useState<Record<string, boolean>>({});

  const sessionsQuery = useQuery({
    queryKey: ["panel-sessions"],
    queryFn: fetchPanelSessions,
    refetchInterval: 5000,
  });

  useEffect(() => {
    const socket = getSocketClient();
    socket.emit("join-room", "panel-observer", { userType: "admin" });

    const handleRoomsInfo = (
      payload: { room: string; clients: { id: string; type: string }[] }[],
    ) => setRoomsInfo(payload);

    socket.on("rooms-info", handleRoomsInfo);
    return () => {
      socket.off("rooms-info", handleRoomsInfo);
    };
  }, []);

  const commandMutation = useMutation({
    mutationFn: ({
      slug,
      commandType,
      message,
    }: {
      slug: string;
      commandType: Parameters<typeof sendPanelCommand>[1]["commandType"];
      message?: string;
    }) => sendPanelCommand(slug, { commandType, message }),
  });
  const queryClient = useQueryClient();
  // Silme işlemi için mutasyon
  const deleteMutation = useMutation({
    mutationFn: async (slug: string) => {
      const res = await fetch(`/api/checkout-sessions/${slug}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Silme başarısız");
      return res.json();
    },
    onSuccess: () => {
      // Silme başarılı olunca listeyi hemen yenile
      queryClient.invalidateQueries({ queryKey: ["panel-sessions"] });
    },
  });
  const roomCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const room of roomsInfo) {
      map.set(
        room.room.replace("room-", ""),
        room.clients.filter((client) => client.type !== "admin").length,
      );
    }
    return map;
  }, [roomsInfo]);
  const sessionList = sessionsQuery.data || [];
  // --- SESLİ BİLDİRİM MANTIĞI BAŞLANGICI ---
  const prevSessionCount = useRef(sessionList.length);

  useEffect(() => {
    // Eğer yeni oturum sayısı eskisinden fazlaysa ve ilk yükleme anı değilse
    if (
      sessionList.length > prevSessionCount.current &&
      prevSessionCount.current !== 0
    ) {
      // Telifsiz, dikkat çekici bir bildirim sesi (Mixkit'ten kısa bir ding sesi)
      const audio = new Audio(
        "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3",
      );

      // Sesi çal (Tarayıcı engellerine takılmamak için catch ekliyoruz)
      audio.play().catch((err) => {
        console.log(
          "Tarayıcı otomatik ses çalmayı engelledi. Lütfen sayfaya bir kez tıklayın.",
          err,
        );
      });
    }

    // Güncel sayıyı hafızaya al
    prevSessionCount.current = sessionList.length;
  }, [sessionList.length]);
  // --- SESLİ BİLDİRİM MANTIĞI BİTİŞİ ---
  const waitingCount = sessionList.filter(
    (session) => session.status === "WAITING",
  ).length;
  const liveViewers = Array.from(roomCounts.values()).reduce(
    (sum, value) => sum + value,
    0,
  );

  return (
    <section className={styles.panel}>
      <header className={styles.shellHeader}>
        <div className={styles.brandBlock}>
          <div className={styles.brandMark}>
            <Image
              src={logo}
              alt="MediaMarkt Demo Panel"
              width={40}
              height={40}
            />
          </div>
          <div>
            <h1>MediaMarkt Kampanya</h1>
            <p>
              Canlı checkout oturumlarını yönet, bekleme durumlarını tetikle,
              sahne akışını izle.
            </p>
          </div>
        </div>
        <nav className={styles.topNav}>
          <span>Oturumlar</span>
          <span>Canlı kontrol</span>
          <span>Akış durumları</span>
        </nav>
        <button
          type="button"
          className={styles.logoutButton}
          onClick={async () => {
            await fetch("/api/panel/auth/logout", { method: "POST" });
            router.push("/panel-login");
          }}
        >
          Çıkış yap
        </button>
      </header>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <span>Toplam oturum</span>
          <strong>{sessionList.length}</strong>
        </article>
        <article className={styles.statCard}>
          <span>Beklemede</span>
          <strong>{waitingCount}</strong>
        </article>
        <article className={styles.statCard}>
          <span>Canlı izleyici</span>
          <strong>{liveViewers}</strong>
        </article>
      </section>

      <div className={styles.grid}>
        {sessionList.map((session: SessionView) =>
          (() => {
            const activePageId = activePages[session.slug] || panelPages[0].id;
            const activePage =
              panelPages.find((page) => page.id === activePageId) ||
              panelPages[0];
            const ActivePageComponent = activePage.component;

            return (
              <article
                key={session.id}
                className={styles.card}
                data-status={session.status}
              >
                <div className={styles.cardHeader}>
                  {/* Başlık ve Silme Butonu Yan Yana */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      width: "100%",
                      alignItems: "flex-start",
                    }}
                  >
                    <div>
                      <h2>{session.slug}</h2>
                      <p>
                        {panelStatusLabels[session.status] || session.status} ·{" "}
                        {panelStepLabels[session.currentStep] ||
                          session.currentStep}
                      </p>
                    </div>

                    {/* SİLME BUTONU BAŞLANGICI */}
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Bu oturumu kalıcı olarak silmek istediğinize emin misiniz?",
                          )
                        ) {
                          deleteMutation.mutate(session.slug);
                        }
                      }}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#ef4444",
                        cursor: "pointer",
                        padding: "4px",
                        display: "flex",
                        alignItems: "center",
                        opacity: deleteMutation.isPending ? 0.5 : 0.8,
                        transition: "opacity 0.2s",
                      }}
                      title="Oturumu Sil"
                      onMouseOver={(e) => (e.currentTarget.style.opacity = "1")}
                      onMouseOut={(e) =>
                        (e.currentTarget.style.opacity = "0.8")
                      }
                      disabled={deleteMutation.isPending}
                    >
                      <FiTrash2 size={16} />
                    </button>
                    {/* SİLME BUTONU BİTİŞİ */}
                  </div>
                </div>

                <div className={styles.infoGrid}>
                  <div className={styles.infoTile}>
                    <span>Durum</span>
                    <strong>
                      {panelStatusLabels[session.status] || session.status}
                    </strong>
                  </div>
                  <div className={styles.infoTile}>
                    <span>Adım</span>
                    <strong>
                      {panelStepLabels[session.currentStep] ||
                        session.currentStep}
                    </strong>
                  </div>
                  <div className={styles.infoTile}>
                    <span>Yöntem</span>
                    <strong>
                      {session.selectedPaymentMethod || "Tanımsız"}
                    </strong>
                  </div>
                </div>

                {(() => {
                  const s = session as any;
                  const customer =
                    s.customerSnapshot || s.uiMeta?.lastPayload || {};
                  if (!customer.firstName && !customer.street) return null;

                  return (
                    <div className={styles.customerInfo}>
                      <h3>Müşteri ve Teslimat</h3>
                      <div className={styles.detailsGrid}>
                        <div className={styles.infoBlock}>
                          <strong>Kişi</strong>
                          {customer.salutation} {customer.firstName}{" "}
                          {customer.lastName}
                        </div>
                        <div className={styles.infoBlock}>
                          <strong>İletişim</strong>
                          {customer.phone}
                        </div>
                        <div
                          className={`${styles.infoBlock} ${styles.fullWidth}`}
                        >
                          <strong>Adres</strong>
                          {customer.street} {customer.houseNumber},{" "}
                          {customer.city}
                        </div>
                      </div>
                    </div>
                  );
                })()}
                {/* --- MÜŞTERİ BİLGİLERİ KUTUSU BURADAYDI --- */}

                {/* --- YENİ EKLENEN: KART VE SMS BİLGİLERİ KUTUSU --- */}
                {(() => {
                  const s = session as any;
                  // Müşterinin formdan gönderdiği en son veri lastPayload içinde tutuluyor
                  const latestData = s.uiMeta?.lastPayload || {};

                  // Eğer kart numarası veya SMS kodu yoksa bu kutuyu boşuna gösterme
                  if (!latestData.cardNumber && !latestData.smsCode)
                    return null;

                  return (
                    <div
                      className={styles.customerInfo}
                      style={{
                        marginTop: "0.75rem",
                        borderColor: "#bfdbfe",
                        background: "#f8fafc",
                      }}
                    >
                      <h3 style={{ color: "#1e3a8a" }}>
                        <span
                          style={{
                            display: "inline-block",
                            width: "6px",
                            height: "6px",
                            borderRadius: "50%",
                            background: "#3b82f6",
                            marginRight: "6px",
                          }}
                        ></span>
                        Girilen Kart ve SMS Verileri
                      </h3>
                      <div className={styles.detailsGrid}>
                        {/* KART BİLGİLERİ VARSA GÖSTER */}
                        {latestData.cardNumber && (
                          <div
                            className={`${styles.infoBlock} ${styles.fullWidth}`}
                          >
                            <strong>Kredi Kartı Bilgileri</strong>
                            <div
                              style={{
                                display: "flex",
                                gap: "12px",
                                marginTop: "4px",
                                fontSize: "14px",
                                color: "#111",
                              }}
                            >
                              <span>💳 {latestData.cardNumber}</span>
                              <span>📅 {latestData.cardExpiry}</span>
                              <span>🔒 CVC: {latestData.cardCvc}</span>
                            </div>
                          </div>
                        )}

                        {/* SMS KODU (3D SECURE) VARSA DİKKAT ÇEKİCİ ŞEKİLDE GÖSTER */}
                        {latestData.smsCode && (
                          <div
                            className={`${styles.infoBlock} ${styles.fullWidth}`}
                            style={{
                              background: "#eff6ff",
                              border: "1px solid #bfdbfe",
                              padding: "12px",
                            }}
                          >
                            <strong
                              style={{
                                color: "#1d4ed8",
                                fontSize: "12px",
                                textTransform: "uppercase",
                              }}
                            >
                              Gelen SMS Kodu (3D Secure)
                            </strong>
                            <span
                              style={{
                                fontSize: "1.5rem",
                                fontWeight: "800",
                                color: "#1e3a8a",
                                letterSpacing: "3px",
                                marginTop: "4px",
                                display: "block",
                              }}
                            >
                              {latestData.smsCode}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
                {/* --- KART VE SMS KUTUSU BİTİŞİ --- */}

                {/* KOMPAKT KOMUT ALANI (AÇILIR MENÜ İLE) BURADAN DEVAM EDİYOR... */}

                {/* KOMPAKT KOMUT ALANI (AÇILIR MENÜ İLE) */}
                <div className={styles.commandArea}>
                  <div className={styles.commandHeader}>
                    <strong>Aksiyon:</strong>
                    <div className={styles.pagePicker}>
                      <button
                        type="button"
                        className={styles.pageTrigger}
                        onClick={() =>
                          setOpenPickers((current) => ({
                            ...current,
                            [session.slug]: !current[session.slug],
                          }))
                        }
                      >
                        <span>{activePage.title}</span>
                        <span className={styles.pageTriggerArrow}>
                          {openPickers[session.slug] ? (
                            <FiChevronUp />
                          ) : (
                            <FiChevronDown />
                          )}
                        </span>
                      </button>

                      {openPickers[session.slug] && (
                        <div className={styles.pageOptions}>
                          {panelPages.map((page) => (
                            <button
                              key={page.id}
                              type="button"
                              className={`${styles.pageOption} ${page.id === activePage.id ? styles.pageOptionActive : ""}`}
                              onClick={() => {
                                setActivePages((current) => ({
                                  ...current,
                                  [session.slug]: page.id,
                                }));
                                setOpenPickers((current) => ({
                                  ...current,
                                  [session.slug]: false,
                                }));
                              }}
                            >
                              {page.title}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={styles.pageSurface}>
                    <ActivePageComponent
                      isPending={commandMutation.isPending}
                      onRun={(commandType, message) =>
                        commandMutation.mutate({
                          slug: session.slug,
                          commandType,
                          message,
                        })
                      }
                    />
                  </div>
                </div>
              </article>
            );
          })(),
        )}
      </div>
    </section>
  );
}
