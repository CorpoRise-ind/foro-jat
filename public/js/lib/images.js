// Las fotos se vuelven a dibujar en el navegador antes de subirlas: así se reducen de tamaño
// y se quitan los metadatos (EXIF, ubicación GPS, modelo del teléfono) que traen las cámaras.
import { badRequest } from './validate.js';

export const MAX_IMAGE_MB = 10;

export async function decodeImage(file) {
  if (!(file instanceof Blob) || !/^image\//.test(file.type) || file.type === 'image/svg+xml') {
    throw badRequest('Solo se permiten imágenes (JPG, PNG, WebP, GIF o HEIC).');
  }
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) throw badRequest(`Cada imagen debe pesar menos de ${MAX_IMAGE_MB} MB.`);
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw badRequest('Uno de los archivos no es una imagen válida.');
  }
}

const toBlob = (canvas, type, quality) => new Promise((resolve) => canvas.toBlob(resolve, type, quality));

/**
 * Nueva imagen sin metadatos. `max`: lado mayor en px. `cover`: recorte cuadrado de ese lado (fotos de perfil).
 * Usa WebP; si el navegador no sabe generarlo (Safari viejo), JPEG.
 */
export async function encodeImage(bmp, { max = 1600, cover = 0, quality = 0.82 } = {}) {
  let sx = 0;
  let sy = 0;
  let sw = bmp.width;
  let sh = bmp.height;
  let w;
  let h;
  if (cover) {
    const side = Math.min(sw, sh);
    sx = (sw - side) / 2;
    sy = (sh - side) / 2;
    sw = sh = side;
    w = h = Math.min(cover, side);
  } else {
    const scale = Math.min(1, max / Math.max(sw, sh));
    w = Math.max(1, Math.round(sw * scale));
    h = Math.max(1, Math.round(sh * scale));
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF'; // fondo blanco para PNG transparentes que terminen en JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
  let blob = await toBlob(canvas, 'image/webp', quality);
  if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', Math.min(0.9, quality + 0.05));
  if (!blob) throw badRequest('No pudimos procesar la imagen. Prueba con otra.');
  return { blob, width: w, height: h };
}
