/**
 * Reduz a foto no próprio celular antes de enviar (upload mais rápido no 4G) e
 * converte para JPEG. Com `marca`, escreve o nome da casa no canto. O backend re-processa de qualquer forma (segurança).
 */
export async function prepararImagem(arquivo, ladoMaximo = 1600, marca = "") {
  if (!arquivo.type.startsWith("image/")) throw new Error("Escolha um arquivo de imagem.");
  const url = URL.createObjectURL(arquivo);
  try {
    const img = await new Promise((ok, falha) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => falha(new Error("Não foi possível ler essa imagem. Tente uma foto JPG ou PNG."));
      i.src = url;
    });
    const escala = Math.min(1, ladoMaximo / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * escala);
    canvas.height = Math.round(img.height * escala);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    if (marca) await assinar(canvas, marca);
    const blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.88));
    return new File([blob], "foto.jpg", { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Marca d'água no canto inferior direito, legível em foto clara e escura. */
async function assinar(canvas, texto) {
  const ctx = canvas.getContext("2d");
  const tamanho = Math.round(Math.max(canvas.width, canvas.height) * 0.026);
  const fonte = `${tamanho}px Anton, sans-serif`;
  await document.fonts.load(fonte, texto).catch(() => {});
  ctx.font = fonte;
  ctx.textAlign = "right";
  ctx.textBaseline = "bottom";
  ctx.lineJoin = "round";
  ctx.lineWidth = tamanho / 5;
  ctx.strokeStyle = "rgba(62, 22, 12, 0.75)";
  ctx.fillStyle = "#f9be79";
  ctx.strokeText(texto, canvas.width - tamanho, canvas.height - tamanho * 0.8);
  ctx.fillText(texto, canvas.width - tamanho, canvas.height - tamanho * 0.8);
}

export function formDataComArquivo(arquivo) {
  const fd = new FormData();
  fd.append("arquivo", arquivo);
  return fd;
}
