export async function optimizeImageDataUrl(
  dataUrl: string,
  maxDim = 1000,
  maxLength = 240000
): Promise<string> {
  if (!dataUrl || typeof dataUrl !== 'string') return dataUrl;
  if (!dataUrl.startsWith('data:image/')) return dataUrl;
  if (dataUrl.startsWith('data:image/svg+xml')) return dataUrl;
  if (dataUrl.length <= maxLength) return dataUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let width = img.naturalWidth || maxDim;
        let height = img.naturalHeight || maxDim;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const qualities = [0.82, 0.72, 0.6, 0.48, 0.36];
        for (const q of qualities) {
          const compressed = canvas.toDataURL('image/jpeg', q);
          if (compressed.length <= maxLength) {
            resolve(compressed);
            return;
          }
        }

        // If still large, downscale dimensions further
        const smallerCanvas = document.createElement('canvas');
        smallerCanvas.width = Math.max(1, Math.round(canvas.width * 0.65));
        smallerCanvas.height = Math.max(1, Math.round(canvas.height * 0.65));
        const sCtx = smallerCanvas.getContext('2d');
        if (sCtx) {
          sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
          resolve(smallerCanvas.toDataURL('image/jpeg', 0.65));
          return;
        }
        resolve(canvas.toDataURL('image/jpeg', 0.5));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function readAndOptimizeImageFile(
  file: File,
  maxDim = 1000,
  maxLength = 240000
): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === 'string') {
        resolve(result);
      } else {
        reject(new Error('Failed to read file as data URL'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });

  return optimizeImageDataUrl(raw, maxDim, maxLength);
}
