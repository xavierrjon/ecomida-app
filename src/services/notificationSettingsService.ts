import { auth, db } from "@/firebase/config";
import {
  DEFAULT_NOTIFICATION_SETTINGS,
  NotificationSettings,
} from "@/types/notification";
import { doc, getDoc, setDoc } from "firebase/firestore";

interface StoredNotificationSettings {
  userId?: string;
  notificationEnabled?: boolean;
  daysBeforeExpiration?: number;
  daysBefore?: number;
  silentMode?: boolean;
}

class NotificationSettingsService {
  private getUserId(): string {
    const user = auth.currentUser;
    if (!user) throw new Error("Usuário não autenticado");
    return user.uid;
  }

  private normalizeDaysBefore(value: unknown): number {
    if (
      typeof value === "number" &&
      Number.isFinite(value) &&
      value > 0
    ) {
      return value;
    }
    return DEFAULT_NOTIFICATION_SETTINGS.daysBefore;
  }

  private mapSettings(data: StoredNotificationSettings): NotificationSettings {
    const storedDays = data.daysBeforeExpiration ?? data.daysBefore;

    return {
      alertsEnabled:
        typeof data.notificationEnabled === "boolean"
          ? data.notificationEnabled
          : DEFAULT_NOTIFICATION_SETTINGS.alertsEnabled,
      daysBefore: this.normalizeDaysBefore(storedDays),
      silentMode:
        typeof data.silentMode === "boolean"
          ? data.silentMode
          : DEFAULT_NOTIFICATION_SETTINGS.silentMode,
    };
  }

  async getSettings(): Promise<NotificationSettings> {
    const userId = this.getUserId();
    const snapshot = await getDoc(doc(db, "userSettings", userId));

    if (!snapshot.exists()) {
      return { ...DEFAULT_NOTIFICATION_SETTINGS };
    }

    return this.mapSettings(snapshot.data() as StoredNotificationSettings);
  }

  async getSettingsOrDefault(): Promise<NotificationSettings> {
    try {
      return await this.getSettings();
    } catch (error) {
      if (
        !(error instanceof Error) ||
        error.message !== "Usuário não autenticado"
      ) {
        console.error("Erro ao carregar preferências de alertas:", error);
      }
      return { ...DEFAULT_NOTIFICATION_SETTINGS };
    }
  }

  async saveSettings(
    settings: NotificationSettings,
  ): Promise<NotificationSettings> {
    const userId = this.getUserId();
    const normalized: NotificationSettings = {
      alertsEnabled: Boolean(settings.alertsEnabled),
      daysBefore: this.normalizeDaysBefore(settings.daysBefore),
      silentMode: Boolean(settings.silentMode),
    };

    await setDoc(
      doc(db, "userSettings", userId),
      {
        userId,
        notificationEnabled: normalized.alertsEnabled,
        daysBeforeExpiration: normalized.daysBefore,
        silentMode: normalized.silentMode,
      },
      { merge: true },
    );

    return normalized;
  }
}

export const notificationSettingsService = new NotificationSettingsService();
