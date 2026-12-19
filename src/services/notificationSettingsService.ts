import AsyncStorage from "@react-native-async-storage/async-storage";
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

const STORAGE_KEY_PREFIX = "@ecomida:notification-settings:";
const LAST_USER_KEY = "@ecomida:notification-settings:last-user";

const withTimeout = async <T>(promise: Promise<T>, ms: number): Promise<T> => {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("timeout")), ms);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
};

class NotificationSettingsService {
  private memoryCache = new Map<string, NotificationSettings>();

  private getStorageKey(userId: string): string {
    return `${STORAGE_KEY_PREFIX}${userId}`;
  }

  private resolveUserId(userId?: string): string {
    if (userId) return userId;
    const user = auth.currentUser;
    if (!user) throw new Error("Usuário não autenticado");
    return user.uid;
  }

  private tryGetUserId(userId?: string): string | null {
    if (userId) return userId;
    const user = auth.currentUser;
    return user?.uid ?? null;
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

  private normalizeSettings(
    settings: Partial<NotificationSettings>,
  ): NotificationSettings {
    return {
      alertsEnabled:
        typeof settings.alertsEnabled === "boolean"
          ? settings.alertsEnabled
          : DEFAULT_NOTIFICATION_SETTINGS.alertsEnabled,
      daysBefore: this.normalizeDaysBefore(settings.daysBefore),
      silentMode:
        typeof settings.silentMode === "boolean"
          ? settings.silentMode
          : DEFAULT_NOTIFICATION_SETTINGS.silentMode,
    };
  }

  private mapSettings(data: StoredNotificationSettings): NotificationSettings {
    const storedDays = data.daysBeforeExpiration ?? data.daysBefore;

    return this.normalizeSettings({
      alertsEnabled:
        typeof data.notificationEnabled === "boolean"
          ? data.notificationEnabled
          : DEFAULT_NOTIFICATION_SETTINGS.alertsEnabled,
      daysBefore: this.normalizeDaysBefore(storedDays),
      silentMode:
        typeof data.silentMode === "boolean"
          ? data.silentMode
          : DEFAULT_NOTIFICATION_SETTINGS.silentMode,
    });
  }

  private async readLocalSettings(
    userId: string,
  ): Promise<(NotificationSettings & { pendingSync?: boolean }) | null> {
    try {
      const raw = await AsyncStorage.getItem(this.getStorageKey(userId));
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<NotificationSettings> & {
        pendingSync?: boolean;
      };
      return {
        ...this.normalizeSettings(parsed),
        pendingSync: parsed.pendingSync === true,
      };
    } catch {
      return null;
    }
  }

  private async writeLocalSettings(
    userId: string,
    settings: NotificationSettings,
    pendingSync = false,
  ): Promise<void> {
    this.memoryCache.set(userId, settings);
    await AsyncStorage.setItem(
      this.getStorageKey(userId),
      JSON.stringify({ ...settings, pendingSync }),
    );
    await AsyncStorage.setItem(LAST_USER_KEY, userId);
  }

  async hydrateSettings(userId?: string): Promise<NotificationSettings | null> {
    const resolvedUserId = this.tryGetUserId(userId);
    const targetUserId =
      resolvedUserId ?? (await AsyncStorage.getItem(LAST_USER_KEY));
    if (!targetUserId) return null;

    const local = await this.readLocalSettings(targetUserId);
    if (local) {
      this.memoryCache.set(targetUserId, local);
      return local;
    }
    return null;
  }

  getCachedSettings(userId?: string): NotificationSettings | null {
    const resolvedUserId = this.tryGetUserId(userId);
    if (resolvedUserId && this.memoryCache.has(resolvedUserId)) {
      return this.memoryCache.get(resolvedUserId) ?? null;
    }

    if (!resolvedUserId && this.memoryCache.size === 1) {
      const only = Array.from(this.memoryCache.values())[0];
      return only ?? null;
    }

    return null;
  }

  async getSettings(userId?: string): Promise<NotificationSettings> {
    const resolvedUserId = this.resolveUserId(userId);
    const localSettings = await this.readLocalSettings(resolvedUserId);

    try {
      const snapshot = await withTimeout(
        getDoc(doc(db, "userSettings", resolvedUserId)),
        400,
      );

      if (!snapshot.exists()) {
        const fallback = localSettings ?? { ...DEFAULT_NOTIFICATION_SETTINGS };
        await this.writeLocalSettings(resolvedUserId, fallback, false);
        return fallback;
      }

      if (localSettings?.pendingSync) {
        // Mantém a escolha local mais recente quando a sincronização anterior falhou.
        this.memoryCache.set(resolvedUserId, localSettings);
        void setDoc(
          doc(db, "userSettings", resolvedUserId),
          {
            userId: resolvedUserId,
            notificationEnabled: localSettings.alertsEnabled,
            daysBeforeExpiration: localSettings.daysBefore,
            silentMode: localSettings.silentMode,
          },
          { merge: true },
        )
          .then(() => this.writeLocalSettings(resolvedUserId, localSettings, false))
          .catch(() => undefined);
        return this.normalizeSettings(localSettings);
      }

      const remoteSettings = this.mapSettings(
        snapshot.data() as StoredNotificationSettings,
      );
      await this.writeLocalSettings(resolvedUserId, remoteSettings, false);
      return remoteSettings;
    } catch (error) {
      if (localSettings) {
        this.memoryCache.set(resolvedUserId, localSettings);
        return this.normalizeSettings(localSettings);
      }
      throw error;
    }
  }

  async getSettingsOrDefault(userId?: string): Promise<NotificationSettings> {
    try {
      return await this.getSettings(userId);
    } catch (error) {
      if (
        !(error instanceof Error) ||
        error.message !== "Usuário não autenticado"
      ) {
        console.error("Erro ao carregar preferências de alertas:", error);
      }

      const resolvedUserId = this.tryGetUserId(userId);
      if (resolvedUserId) {
        const local = await this.readLocalSettings(resolvedUserId);
        if (local) {
          this.memoryCache.set(resolvedUserId, local);
          return local;
        }
      }

      const cached = this.getCachedSettings(userId);
      if (cached) return cached;

      const hydrated = await this.hydrateSettings(userId);
      if (hydrated) return hydrated;

      return { ...DEFAULT_NOTIFICATION_SETTINGS };
    }
  }

  private async cancelScheduledNotificationsIfNeeded(
    alertsEnabled: boolean,
  ): Promise<void> {
    if (alertsEnabled) return;

    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Notifications = require("expo-notifications");
      if (
        Notifications &&
        typeof Notifications.cancelAllScheduledNotificationsAsync === "function"
      ) {
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
      if (
        Notifications &&
        typeof Notifications.dismissAllNotificationsAsync === "function"
      ) {
        await Notifications.dismissAllNotificationsAsync();
      }
    } catch (error) {
      console.warn(
        "Não foi possível cancelar notificações agendadas localmente:",
        error,
      );
    }
  }

  async saveSettings(
    settings: NotificationSettings,
    userId?: string,
  ): Promise<NotificationSettings> {
    const resolvedUserId = this.resolveUserId(userId);
    const normalized = this.normalizeSettings(settings);

    // Persistência local primeiro: garante que a preferência do usuário
    // permaneça aplicada mesmo em falha de rede/reabertura do app.
    await this.writeLocalSettings(resolvedUserId, normalized, true);

    // Tratamento defensivo: caso existam notificações locais agendadas pelo SO,
    // remove/dispersa ao desativar os alertas.
    await this.cancelScheduledNotificationsIfNeeded(normalized.alertsEnabled);

    try {
      await withTimeout(
        setDoc(
          doc(db, "userSettings", resolvedUserId),
          {
            userId: resolvedUserId,
            notificationEnabled: normalized.alertsEnabled,
            daysBeforeExpiration: normalized.daysBefore,
            silentMode: normalized.silentMode,
          },
          { merge: true },
        ),
        400,
      );
      await this.writeLocalSettings(resolvedUserId, normalized, false);
    } catch (error) {
      console.error("Erro ao sincronizar preferências de alertas:", error);
      // A preferência já foi persistida localmente; não desfaz a escolha do usuário.
    }

    return normalized;
  }
}

export const notificationSettingsService = new NotificationSettingsService();
