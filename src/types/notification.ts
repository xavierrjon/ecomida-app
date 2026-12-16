export interface Notification {
  id: string;
  productName: string;
  message: string;
  type: "expired" | "today" | "warning";
}

export interface NotificationSettings {
  alertsEnabled: boolean;
  daysBefore: number;
  silentMode: boolean;
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  alertsEnabled: true,
  daysBefore: 3,
  silentMode: false,
};

export const ALERT_DAYS_BEFORE_OPTIONS = [1, 3, 5, 7, 10, 15];
