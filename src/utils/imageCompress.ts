/**
 * Kompres foto kamera/galeri ke JPEG ringan agar aman disimpan permanen
 * ke server akun maupun localStorage (ramah kuota & RAM Redmi A5).
 */
export async function compressImageToDataUrl(
  source: File | string,
  opts: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<string> {
  const maxWidth = opts.maxWidth ?? 512;
  const maxHeight = opts.maxHeight ?? 512;
  const quality = opts.quality ?? 0.82;

  const dataUrl =
    typeof source === 'string'
      ? source
      : await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () =>
            typeof reader.result === 'string'
              ? resolve(reader.result)
              : reject(new Error('Gagal membaca file gambar.'));
          reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
          reader.readAsDataURL(source);
        });

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const ratio = Math.min(1, maxWidth / img.width, maxHeight / img.height);
      const w = Math.max(1, Math.round(img.width * ratio));
      const h = Math.max(1, Math.round(img.height * ratio));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      try {
        resolve(canvas.toDataURL('image/jpeg', quality));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Mengubah file audio lokal dari HP menjadi URL data/blob yang siap diputar.
 * Untuk file <= 3.5 MB diubah ke data URL agar tetap ada saat pindah tab.
 */
export async function readAudioFileAsPlayableUrl(file: File): Promise<{
  url: string;
  durationSec: number;
  durationLabel: string;
}> {
  const objectUrl = URL.createObjectURL(file);
  const durationSec = await new Promise<number>((resolve) => {
    const audio = new Audio();
    audio.preload = 'metadata';
    const done = (val: number) => {
      resolve(Number.isFinite(val) && val > 0 ? Math.round(val) : 30);
    };
    audio.onloadedmetadata = () => done(audio.duration);
    audio.onerror = () => done(30);
    audio.src = objectUrl;
    window.setTimeout(() => done(30), 2500);
  });

  let finalUrl = objectUrl;
  if (file.size <= 3.5 * 1024 * 1024) {
    try {
      finalUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('fail'));
        reader.onerror = () => reject(new Error('fail'));
        reader.readAsDataURL(file);
      });
      URL.revokeObjectURL(objectUrl);
    } catch {
      finalUrl = objectUrl;
    }
  }

  const mins = Math.floor(durationSec / 60);
  const secs = durationSec % 60;
  return {
    url: finalUrl,
    durationSec,
    durationLabel: `${mins}:${String(secs).padStart(2, '0')}`,
  };
}
