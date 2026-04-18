import { MessagePage } from "./message-page";
import { ResetPage } from "./reset-page";
import { RetryPage } from "./retry-page";
import { SuccessPage } from "./success-page";
import type { PanelPageDefinition } from "./types";
import { WaitPage } from "./wait-page";
import { WarningPage } from "./warning-page";

export const panelPages: PanelPageDefinition[] = [
  {
    id: "wait",
    title: "Bekleme",
    description: "Bekleme ve ikinci bekleme ekranları",
    component: WaitPage,
  },
  {
    id: "warning",
    title: "Uyarı",
    description: "İnceleme ve risk uyarısı",
    component: WarningPage,
  },
  {
    id: "retry",
    title: "Tekrar",
    description: "Yeni deneme sayfası",
    component: RetryPage,
  },
  {
    id: "success",
    title: "Başarı",
    description: "Başarıyla bitirme yüzeyi",
    component: SuccessPage,
  },
  {
    id: "message",
    title: "Mesaj",
    description: "Operatör mesaj ekranı",
    component: MessagePage,
  },
  {
    id: "reset",
    title: "Sıfırla",
    description: "Akışı başa al",
    component: ResetPage,
  },
];
