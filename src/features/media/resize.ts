/** Dimensões que cabem num quadrado de lado `max`, sem ampliar. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/**
 * Reduz a fotografia no próprio telemóvel e volta a gravá-la em JPEG.
 * A regravação também retira os dados EXIF, incluindo a localização GPS.
 */
export async function shrinkPhoto(file: File, max = 1920): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const size = fitWithin(bitmap.width, bitmap.height, max);
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas");
    // JPEG não tem transparência: fundo branco em vez de preto.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, size.width, size.height);
    context.drawImage(bitmap, 0, 0, size.width, size.height);
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.82));
    if (!blob) throw new Error("canvas");
    return blob;
  } finally {
    bitmap.close();
  }
}
