/**
 * Compresses any uploaded photo or screenshot into a crisp JPEG data URL (~60–180 KB)
 * so it syncs reliably in Cloud Firestore (< 1 MB doc limit) across Windows PC & Android
 * with zero external storage bucket dependencies and full offline cache support.
 */
export async function compressImageFileToDataUrl(
  file: File,
  maxDimension = 1080,
  quality = 0.78
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Invalid or unsupported image file."));
    el.src = rawDataUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return rawDataUrl;
  }
  ctx.fillStyle = "#FAF9F7";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  let compressed = canvas.toDataURL("image/jpeg", quality);
  // If still > 450 KB (approx 600k base64 chars), step quality down once more to stay fast in Firestore
  if (compressed.length > 600_000) {
    compressed = canvas.toDataURL("image/jpeg", 0.58);
  }
  return compressed;
}
