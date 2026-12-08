/* eslint-env jest */

const path = require('path');

require('dotenv').config({
  path: path.resolve(__dirname, '.env.test'),
  quiet: true,
});

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock('expo-notifications', () => ({
  DEFAULT_ACTION_IDENTIFIER: 'expo.modules.notifications.actions.DEFAULT',
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({
    status: 'granted',
    granted: true,
    canAskAgain: true,
  })),
  requestPermissionsAsync: jest.fn(async () => ({
    status: 'granted',
    granted: true,
    canAskAgain: true,
  })),
  getExpoPushTokenAsync: jest.fn(async () => ({
    data: 'ExponentPushToken[ecomida-test]',
  })),
  getDevicePushTokenAsync: jest.fn(async () => ({ data: 'ecomida-test' })),
  getPresentedNotificationsAsync: jest.fn(async () => []),
  getAllScheduledNotificationsAsync: jest.fn(async () => []),
  scheduleNotificationAsync: jest.fn(async () => 'ecomida-test-notification-id'),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  dismissNotificationAsync: jest.fn(async () => undefined),
  dismissAllNotificationsAsync: jest.fn(async () => undefined),
  setBadgeCountAsync: jest.fn(async () => true),
  getBadgeCountAsync: jest.fn(async () => 0),
  addNotificationReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
  addPushTokenListener: jest.fn(() => ({ remove: jest.fn() })),
  removeNotificationSubscription: jest.fn(),
  getLastNotificationResponseAsync: jest.fn(async () => null),
  useLastNotificationResponse: jest.fn(() => null),
  getNotificationChannelAsync: jest.fn(async () => null),
  setNotificationChannelAsync: jest.fn(async () => null),
  getNotificationChannelsAsync: jest.fn(async () => []),
  deleteNotificationChannelAsync: jest.fn(async () => undefined),
  getNotificationChannelGroupAsync: jest.fn(async () => null),
  setNotificationChannelGroupAsync: jest.fn(async () => null),
  getNotificationChannelGroupsAsync: jest.fn(async () => []),
  deleteNotificationChannelGroupAsync: jest.fn(async () => undefined),
  getNotificationCategoriesAsync: jest.fn(async () => []),
  setNotificationCategoryAsync: jest.fn(async () => []),
  deleteNotificationCategoryAsync: jest.fn(async () => undefined),
  getNextTriggerDateAsync: jest.fn(async () => null),
  getLastNotificationResponse: jest.fn(() => null),
  unregisterForNotificationsAsync: jest.fn(async () => undefined),
  subscribeToTopicAsync: jest.fn(async () => undefined),
  unsubscribeFromTopicAsync: jest.fn(async () => undefined),
  registerTaskAsync: jest.fn(async () => undefined),
  unregisterTaskAsync: jest.fn(async () => undefined),
  setAutoServerRegistrationEnabledAsync: jest.fn(async () => undefined),
  AndroidImportance: {
    UNKNOWN: 0,
    UNSPECIFIED: 1,
    NONE: 2,
    MIN: 3,
    LOW: 4,
    DEFAULT: 5,
    HIGH: 6,
    MAX: 7,
  },
  SchedulableTriggerInputTypes: {
    DATE: 'date',
    TIME_INTERVAL: 'timeInterval',
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
    YEARLY: 'yearly',
    CALENDAR: 'calendar',
  },
}));

jest.mock('@/services/uploadService', () => ({
  uploadImageToCloudinary: jest.fn(
    async () =>
      'https://res.cloudinary.com/ecomida-test/image/upload/mock-image.jpg',
  ),
}));
