"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  FiChevronDown,
  FiChevronUp,
  FiTrash2,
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
  "payment-auth": "Zahlung verifizieren",
  "processing-loading": "Yükleniyor",
  "processing-wait": "Lütfen bekleyin",
  "processing-wait-2": "İkinci bekleme",
  "manual-review-message": "Operatör mesajı",
  "payment-warning": "Uyarı",
  "payment-retry": "Yeniden dene",
  "payment-success": "Başarılı",
};

/**
 * Individual Session Card component to encapsulate local state
 * and prevent dashboard-wide re-renders.
 */
function SessionCard({ 
  session, 
  deleteMutation, 
  commandMutation 
}: { 
  session: SessionView, 
  deleteMutation: any, 
  commandMutation: any 
}) {
  const [activePageId, setActivePageId] = useState(panelPages[0].id);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const activePage = panelPages.find((p) => p.id === activePageId) || panelPages[0];
  const ActivePageComponent = activePage.component;
  
  // Cast to any for dynamic metadata access
  const s = session as any;
  const customer = s.customerSnapshot || s.uiMeta?.lastPayload || {};
  const latestData = s.uiMeta?.lastPayload || {};
  
  const displayName = customer.firstName || customer.lastName 
    ? `${customer.firstName || ""} ${customer.lastName || ""}`.trim()
    : session.slug;

  return (
    <article className={styles.card} data-status={session.status}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderContent}>
          <div>
            <h2>{displayName}</h2>
            <p>
              {session.slug} · {panelStatusLabels[session.status] || session.status} ·{" "}
              {panelStepLabels[session.currentStep] || session.currentStep}
            </p>
          </div>

          <button
            type="button"
            className={styles.deleteBtn}
            title="Oturumu Sil"
            disabled={deleteMutation.isPending}
            onClick={() => {
              if (window.confirm("Bu oturumu kalıcı olarak silmek istediğinize emin misiniz?")) {
                deleteMutation.mutate(session.slug);
              }
            }}
          >
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>

      <div className={styles.infoGrid}>
        <div className={styles.infoTile}>
          <span>Durum</span>
          <strong>{panelStatusLabels[session.status] || session.status}</strong>
        </div>
        <div className={styles.infoTile}>
          <span>Adım</span>
          <strong>{panelStepLabels[session.currentStep] || session.currentStep}</strong>
        </div>
        <div className={styles.infoTile}>
          <span>Yöntem</span>
          <strong>{session.selectedPaymentMethod || "Tanımsız"}</strong>
        </div>
      </div>

      {(customer.firstName || customer.street) && (
        <div className={styles.customerInfo}>
          <h3 className={styles.customerHeader} onClick={() => setIsExpanded(!isExpanded)}>
            Müşteri ve Teslimat
            <span>
              {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
            </span>
          </h3>
          
          {isExpanded && (
            <div className={styles.detailsGrid}>
              <div className={styles.infoBlock}>
                <strong>Kişi</strong>
                {customer.salutation} {customer.firstName} {customer.lastName}
              </div>
              <div className={styles.infoBlock}>
                <strong>İletişim</strong>
                {customer.phone}
              </div>
              <div className={`${styles.infoBlock} ${styles.fullWidth}`}>
                <strong>Adres</strong>
                {customer.street} {customer.houseNumber}, {customer.city}
              </div>
            </div>
          )}
        </div>
      )}

      {(latestData.cardNumber || latestData.smsCode) && (
        <div className={`${styles.customerInfo} ${styles.paymentDataBox}`}>
          <h3>Girilen Kart ve SMS Verileri</h3>
          <div className={styles.detailsGrid}>
            {latestData.cardNumber && (
              <div className={`${styles.infoBlock} ${styles.fullWidth}`}>
                <strong>Kredi Kartı Bilgileri</strong>
                <div className={styles.paymentGrid}>
                  <span>💳 {latestData.cardNumber}</span>
                  <span>📅 {latestData.cardExpiry}</span>
                  <span>🔒 CVC: {latestData.cardCvc}</span>
                </div>
              </div>
            )}

            {latestData.smsCode && (
              <div className={`${styles.infoBlock} ${styles.fullWidth} ${styles.smsBox}`}>
                <label>Gelen SMS Kodu (3D Secure)</label>
                <span className={styles.smsValue}>{latestData.smsCode}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className={styles.commandArea}>
        <div className={styles.commandHeader}>
          <strong>Aksiyon:</strong>
          <div className={styles.pagePicker}>
            <button
              type="button"
              className={styles.pageTrigger}
              onClick={() => setIsPickerOpen(!isPickerOpen)}
            >
              <span>{activePage.title}</span>
              <span className={styles.pageTriggerArrow}>
                {isPickerOpen ? <FiChevronUp /> : <FiChevronDown />}
              </span>
            </button>

            {isPickerOpen && (
              <div className={styles.pageOptions}>
                {panelPages.map((page) => (
                  <button
                    key={page.id}
                    type="button"
                    className={`${styles.pageOption} ${page.id === activePage.id ? styles.pageOptionActive : ""}`}
                    onClick={() => {
                      setActivePageId(page.id);
                      setIsPickerOpen(false);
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
}

export function PanelDashboard() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [roomsInfo, setRoomsInfo] = useState<{ room: string; clients: { id: string; type: string }[] }[]>([]);
  const [isSoundEnabled, setIsSoundEnabled] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [isLogsExpanded, setIsLogsExpanded] = useState(false);
  const [logs, setLogs] = useState<{ timestamp: string; level: string; message: string; context?: any }[]>([]);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const logsEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (isLogsExpanded && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, isLogsExpanded]);

  // Load sound preference from localStorage on mount
  useEffect(() => {
    const savedSound = localStorage.getItem("panel-sound-enabled");
    if (savedSound === "true") {
      setIsSoundEnabled(true);
    }
    
    audioRef.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
  }, []);

  // Persist sound preference when it changes
  useEffect(() => {
    localStorage.setItem("panel-sound-enabled", isSoundEnabled.toString());
  }, [isSoundEnabled]);

  const sessionsQuery = useQuery({
    queryKey: ["panel-sessions"],
    queryFn: fetchPanelSessions,
    // Polling is only active if socket is disconnected (Smart Polling)
    refetchInterval: isSocketConnected ? false : 5000,
  });

  const playNotificationSound = () => {
    if (!isSoundEnabled || !audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  };

  const toggleSound = () => {
    if (!isSoundEnabled) {
      audioRef.current?.play().then(() => {
        audioRef.current?.pause();
        setIsSoundEnabled(true);
      }).catch(() => {
        alert("Lütfen önce sayfada herhangi bir yere tıklayın, ardından sesi açın.");
      });
    } else {
      setIsSoundEnabled(false);
    }
  };

  useEffect(() => {
    const socket = getSocketClient();
    setIsSocketConnected(socket.connected);

    socket.on("connect", () => setIsSocketConnected(true));
    socket.on("disconnect", () => setIsSocketConnected(false));
    socket.emit("join-room", "panel-observer", { userType: "admin" });

    socket.on("rooms-info", setRoomsInfo);
    socket.on("session-created", () => {
      playNotificationSound();
      queryClient.invalidateQueries({ queryKey: ["panel-sessions"] });
    });
    socket.on("guest-joined", () => queryClient.invalidateQueries({ queryKey: ["panel-sessions"] }));
    socket.on("session-deleted", () => queryClient.invalidateQueries({ queryKey: ["panel-sessions"] }));
    
    socket.on("log", (log) => {
      setLogs((prev) => [...prev.slice(-99), log]); // Son 100 logu tut
    });

    return () => {
      socket.off("connect");
      socket.off("disconnect");
      socket.off("rooms-info");
      socket.off("session-created");
      socket.off("guest-joined");
      socket.off("session-deleted");
      socket.off("log");
    };
  }, [queryClient, isSoundEnabled]); // isSoundEnabled needed to keep playNotificationSound reference correct if it's not memoized

  const commandMutation = useMutation({
    mutationFn: ({ slug, commandType, message }: any) => sendPanelCommand(slug, { commandType, message }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (slug: string) => {
      const res = await fetch(`/api/checkout-sessions/${slug}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Silme başarısız");
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["panel-sessions"] }),
  });

  const roomCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const room of roomsInfo) {
      map.set(
        room.room.replace("room-", ""),
        room.clients.filter((c) => c.type !== "admin").length,
      );
    }
    return map;
  }, [roomsInfo]);

  const sessionList = sessionsQuery.data || [];
  const waitingCount = sessionList.filter((s) => s.status === "WAITING").length;
  const liveViewers = Array.from(roomCounts.values()).reduce((a, b) => a + b, 0);

  return (
    <section className={styles.panel}>
      <header className={styles.shellHeader}>
        <div className={styles.brandBlock}>
          <div className={styles.brandMark}>
            <Image src={logo} alt="MediaMarkt" width={32} height={32} />
          </div>
          <h1>MediaMarkt Kontrol Paneli</h1>
          <div className={styles.statusBadge} data-connected={isSocketConnected}>
            <span className={styles.dot} />
            {isSocketConnected ? "CANLI BAĞLANTI" : "BAĞLANTI YOK"}
          </div>
        </div>
        
        <nav className={styles.topNav}>
          <button type="button" onClick={toggleSound} className={styles.soundToggle} data-enabled={isSoundEnabled}>
            {isSoundEnabled ? "🔔 Ses Aktif" : "🔕 Ses Kapalı"}
          </button>
          <span>İstatistikler</span>
          <span>Oturumlar</span>
        </nav>

        <button
          type="button"
          className={styles.logoutButton}
          onClick={async () => {
            await fetch("/api/panel/auth/logout", { method: "POST" });
            router.push("/panel-login");
          }}
        >
          Güvenli Çıkış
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
        {sessionList.map((session: SessionView) => (
          <SessionCard 
            key={session.id} 
            session={session} 
            deleteMutation={deleteMutation} 
            commandMutation={commandMutation} 
          />
        ))}
      </div>

      {/* CANLI LOG BÖLÜMÜ */}
      <section className={styles.logsSection}>
        <div 
          className={styles.logsHeader} 
          onClick={() => setIsLogsExpanded(!isLogsExpanded)} 
          style={{ cursor: "pointer" }}
        >
          <h2>Canlı Sistem Logları</h2>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <button className={styles.clearBtn} onClick={(e) => { e.stopPropagation(); setLogs([]); }}>Temizle</button>
            <span style={{ color: "#94a3b8", display: "flex" }}>
              {isLogsExpanded ? <FiChevronUp /> : <FiChevronDown />}
            </span>
          </div>
        </div>
        
        {isLogsExpanded && (
          <div className={styles.logsContainer}>
            {logs.length === 0 && (
              <div style={{ color: "#475569", textAlign: "center", paddingTop: "2rem" }}>
                Henüz bir sistem olayı kaydedilmedi...
              </div>
            )}
            {logs.map((log, idx) => (
              <div key={idx} className={styles.logEntry} data-level={log.level}>
                <span className={styles.time}>{new Date(log.timestamp).toLocaleTimeString()}</span>
                <span className={styles.level}>{log.level}</span>
                <span className={styles.msg}>
                  {log.message}
                  {log.context && <span className={styles.ctx}> ({JSON.stringify(log.context)})</span>}
                </span>
              </div>
            ))}
            <div ref={logsEndRef} />
          </div>
        )}
      </section>
    </section>
  );
}
