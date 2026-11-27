/**
 * Loads an image file via an HTMLImageElement as a fallback when
 * createImageBitmap fails (e.g. certain iOS/Safari screenshots or formats).
 */
function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image could not be decoded"));
    };
    img.src = url;
  });
}

function fallbackOriginal(file: File) {
  return {
    blob: file,
    ext: file.name.split(".").pop()?.toLowerCase() || "png",
    contentType: file.type || "application/octet-stream",
  };
}

/**
 * Compresses an image file in the browser using an HTML canvas
 * before uploading to Supabase Storage. Falls back safely to the
 * original file if the browser cannot decode the format (e.g. HEIC).
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1280,
  quality = 0.82
): Promise<{ blob: Blob; ext: string; contentType: string }> {
  let source: ImageBitmap | HTMLImageElement | null = null;
  let width = 0;
  let height = 0;

  try {
    if (typeof createImageBitmap === "function") {
      const bitmap = await createImageBitmap(file);
      source = bitmap;
      width = bitmap.width;
      height = bitmap.height;
    }
  } catch {
    source = null;
  }

  if (!source) {
    try {
      const img = await loadHtmlImage(file);
      source = img;
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
    } catch {
      return fallbackOriginal(file);
    }
  }

  if (!width || !height) {
    if ("close" in source && typeof source.close === "function") {
      source.close();
    }
    return fallbackOriginal(file);
  }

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
    if ("close" in source && typeof source.close === "function") {
      source.close();
    }
    return fallbackOriginal(file);
  }

  ctx.drawImage(source, 0, 0, targetWidth, targetHeight);
  if ("close" in source && typeof source.close === "function") {
    source.close();
  }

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

  return fallbackOriginal(file);
}
