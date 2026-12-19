import {
  DEFAULT_NOTIFICATION_SETTINGS,
  Notification,
  NotificationSettings,
} from "@/types/notification";
import { Product } from "@/types/product";
import { notificationSettingsService } from "@/services/notificationSettingsService";

const DAY_IN_MILLISECONDS = 1000 * 60 * 60 * 24;

const resolveDaysBefore = (daysBefore?: number): number => {
  if (
    typeof daysBefore === "number" &&
    Number.isFinite(daysBefore) &&
    daysBefore > 0
  ) {
    return daysBefore;
  }
  return DEFAULT_NOTIFICATION_SETTINGS.daysBefore;
};

export const notificationsService = {
  generate(
    products: Product[],
    settings?: Partial<NotificationSettings>,
  ): Notification[] {
    const notifications: Notification[] = [];

    const cachedSettings =
      typeof notificationSettingsService.getCachedSettings === "function"
        ? notificationSettingsService.getCachedSettings()
        : null;
    const effectiveSettings = settings ?? cachedSettings ?? undefined;

    const alertsEnabled =
      effectiveSettings?.alertsEnabled ??
      DEFAULT_NOTIFICATION_SETTINGS.alertsEnabled;
    if (!alertsEnabled) {
      return notifications;
    }

    const daysBefore = resolveDaysBefore(
      effectiveSettings?.daysBefore ?? DEFAULT_NOTIFICATION_SETTINGS.daysBefore,
    );

    const today = new Date();

    products.forEach((product) => {
      if (product.status !== "ativo") {
        return;
      }

      const [day, month, year] = product.expirationDate.split("/");

      const expirationDate = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
      );

      const diffTime = expirationDate.getTime() - today.getTime();

      const diffDays = Math.ceil(diffTime / DAY_IN_MILLISECONDS);

      if (diffDays < 0) {
        notifications.push({
          id: product.id,
          productName: product.name,
          message: `Vencido há ${Math.abs(diffDays)} dia(s)`,
          type: "expired",
        });
      } else if (diffDays === 0) {
        notifications.push({
          id: product.id,
          productName: product.name,
          message: "Vence hoje",
          type: "today",
        });
      } else if (diffDays <= daysBefore) {
        notifications.push({
          id: product.id,
          productName: product.name,
          message: `Vence em ${diffDays} dia(s)`,
          type: "warning",
        });
      }
    });

    return notifications;
  },
};
