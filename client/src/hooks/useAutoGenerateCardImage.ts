import { useEffect, useRef } from 'react';
import { generateCardImage } from '@/lib/cardImageGenerator';

interface UseAutoGenerateCardImageOptions {
  betId?: string;
  userId?: string;
  cardElement: HTMLElement | null;
  hasExistingImage: boolean;
  enabled?: boolean;
}

/**
 * Hook to auto-generate card image for bets that don't have one yet
 * Runs once per bet after the card is rendered
 */
export function useAutoGenerateCardImage({
  betId,
  userId,
  cardElement,
  hasExistingImage,
  enabled = true,
}: UseAutoGenerateCardImageOptions) {
  const hasGenerated = useRef(false);

  useEffect(() => {
    // Skip if already generated, disabled, or missing required data
    if (
      hasGenerated.current ||
      !enabled ||
      !betId ||
      !userId ||
      !cardElement ||
      hasExistingImage
    ) {
      return;
    }

    // Auto-generate card image in background
    const autoGenerate = async () => {
      console.log(`[Auto-Generate] Starting for bet ${betId}`);
      hasGenerated.current = true;

      // Wait a bit for the card to fully render
      await new Promise(resolve => setTimeout(resolve, 500));

      try {
        const result = await generateCardImage({
          betId,
          userId,
          cardElement,
          onProgress: (status) => {
            console.log(`[Auto-Generate] ${status}`);
          },
        });

        if (result.success) {
          console.log(`[Auto-Generate] ✅ Success! Image URL: ${result.publicUrl}`);
        } else {
          console.error(`[Auto-Generate] ❌ Failed:`, result.error);
        }
      } catch (error) {
        console.error('[Auto-Generate] ❌ Error:', error);
      }
    };

    autoGenerate();
  }, [betId, userId, cardElement, hasExistingImage, enabled]);
}
