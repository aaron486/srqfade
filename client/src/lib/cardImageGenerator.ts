import html2canvas from 'html2canvas';
import { supabase } from '@/integrations/supabase/client';

export interface GenerateCardImageOptions {
  betId: string;
  userId: string;
  cardElement: HTMLElement;
  onProgress?: (status: string) => void;
}

export interface GenerateCardImageResult {
  success: boolean;
  publicUrl?: string;
  error?: string;
}

/**
 * Generates a PNG image from a bet card element and uploads it to Supabase Storage
 * @param options - Configuration for image generation
 * @returns Result object with success status and public URL or error
 */
export async function generateCardImage({
  betId,
  userId,
  cardElement,
  onProgress,
}: GenerateCardImageOptions): Promise<GenerateCardImageResult> {
  try {
    onProgress?.('Capturing bet card...');

    // Generate PNG from the card element
    const canvas = await html2canvas(cardElement, {
      backgroundColor: '#000000', // Dark background matching FADE theme
      scale: 2, // High quality for social media previews (1200x630 recommended)
      logging: false,
      useCORS: true, // Allow cross-origin images (avatars, logos)
      allowTaint: false,
      imageTimeout: 0,
      removeContainer: true,
    });

    onProgress?.('Converting to image...');

    // Convert canvas to blob
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to convert canvas to blob'));
          }
        },
        'image/png',
        1.0 // Maximum quality
      );
    });

    onProgress?.('Uploading to storage...');

    // Upload to Supabase Storage in the 'cards' bucket
    // Use simple naming scheme that works with public bucket: <betId>.png
    // No folder structure needed since bucket is public and RLS allows all reads
    const fileName = `${betId}.png`;
    const { error: uploadError } = await supabase.storage
      .from('cards')
      .upload(fileName, blob, {
        contentType: 'image/png',
        upsert: true, // Replace if already exists
        cacheControl: '3600', // Cache for 1 hour
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return {
        success: false,
        error: `Failed to upload image: ${uploadError.message}`,
      };
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('cards')
      .getPublicUrl(fileName);

    onProgress?.('Updating bet record...');

    // Update bet record with card image URL
    const { error: updateError } = await supabase
      .from('bets')
      .update({ card_image_url: publicUrl })
      .eq('id', betId);

    if (updateError) {
      console.error('Update error:', updateError);
      return {
        success: false,
        error: `Failed to update bet: ${updateError.message}`,
      };
    }

    return {
      success: true,
      publicUrl,
    };
  } catch (error) {
    console.error('Card image generation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

