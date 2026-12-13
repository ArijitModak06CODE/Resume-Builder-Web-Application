// Neutralize EXIF before decoding so the browser and canvas cannot both rotate it.
export function neutralizeExif(buffer) {
  const view = new DataView(buffer);
  let orientation = 1;
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return { buffer, orientation };
  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset);
    if (marker === 0xffda || marker === 0xffd9) break;
    const length = view.getUint16(offset + 2);
    if (length < 2 || offset + 2 + length > view.byteLength) break;
    if (marker === 0xffe1 && length >= 16 && view.getUint32(offset + 4) === 0x45786966) {
      const tiff = offset + 10;
      const little = view.getUint16(tiff) === 0x4949;
      const directory = tiff + view.getUint32(tiff + 4, little);
      if (directory + 2 <= offset + 2 + length) {
        const count = view.getUint16(directory, little);
        for (let i = 0; i < count; i++) {
          const entry = directory + 2 + i * 12;
          if (entry + 12 > offset + 2 + length) break;
          if (view.getUint16(entry, little) === 0x0112 && view.getUint16(entry + 2, little) === 3 && view.getUint32(entry + 4, little) === 1) {
            const value = view.getUint16(entry + 8, little);
            if (value >= 1 && value <= 8) orientation = value;
            view.setUint16(entry + 8, 1, little);
          }
        }
      }
    }
    offset += 2 + length;
  }
  return { buffer, orientation };
}

export async function normalizePhoto(file) {
  const { buffer, orientation } = neutralizeExif(await file.arrayBuffer());
  const url = URL.createObjectURL(new Blob([buffer], { type: file.type }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const width = img.naturalWidth, height = img.naturalHeight;
    const swapped = orientation >= 5;
    const oriented = document.createElement('canvas');
    const ratio = Math.min(1, 1200 / Math.max(width, height));
    const w = Math.round(width * ratio), h = Math.round(height * ratio);
    oriented.width = swapped ? h : w;
    oriented.height = swapped ? w : h;
    const ctx = oriented.getContext('2d');
    if (!ctx) throw new Error('Image canvas unavailable');
    const matrices = {
      2: [-1, 0, 0, 1, w, 0], 3: [-1, 0, 0, -1, w, h],
      4: [1, 0, 0, -1, 0, h], 5: [0, 1, 1, 0, 0, 0],
      6: [0, 1, -1, 0, h, 0], 7: [0, -1, -1, 0, h, w],
      8: [0, -1, 1, 0, 0, w],
    };
    if (matrices[orientation]) ctx.setTransform(...matrices[orientation]);
    ctx.drawImage(img, 0, 0, w, h);
    // Bake a centered square crop into the pixels, not CSS object-fit.
    const square = document.createElement('canvas');
    square.width = square.height = 600;
    const crop = square.getContext('2d');
    if (!crop) throw new Error('Image canvas unavailable');
    const side = Math.min(oriented.width, oriented.height);
    crop.fillStyle = '#ffffff';
    crop.fillRect(0, 0, 600, 600);
    crop.drawImage(oriented, (oriented.width - side) / 2, (oriented.height - side) / 2, side, side, 0, 0, 600, 600);
    return square.toDataURL('image/jpeg', 0.94);
  } finally {
    URL.revokeObjectURL(url);
  }
}