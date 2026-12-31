/**
 * Molduras de aniversário desenhadas no próprio navegador, por cima da foto. A arte vira uma imagem só,
 * então a moldura aparece no convite e também na prévia do WhatsApp.
 */
const LADO = 1200;
const COR = { laranja: "#df6210", sol: "#ef7a2a", caramelo: "#f9be79", marrom: "#3e160c", creme: "#fff3e1", vermelho: "#a3200f", verde: "#1f7a5a" };
const FESTA = [COR.creme, COR.caramelo, COR.vermelho, COR.laranja, COR.verde];

export const MOLDURAS = [
  { id: "bandeirinhas", nome: "Bandeirinhas" },
  { id: "baloes", nome: "Balões" },
  { id: "pandeiro", nome: "Pandeiro" },
  { id: "sem", nome: "Sem moldura" },
];

export const AJUSTE_INICIAL = { zoom: 1, x: 50, y: 35 };

export async function carregarFonteDaMoldura() {
  await document.fonts.load("80px Anton", "NÍVER").catch(() => {});
}

export function desenharMoldura(canvas, img, { moldura, nome, ajuste }) {
  const ctx = canvas.getContext("2d");
  if (moldura === "sem") {
    canvas.width = img.width;
    canvas.height = img.height;
    ctx.drawImage(img, 0, 0);
    return;
  }
  canvas.width = LADO;
  canvas.height = LADO;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  DESENHOS[moldura](ctx, img, ajuste, nome ? `NÍVER DE ${nome.toUpperCase()}` : "É MEU NÍVER!");
}

export async function canvasParaArquivo(canvas) {
  const blob = await new Promise((ok) => canvas.toBlob(ok, "image/jpeg", 0.88));
  return new File([blob], "convite.jpg", { type: "image/jpeg" });
}

const DESENHOS = {
  bandeirinhas(ctx, img, ajuste, titulo) {
    raios(ctx, COR.laranja, COR.sol);
    retangulo(ctx, 70, 120, 1060, 850, 36);
    foto(ctx, img, ajuste, 70, 120, 1060, 850);
    contorno(ctx, COR.creme);
    varal(ctx, 34, 120, 9);
    faixa(ctx, titulo, COR.marrom, COR.caramelo);
  },
  baloes(ctx, img, ajuste, titulo) {
    ctx.fillStyle = COR.caramelo;
    ctx.fillRect(0, 0, LADO, LADO);
    confete(ctx);
    retangulo(ctx, 110, 90, 980, 880, 60);
    foto(ctx, img, ajuste, 110, 90, 980, 880);
    contorno(ctx, COR.creme);
    [[86, 720, COR.vermelho, 92], [190, 850, COR.laranja, 78], [70, 900, COR.creme, 70], [1112, 150, COR.laranja, 96], [1010, 88, COR.vermelho, 74], [1130, 330, COR.verde, 76]]
      .forEach(([x, y, cor, r]) => balao(ctx, x, y, r, cor));
    faixa(ctx, titulo, COR.laranja, COR.creme);
  },
  pandeiro(ctx, img, ajuste, titulo) {
    raios(ctx, COR.marrom, "#55210f");
    confete(ctx);
    const [cx, cy, r] = [600, 545, 420];
    circulo(ctx, cx, cy, r + 88);
    ctx.fillStyle = COR.laranja;
    ctx.fill();
    ctx.lineWidth = 12;
    ctx.strokeStyle = "#1a0f08";
    ctx.stroke();
    // Platinelas, as "moedinhas" que fazem o som do pandeiro
    for (let i = 0; i < 10; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i / 10) * Math.PI * 2 + Math.PI / 10);
      ctx.beginPath();
      ctx.ellipse(0, -(r + 46), 62, 25, 0, 0, Math.PI * 2);
      ctx.fillStyle = COR.caramelo;
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.stroke();
      circulo(ctx, 0, -(r + 46), 7);
      ctx.fillStyle = "#1a0f08";
      ctx.fill();
      ctx.restore();
    }
    circulo(ctx, cx, cy, r);
    foto(ctx, img, ajuste, cx - r, cy - r, r * 2, r * 2);
    contorno(ctx, COR.creme);
    faixa(ctx, titulo, COR.creme, COR.marrom);
  },
};

/** Desenha a foto cobrindo a janela (o caminho atual), com zoom e posição escolhidos pela pessoa. */
function foto(ctx, img, { zoom, x, y }, jx, jy, jl, ja) {
  const escala = Math.max(jl / img.width, ja / img.height) * zoom;
  const l = img.width * escala;
  const a = img.height * escala;
  ctx.save();
  ctx.clip();
  ctx.drawImage(img, jx - ((l - jl) * x) / 100, jy - ((a - ja) * y) / 100, l, a);
  ctx.restore();
}

function contorno(ctx, cor) {
  ctx.lineWidth = 34;
  ctx.strokeStyle = "#1a0f08";
  ctx.stroke();
  ctx.lineWidth = 20;
  ctx.strokeStyle = cor;
  ctx.stroke();
}

function raios(ctx, base, claro) {
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, LADO, LADO);
  ctx.fillStyle = claro;
  const passo = Math.PI / 18;
  for (let i = 0; i < 36; i += 2) {
    ctx.beginPath();
    ctx.moveTo(LADO / 2, LADO);
    ctx.arc(LADO / 2, LADO, LADO * 1.5, i * passo, (i + 1) * passo);
    ctx.fill();
  }
}

function confete(ctx) {
  for (let i = 0; i < 90; i++) {
    // Posições fixas (sem sorteio) para a arte não mudar a cada ajuste.
    const x = (i * 397) % LADO;
    const y = (i * 211 + ((i * i) % 7) * 60) % LADO;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i);
    ctx.fillStyle = FESTA[i % FESTA.length];
    ctx.fillRect(-11, -6, 22, 12);
    ctx.restore();
  }
}

/** Varal de bandeirinhas de ponta a ponta. */
function varal(ctx, topo, barriga, quantas) {
  const altura = (t) => topo + Math.sin(t * Math.PI) * barriga;
  ctx.strokeStyle = "#1a0f08";
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) ctx.lineTo((i / 40) * LADO, altura(i / 40));
  ctx.stroke();
  const l = 92;
  for (let i = 0; i < quantas; i++) {
    const t = (i + 0.5) / quantas;
    ctx.save();
    ctx.translate(t * LADO, altura(t));
    ctx.rotate(Math.atan((Math.cos(t * Math.PI) * Math.PI * barriga) / LADO));
    ctx.beginPath();
    ctx.moveTo(-l / 2, 0);
    ctx.lineTo(l / 2, 0);
    ctx.lineTo(l / 2, 122);
    ctx.lineTo(0, 84);
    ctx.lineTo(-l / 2, 122);
    ctx.closePath();
    ctx.fillStyle = FESTA[i % FESTA.length];
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function balao(ctx, x, y, r, cor) {
  ctx.strokeStyle = "#1a0f08";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.2);
  ctx.bezierCurveTo(x + 30, y + r * 1.7, x - 30, y + r * 2, x + 8, y + r * 2.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y + r * 1.16);
  ctx.lineTo(x - 15, y + r * 1.36);
  ctx.lineTo(x + 15, y + r * 1.36);
  ctx.closePath();
  ctx.fillStyle = cor;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 1.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x - r * 0.38, y - r * 0.45, r * 0.15, r * 0.3, 0.5, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  ctx.fill();
}

/** Faixa com o nome. A letra encolhe até o nome caber. */
function faixa(ctx, titulo, fundo, letra) {
  const [topo, altura] = [968, 150];
  ctx.strokeStyle = "#1a0f08";
  ctx.lineWidth = 10;
  ctx.fillStyle = fundo;
  for (const lado of [1, -1]) {
    ctx.save();
    ctx.translate(LADO / 2, 0);
    ctx.scale(lado, 1);
    ctx.beginPath();
    ctx.moveTo(400, topo + 40);
    ctx.lineTo(580, topo + 40);
    ctx.lineTo(535, topo + 40 + altura / 2);
    ctx.lineTo(580, topo + 40 + altura);
    ctx.lineTo(400, topo + 40 + altura);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.rect(110, topo, 980, altura);
  ctx.fill();
  ctx.stroke();
  let tamanho = 108;
  do {
    ctx.font = `${tamanho}px Anton, sans-serif`;
    tamanho -= 4;
  } while (ctx.measureText(titulo).width > 900 && tamanho > 24);
  ctx.fillStyle = letra;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText(titulo);
  ctx.fillText(titulo, LADO / 2, topo + altura / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
}

function retangulo(ctx, x, y, l, a, raio) {
  ctx.beginPath();
  ctx.moveTo(x + raio, y);
  ctx.arcTo(x + l, y, x + l, y + a, raio);
  ctx.arcTo(x + l, y + a, x, y + a, raio);
  ctx.arcTo(x, y + a, x, y, raio);
  ctx.arcTo(x, y, x + l, y, raio);
  ctx.closePath();
}

function circulo(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
}
