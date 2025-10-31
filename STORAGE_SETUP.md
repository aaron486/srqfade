# Supabase Storage Setup for Bet Card Images

This guide shows you how to set up the Supabase Storage bucket needed for bet card image generation and link unfurling.

## 📦 **Create the 'cards' Storage Bucket**

1. **Go to your Supabase Dashboard**: https://supabase.com/dashboard/project/_/storage/buckets

2. **Click "Create new bucket"**

3. **Configure the bucket:**
   - **Name**: `cards`
   - **Public bucket**: ✅ **Enable** (required for link unfurling)
   - **File size limit**: 5MB (default is fine)
   - **Allowed MIME types**: `image/png` (recommended)

4. **Click "Create bucket"**

## 🔒 **Set Up Storage Policies (Optional)**

If you want more control over who can upload/delete images, set up these policies:

### **Allow Public Reads (Required)**
This is automatic when you enable "Public bucket" above. Verify it exists:

```sql
-- Check if public read policy exists
SELECT * FROM storage.policies WHERE bucket_id = 'cards';
```

### **Allow Authenticated Users to Upload (Recommended)**
```sql
-- Policy: Authenticated users can upload their own bet card images
CREATE POLICY "Authenticated users can upload bet cards"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'cards' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

### **Allow Users to Update Their Own Images**
```sql
-- Policy: Users can update their own bet card images
CREATE POLICY "Users can update their own bet cards"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'cards' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

### **Allow Users to Delete Their Own Images**
```sql
-- Policy: Users can delete their own bet card images
CREATE POLICY "Users can delete their own bet cards"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'cards' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

## ✅ **Verify Setup**

Run this in your Supabase SQL Editor to verify everything is configured:

```sql
-- Check if cards bucket exists and is public
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
FROM storage.buckets
WHERE name = 'cards';
```

**Expected result:**
- `name`: `cards`
- `public`: `true`
- `file_size_limit`: `5242880` (5MB)

## 🎨 **How It Works**

### **When a bet is created:**
1. User creates a bet in the app
2. The `ShareableBetCard` component renders the bet card
3. User clicks "Generate Preview Image"
4. `html2canvas` captures the card as a PNG
5. PNG is uploaded to `storage/cards/<betId>.png`
6. `bets.card_image_url` is updated with the public URL
7. When someone shares the link, the OG meta tags use this image

### **File naming:**
- Files are named using the bet ID: `<betId>.png`
- Example: `a1b2c3d4-5678-90ab-cdef-123456789abc.png`
- This makes it easy to link bet records to their card images

### **Public URL format:**
```
https://<project-id>.supabase.co/storage/v1/object/public/cards/<betId>.png
```

## 🚀 **Testing**

After setup, test the image generation:

1. Create a test bet in your app
2. Open the bet card
3. Click "Generate Preview Image"
4. Wait for success toast
5. Share the bet link via iMessage/Discord/X
6. Verify the preview shows your bet card image

## 🔧 **Troubleshooting**

### **"Cards bucket does not exist" error:**
- Make sure you created the bucket with name `cards` (lowercase)
- Check bucket exists in Supabase Dashboard → Storage

### **"Failed to upload image" error:**
- Verify the bucket is set to **Public**
- Check your Supabase project has storage enabled
- Ensure you're not hitting storage quota limits

### **"Permission denied" error:**
- Verify RLS policies allow uploads (see above)
- Make sure user is authenticated when uploading
- For testing, you can temporarily disable RLS:
  ```sql
  ALTER TABLE storage.objects DISABLE ROW LEVEL SECURITY;
  ```
  **⚠️ Re-enable RLS in production!**

### **Image not showing in link previews:**
- Check `bets.card_image_url` is populated in database
- Verify the public URL is accessible in browser
- Clear link preview cache (iMessage: delete conversation, Discord: remove embed)
- Check OG meta tags in HTML source at `/c/<betId>`

## 📊 **Storage Limits**

**Supabase Free Tier:**
- 1GB storage
- 2GB bandwidth/month
- ~200-1000 bet card images (depending on size)

**Estimate:**
- Average bet card PNG: ~500KB - 1MB
- 1GB = ~1,000 - 2,000 bet cards
- Upgrade to Pro if you need more

## 🎯 **Next Steps**

1. ✅ Create 'cards' bucket (public)
2. ✅ Test image generation
3. ✅ Share a bet link
4. ✅ Verify link unfurls with your bet card image!

---

**That's it!** Your bet cards are now ready to be shared with beautiful preview images in iMessage, Discord, Slack, and X. 🎉
