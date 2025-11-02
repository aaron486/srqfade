import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Camera, Loader2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface BetDetails {
  sport: string;
  event_name: string;
  market: string;
  selection: string;
  line?: string;
  odds: string;
  stake_units: string;
  potential_payout?: string;
  notes?: string;
  image_url?: string;
  sportsbook?: string;
  confidence?: number;
  raw_text?: string;
  needs_confirmation?: boolean;
}

interface BetImageUploadProps {
  onBetExtracted: (betDetails: BetDetails) => void;
  onCancel: () => void;
}

// Helper function to resize image for OCR - reduces payload size
const resizeImageForOCR = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        // Resize to max 1200px width for better OCR while keeping file size reasonable
        const maxWidth = 1200;
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to base64 with compression (0.8 quality for good balance)
        const resizedBase64 = canvas.toDataURL('image/jpeg', 0.8);
        console.log('Image resized for OCR, base64 length:', resizedBase64.length);
        resolve(resizedBase64);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
};

const BetImageUpload: React.FC<BetImageUploadProps> = ({ onBetExtracted, onCancel }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File',
        description: 'Please upload an image file',
        variant: 'destructive',
      });
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Process the image
    setIsProcessing(true);
    setProcessingStatus('Uploading image...');
    try {
      // Upload image to storage first
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('You must be logged in to upload bets');
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('bet-screenshots')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error('Failed to upload image');
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('bet-screenshots')
        .getPublicUrl(fileName);

      setUploadedImageUrl(publicUrl);

      // Process OCR to extract bet details
      try {
        setProcessingStatus('Analyzing image with AI...');
        console.log('Starting OCR processing...');
        
        // Resize and convert image to base64 for OCR
        const imageBase64 = await resizeImageForOCR(file);
        
        console.log('Calling OCR API...');
        
        const response = await fetch('/api/extract-bet-from-image', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ imageBase64 }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'OCR failed');
        }

        const { betDetails } = await response.json();

        console.log('OCR extracted data:', betDetails);

        if (betDetails) {
          // Only send what OCR actually extracted - no defaults for missing fields
          const normalizedData: any = {
            image_url: publicUrl, // Always include the uploaded image
          };

          // Only add fields that OCR successfully extracted
          if (betDetails.sport?.trim()) normalizedData.sport = betDetails.sport.trim();
          if (betDetails.event_name?.trim()) normalizedData.event_name = betDetails.event_name.trim();
          if (betDetails.selection?.trim()) normalizedData.selection = betDetails.selection.trim();
          if (betDetails.market?.trim()) normalizedData.market = betDetails.market.trim();
          if (betDetails.odds) normalizedData.odds = betDetails.odds.toString().trim();
          if (betDetails.stake_units) normalizedData.stake_units = betDetails.stake_units.toString();
          if (betDetails.notes?.trim()) normalizedData.notes = betDetails.notes.trim();
          
          // Check if we got the critical required fields
          const hasRequiredFields = 
            normalizedData.sport && 
            normalizedData.event_name && 
            normalizedData.selection && 
            normalizedData.odds;
          
          if (!hasRequiredFields) {
            console.warn('OCR missing required fields:', {
              sport: !!normalizedData.sport,
              event_name: !!normalizedData.event_name,
              selection: !!normalizedData.selection,
              odds: !!normalizedData.odds
            });
            normalizedData.needs_confirmation = true;
            normalizedData.confidence = Math.min(normalizedData.confidence || 0, 50);
          }
          
          console.log('Normalized OCR data:', normalizedData);
          
          // Send only the fields that BetConfirmation expects
          const betSlipData = {
            sport: normalizedData.sport,
            event_name: normalizedData.event_name,
            market: normalizedData.market,
            selection: normalizedData.selection,
            odds: normalizedData.odds,
            stake_units: normalizedData.stake_units,
            notes: normalizedData.notes,
            image_url: normalizedData.image_url
          };
          
          console.log('[BetImageUpload] Sending to bet slip:', betSlipData);
          
          // Send OCR results to form
          onBetExtracted(betSlipData);
          
          // Show appropriate message based on confidence and completeness
          if (!hasRequiredFields) {
            toast({
              title: '⚠️ Incomplete Detection',
              description: 'Some fields could not be extracted - please fill in missing details',
              variant: 'destructive',
              duration: 5000,
            });
          } else if (normalizedData.needs_confirmation) {
            toast({
              title: '⚠️ Low Confidence Detection',
              description: `${normalizedData.confidence}% confidence - Please verify all details carefully`,
              variant: 'destructive',
              duration: 5000,
            });
          } else {
            const sportsbookText = normalizedData.sportsbook ? ` from ${normalizedData.sportsbook}` : '';
            const missingFields = [];
            if (!normalizedData.event_name) missingFields.push('event');
            if (!normalizedData.selection) missingFields.push('selection');
            
            const detailsText = missingFields.length > 0 
              ? `${normalizedData.sport} bet extracted - verify ${missingFields.join(', ')}`
              : `${normalizedData.sport} - ${normalizedData.event_name}${sportsbookText}`;
            
            toast({
              title: '✅ Details Extracted',
              description: `${detailsText} (${normalizedData.confidence}% confidence)`,
              duration: 4000,
            });
          }
        } else {
          console.warn('No bet details in OCR response');
          // Open form with placeholder data if OCR returned nothing
          const placeholderData = {
            sport: 'NFL',
            event_name: '',
            market: 'ML',
            selection: '',
            odds: '-110',
            stake_units: '1',
            image_url: publicUrl,
            notes: ''
          };
          console.log('[BetImageUpload] No OCR data, sending placeholder:', placeholderData);
          onBetExtracted(placeholderData);
          toast({
            title: 'OCR Complete',
            description: 'Could not extract details - please fill in manually',
            duration: 3000,
          });
        }
      } catch (ocrError) {
        console.error('OCR processing error:', ocrError);
        // Open form with placeholder data on OCR error
        const placeholderData = {
          sport: 'NFL',
          event_name: '',
          market: 'ML',
          selection: '',
          odds: '-110',
          stake_units: '1',
          image_url: publicUrl,
          notes: ''
        };
        console.log('[BetImageUpload] OCR error, sending placeholder:', placeholderData);
        onBetExtracted(placeholderData);
        toast({
          title: 'OCR Processing Failed',
          description: ocrError instanceof Error ? ocrError.message : 'Could not process image - fill in manually',
          duration: 3000,
        });
      }

    } catch (error) {
      console.error('Error uploading image:', error);
      
      toast({
        title: 'Upload Failed',
        description: error instanceof Error ? error.message : 'Could not upload image',
        variant: 'destructive',
      });
      setPreviewUrl(null);
      setUploadedImageUrl(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Upload Betting Slip</h2>
        <p className="text-muted-foreground">Attach your screenshot and fill in the details</p>
      </div>

      {previewUrl ? (
        <div className="relative">
          <img 
            src={previewUrl} 
            alt="Betting slip preview" 
            className="w-full rounded-lg border max-h-96 object-contain"
          />
          {!isProcessing && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2"
              onClick={() => {
                setPreviewUrl(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = '';
                }
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          {isProcessing && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center rounded-lg">
              <div className="text-center space-y-2">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                <p className="text-sm font-medium">{processingStatus || 'Processing...'}</p>
                <p className="text-xs text-muted-foreground">This may take a few seconds</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="border-2 border-dashed rounded-lg p-12 text-center space-y-4 hover:border-primary/50 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="flex justify-center gap-4">
            <Upload className="h-12 w-12 text-muted-foreground" />
            <Camera className="h-12 w-12 text-muted-foreground" />
          </div>
          <div>
            <p className="text-lg font-medium">Drop your betting slip here</p>
            <p className="text-sm text-muted-foreground">or click to browse</p>
          </div>
          <p className="text-xs text-muted-foreground">Supports JPG, PNG, WEBP</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel} disabled={isProcessing}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default BetImageUpload;
