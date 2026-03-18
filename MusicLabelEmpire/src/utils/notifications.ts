import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Artist } from '../types/game';

// Configure notification handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const OFFLINE_CAP_ID = 'offline-cap-notification';
const DAILY_MISSION_ID = 'daily-mission-notification';

export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function scheduleOfflineCapNotification(capHours: number): Promise<void> {
  try {
    await cancelOfflineCapNotification();

    await Notifications.scheduleNotificationAsync({
      identifier: OFFLINE_CAP_ID,
      content: {
        title: 'Your label is full!',
        body: 'Come collect before you miss out.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: capHours * 3600,
      },
    });
  } catch (e) {
    console.warn('[Notifications] Failed to schedule offline cap:', e);
  }
}

export async function cancelOfflineCapNotification(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(OFFLINE_CAP_ID);
  } catch (e) {
    // Notification may not exist
  }
}

export async function scheduleTourReturnNotification(artist: Artist): Promise<void> {
  if (!artist.tourEndTime) return;

  const secondsUntilReturn = Math.max(1, Math.floor((artist.tourEndTime - Date.now()) / 1000));

  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `tour-${artist.id}`,
      content: {
        title: `${artist.name} is back from tour!`,
        body: 'Tap to collect their earnings.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntilReturn,
      },
    });
  } catch (e) {
    console.warn('[Notifications] Failed to schedule tour return:', e);
  }
}

export async function cancelTourNotification(artistId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(`tour-${artistId}`);
  } catch (e) {
    // Notification may not exist
  }
}

export async function scheduleDailyMissionNotification(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_MISSION_ID);

    // Schedule for 9 AM daily
    await Notifications.scheduleNotificationAsync({
      identifier: DAILY_MISSION_ID,
      content: {
        title: 'New missions are live',
        body: 'Complete all 3 for bonus Hype.',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 9,
        minute: 0,
      },
    });
  } catch (e) {
    console.warn('[Notifications] Failed to schedule daily mission:', e);
  }
}

export async function scheduleEventWarning(eventName: string, endsAt: number): Promise<void> {
  const twoHoursBefore = endsAt - 2 * 60 * 60 * 1000;
  const secondsUntil = Math.max(1, Math.floor((twoHoursBefore - Date.now()) / 1000));

  if (secondsUntil <= 0) return;

  try {
    await Notifications.scheduleNotificationAsync({
      identifier: `event-warning-${eventName}`,
      content: {
        title: `${eventName} ends in 2 hours`,
        body: 'Push now to improve your rank!',
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: secondsUntil,
      },
    });
  } catch (e) {
    console.warn('[Notifications] Failed to schedule event warning:', e);
  }
}

export async function cancelAllNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (e) {
    console.warn('[Notifications] Failed to cancel all:', e);
  }
}
