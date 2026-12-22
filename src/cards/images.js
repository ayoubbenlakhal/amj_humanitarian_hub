function image(src) {
  return new Promise((resolve, reject) => {
    const pic = new Image();
    pic.onload = () => resolve(pic);
    pic.onerror = () => reject(Error("Image illisible."));
    pic.src = src;
  });
}
async function loadImage(file, avatar) {
  if (
    !file ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 8000000
  )
    throw Error("Utilisez un fichier JPG, PNG ou WebP de 8 Mo maximum.");
  const url = URL.createObjectURL(file);
  try {
    const pic = await image(url);
    const c = document.createElement("canvas");
    const w = pic.naturalWidth,
      h = pic.naturalHeight;
    const scale = avatar
      ? 360 / Math.min(w, h)
      : Math.min(1, 1800 / Math.max(w, h));
    c.width = avatar ? 360 : Math.round(w * scale);
    c.height = avatar ? 360 : Math.round(h * scale);
    const ctx = c.getContext("2d");
    ctx.drawImage(
      pic,
      (c.width - w * scale) / 2,
      (c.height - h * scale) / 2,
      w * scale,
      h * scale,
    );
    if (avatar) return c.toDataURL("image/jpeg", 0.85);
    const { default: jsQR } = await import("jsqr");
    const code = jsQR(
      ctx.getImageData(0, 0, c.width, c.height).data,
      c.width,
      c.height,
    );
    if (!code || !/^AMJ:CARTE:AMJ-[A-F0-9]{12}$/.test(code.data))
      throw Error("Aucun QR de carte AMJ détecté.");
    return code.data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export { image, loadImage };
