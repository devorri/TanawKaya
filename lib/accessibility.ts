import * as Haptics from 'expo-haptics';
import { AccessibilityInfo, findNodeHandle } from 'react-native';

export const AccessibilityService = {
  // Trigger a "Success" vibration (e.g., QR Scan worked)
  triggerSuccess: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  },

  // Trigger an "Error" vibration (e.g., Scan failed)
  triggerError: () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  },

  // Forces the Screen Reader (TalkBack/VoiceOver) to focus on a specific element
  forceFocus: (elementRef: any) => {
    const reactTag = findNodeHandle(elementRef);
    if (reactTag) {
      AccessibilityInfo.setAccessibilityFocus(reactTag);
    }
  },

  // Announces a message out loud to PWD users
  announce: (message: string) => {
    AccessibilityInfo.announceForAccessibility(message);
  }
};