
import { useMemo } from 'react';
import { useDeviceInfo } from './useDeviceInfo';
import { useHeaderHeight } from './useHeaderHeight';

interface ChatHeightConfig {
  chatHeight: number;
  containerHeight: number;
  messagesHeight: number;
  inputAreaHeight: number;
  shouldPreventScroll: boolean;
}

export const useChatHeight = (): ChatHeightConfig => {
  const deviceInfo = useDeviceInfo();
  const headerHeight = useHeaderHeight();

  const config = useMemo(() => {
    const { availableHeight, isMobile, isKeyboardOpen } = deviceInfo;
    
    // גובה קבוע לאזור הקלדה
    const inputAreaHeight = isMobile ? 80 : 88;
    
    // גובה זמין לצ'אט (ללא header ו-padding)
    const totalPadding = isMobile ? 16 : 32; // padding top + bottom
    const availableForChat = availableHeight - headerHeight - totalPadding;
    
    // גובה אזור ההודעות
    const messagesHeight = Math.max(availableForChat - inputAreaHeight, 200);
    
    // גובה כולל של הצ'אט
    const chatHeight = messagesHeight + inputAreaHeight;
    
    return {
      chatHeight,
      containerHeight: availableHeight,
      messagesHeight,
      inputAreaHeight,
      shouldPreventScroll: !isKeyboardOpen
    };
  }, [deviceInfo, headerHeight]);

  return config;
};
