/**
 * Compresses an image file in the browser using an HTML canvas
 * before uploading to Supabase Storage.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.82
): Promise<{ blob: Blob; ext: string; contentType: string }> {
  const imageBitmap = await createImageBitmap(file);
  const { width, height } = imageBitmap;

  let targetWidth = width;
  let targetHeight = height;

  if (width > maxDimension || height > maxDimension) {
    if (width >= height) {
      targetWidth = maxDimension;
      targetHeight = Math.round((height / width) * maxDimension);
    } else {
      targetHeight = maxDimension;
      targetWidth = Math.round((width / height) * maxDimension);
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    imageBitmap.close();
    return {
      blob: file,
      ext: file.name.split(".").pop() || "png",
      contentType: file.type || "image/png",
    };
  }

  ctx.drawImage(imageBitmap, 0, 0, targetWidth, targetHeight);
  imageBitmap.close();

  const webpBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", quality)
  );

  if (webpBlob && webpBlob.size > 0) {
    return { blob: webpBlob, ext: "webp", contentType: "image/webp" };
  }

  const jpegBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality)
  );

  if (jpegBlob && jpegBlob.size > 0) {
    return { blob: jpegBlob, ext: "jpg", contentType: "image/jpeg" };
  }

  return {
    blob: file,
    ext: file.name.split(".").pop() || "png",
    contentType: file.type || "image/png",
  };
}
