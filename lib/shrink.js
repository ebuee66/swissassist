// Phone photos are 5 to 12 MB. The AI reads them just as well at 2000 px,
// and the upload is about ten times faster.
const LONGEST = 2000;

export async function shrink(file) {
  const id = `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`;
  if (file.type === 'application/pdf') return { id, file, preview: null };
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, LONGEST / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error('bad_file'))), 'image/jpeg', 0.82));
    return { id, file: new File([blob], 'page.jpg', { type: 'image/jpeg' }), preview: URL.createObjectURL(blob) };
  } finally {
    URL.revokeObjectURL(url);
  }
}
