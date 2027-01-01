/* A água da página, escrita à mão em WebGL2: o compilador Blood desta máquina não liga para WebAssembly nem fala com WebGL.
   Fluido de Navier-Stokes em grade (advecção, vorticidade, pressão). A tinta é puxada de volta, devagar, para o desenho
   inspirado na Grande Onda de Kanagawa (Hokusai, c. 1831, domínio público): a água se mexe e o desenho não se perde.
   Sem WebGL2, fica o mesmo desenho parado; com "menos movimento", um quadro só. */
'use strict';
(() => {
const palco = document.querySelector('.palco');
let tela = document.getElementById('agua');
const calma = matchMedia('(prefers-reduced-motion: reduce)');

// níveis da água, do fundo à crista clara
const AGUA = ['#223249', '#2d4f67', '#4a6d99', '#7e9cd8', '#7fb4ca'];
const PAPEL = '#dcd7ba', CEU = '#16161d';

/* ---- o desenho, num quadro de 1600 x 900 ---- */
function enquadra(w, h) {
  // deitada: a crista não passa do meio, onde começa o letreiro. Em pé: a onda fica na metade de baixo
  const pe = w < h, s = Math.max(w / 1600, pe ? h * .56 / 900 : Math.min(h * .9 / 900, w * .00065));
  return { s, ox: w >= 1600 * s ? 0 : Math.min(0, Math.max(w - 1600 * s, w * .5 - 500 * s)), oy: Math.max(h - 900 * s, h * .14 - 110 * s) };
}
function sorteio(semente) { return () => (semente = (semente * 16807) % 2147483647) / 2147483647; }
const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };

// garra de espuma: três dedos que saem da crista, curvam para a frente e para baixo, e soltam gotas
function dedo_(c, x, y, ang, r) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(r, r);
  c.beginPath();
  c.moveTo(-.55, .35);
  c.bezierCurveTo(-.3, -.75, 1.15, -.95, 1.6, .1);
  c.quadraticCurveTo(1.85, .7, 1.45, 1.3);
  c.quadraticCurveTo(1.4, .45, .95, .2);
  c.bezierCurveTo(.55, -.05, .25, .25, .2, .6);
  c.closePath(); c.fill();
  c.restore();
}
function garra(c, x, y, ang, r) {
  dedo_(c, x, y, ang, r);
  dedo_(c, x - Math.cos(ang) * r * .35 + Math.sin(ang) * r * .1, y - Math.sin(ang) * r * .35 - Math.cos(ang) * r * .1, ang - .55, r * .62);
  dedo_(c, x + Math.cos(ang) * r * .75 + -Math.sin(ang) * r * .45, y + Math.sin(ang) * r * .75 + Math.cos(ang) * r * .45, ang + .55, r * .55);
  for (const [a, b, g] of [[1.75, 1.55, .13], [2.15, .95, .09]]) {
    c.beginPath(); c.arc(x + (Math.cos(ang) * a - Math.sin(ang) * b) * r, y + (Math.sin(ang) * a + Math.cos(ang) * b) * r, g * r, 0, 7); c.fill();
  }
}
function crista(c, curva, n, r0, r1) {
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = bez(curva, t), b = bez(curva, Math.min(1, t + .02)), z = bez(curva, Math.max(0, t - .02));
    const ang = Math.atan2(b[1] - z[1], b[0] - z[0]);
    const r = (r0 + (r1 - r0) * t) * (i % 2 ? .75 : 1);
    garra(c, a[0] + Math.sin(ang) * r * .25, a[1] - Math.cos(ang) * r * .25, ang - .1, r);
  }
}
function caminho(c, partes) {
  c.beginPath(); c.moveTo(...partes[0][0]);
  for (const p of partes) { c.lineTo(...p[0]); c.bezierCurveTo(...p[1], ...p[2], ...p[3]); }
}
function faixas(c, forma, curvas, cores, larg) {
  c.save(); caminho(c, forma); c.lineTo(forma[forma.length - 1][3][0], 940); c.lineTo(forma[0][0][0], 940); c.closePath(); c.clip();
  c.lineCap = 'round';
  curvas.forEach((partes, i) => { c.strokeStyle = cores(i); c.lineWidth = larg(i); caminho(c, partes); c.stroke(); });
  c.restore();
}
function onda(c, forma, fundo) {
  c.fillStyle = fundo; caminho(c, forma);
  c.lineTo(forma[forma.length - 1][3][0], 940); c.lineTo(forma[0][0][0], 940); c.closePath(); c.fill();
}

// tinta.agua(n) e tinta.espuma dão as cores: as do tema, ou o código que a simulação lê
function pinta(c, tinta, q) {
  c.save(); c.translate(q.ox, q.oy); c.scale(q.s, q.s);
  const sorte = sorteio(1831);

  // vagalhão do fundo, à direita
  const longe = [[[640, 790], [860, 760], [1010, 690], [1130, 720]], [[1130, 720], [1270, 750], [1330, 500], [1500, 490]], [[1500, 490], [1590, 485], [1640, 560], [1700, 600]]];
  onda(c, longe, tinta.agua(1));
  faixas(c, longe, [1, 2, 3, 4].map(k => [[[900, 760 + k * 34], [1080, 700 + k * 40], [1320, 500 + k * 52], [1500, 490 + k * 44]], [[1500, 490 + k * 44], [1590, 485 + k * 44], [1650, 560 + k * 40], [1720, 620 + k * 40]]]), i => tinta.agua([3, 2, 0, 2][i]), () => 15);
  c.fillStyle = tinta.espuma;
  crista(c, [[1340, 560], [1400, 480], [1500, 455], [1610, 525]], 6, 18, 34);

  // a grande onda
  const grande = [
    [[-80, 560], [40, 400], [200, 120], [470, 130]],
    [[470, 130], [650, 135], [790, 215], [815, 350]],
    [[815, 350], [745, 270], [590, 245], [500, 335]],
    [[500, 335], [405, 440], [430, 610], [580, 705]],
    [[580, 705], [720, 790], [880, 800], [1060, 770]]];
  onda(c, grande, tinta.agua(1));
  const listras = [];
  for (let k = 0; k < 9; k++) listras.push([
    [[-80, 590 + k * 46], [50 + k * 26, 430 + k * 48], [210 + k * 17, 155 + k * 50], [470, 160 + k * 30]],
    [[470, 160 + k * 30], [610, 165 + k * 30], [700 - k * 14, 225 + k * 24], [722 - k * 18, 285 + k * 24]]]);
  faixas(c, grande, listras, i => tinta.agua([3, 0, 2, 4, 0, 3, 1, 2, 0][i]), i => [19, 24, 14, 10, 28, 12, 20, 16, 30][i]);
  faixas(c, grande, [0, 1, 2].map(k => [[[455 - k * 42, 345 + k * 14], [360 - k * 50, 470], [420 - k * 56, 660], [640 - k * 70, 760 + k * 22]]]), i => tinta.agua([3, 2, 4][i]), i => [14, 20, 9][i]);

  // espuma da crista: a massa branca e as garras
  c.fillStyle = tinta.espuma;
  c.beginPath(); c.moveTo(205, 245);
  c.bezierCurveTo(285, 150, 370, 125, 470, 128);
  c.bezierCurveTo(655, 132, 800, 222, 818, 355);
  c.bezierCurveTo(775, 310, 745, 290, 716, 286);
  c.bezierCurveTo(690, 225, 610, 200, 545, 215);
  c.bezierCurveTo(515, 185, 470, 200, 455, 222);
  c.bezierCurveTo(430, 190, 370, 200, 350, 232);
  c.bezierCurveTo(325, 205, 270, 210, 205, 245);
  c.fill();
  crista(c, [[250, 205], [330, 130], [400, 112], [500, 126]], 5, 14, 30);
  crista(c, [[545, 132], [690, 150], [800, 235], [818, 345]], 5, 40, 28);
  crista(c, [[765, 300], [710, 262], [620, 232], [540, 270]], 5, 22, 13);
  // veios azuis na espuma, no sentido da queda
  c.strokeStyle = tinta.agua(3); c.lineWidth = 7; c.lineCap = 'round';
  for (const [a, b, d, e] of [[300, 205, 385, 150], [390, 188, 500, 160], [500, 178, 640, 185], [610, 205, 735, 262]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo((a + d) / 2, Math.min(b, e) - 14, d, e); c.stroke(); }

  // borrifo, como neve
  c.fillStyle = tinta.espuma;
  for (let i = 0; i < 110; i++) {
    const a = sorte(), x = 600 + 260 * sorte(), y = 230 + 370 * a * a + (x - 600) * .2;
    c.beginPath(); c.arc(x, y, 1.6 + 4.6 * sorte() * sorte(), 0, 7); c.fill();
  }

  // a onda da frente, que repete o monte
  const frente = [[[-80, 800], [90, 690], [180, 790], [330, 770]], [[330, 770], [470, 750], [540, 610], [650, 600]], [[650, 600], [720, 595], [760, 700], [880, 760]], [[880, 760], [1000, 815], [1100, 790], [1220, 830]], [[1220, 830], [1380, 880], [1530, 760], [1700, 790]]];
  onda(c, frente, tinta.agua(0));
  faixas(c, frente, [0, 1, 2, 3, 4].map(k => [
    [[330 - k * 62, 790 + k * 30], [480 - k * 46, 760 + k * 26], [560 - k * 12, 636 + k * 38], [650, 628 + k * 36]],
    [[650, 628 + k * 36], [720, 625 + k * 36], [775 + k * 24, 720 + k * 30], [900 + k * 50, 780 + k * 28]]]), i => tinta.agua([3, 1, 2, 1, 3][i]), i => [15, 20, 11, 22, 13][i]);
  faixas(c, frente, [0, 1, 2].map(k => [[[940, 828 + k * 34], [1100, 800 + k * 34], [1200, 848 + k * 34], [1330, 862 + k * 30]], [[1330, 862 + k * 30], [1470, 874 + k * 30], [1560, 790 + k * 40], [1720, 815 + k * 40]]]), i => tinta.agua([2, 1, 3][i]), () => 14);
  c.fillStyle = tinta.espuma;
  c.beginPath(); c.moveTo(540, 660); c.bezierCurveTo(580, 610, 610, 598, 650, 597); c.bezierCurveTo(705, 598, 735, 650, 768, 690);
  c.bezierCurveTo(735, 672, 722, 690, 708, 668); c.bezierCurveTo(685, 690, 668, 650, 645, 672); c.bezierCurveTo(628, 645, 596, 680, 540, 660); c.fill();
  crista(c, [[556, 642], [600, 590], [700, 575], [765, 690]], 5, 14, 25);
  c.restore();
}

// o céu parado: a faixa escura do horizonte e o monte com neve, pequeno, no vão da onda
function pintaCeu(c, w, h, q) {
  c.fillStyle = CEU; c.fillRect(0, 0, w, h);
  c.save(); c.translate(q.ox, q.oy); c.scale(q.s, q.s);
  const g = c.createLinearGradient(0, 380, 0, 780);
  g.addColorStop(0, 'rgba(31,31,40,0)'); g.addColorStop(1, '#2a2a37');
  c.fillStyle = g; c.fillRect(-2000, 380, 6000, 700);
  // em tela em pé o monte fica no oco da onda, onde ainda aparece
  if (w < h) c.translate(-400, -105);
  c.fillStyle = '#363646';
  c.beginPath(); c.moveTo(880, 790); c.quadraticCurveTo(1040, 720, 1092, 612); c.lineTo(1122, 610); c.quadraticCurveTo(1180, 720, 1360, 790); c.fill();
  c.fillStyle = PAPEL;
  c.beginPath(); c.moveTo(1063, 667); c.quadraticCurveTo(1080, 640, 1092, 612); c.lineTo(1122, 610); c.quadraticCurveTo(1136, 638, 1158, 672);
  c.lineTo(1137, 660); c.lineTo(1127, 678); c.lineTo(1109, 655); c.lineTo(1094, 674); c.lineTo(1085, 658); c.closePath(); c.fill();
  c.restore();
}

/* ---- sem WebGL2: o desenho parado ---- */
function desenho() {
  const nova = tela.cloneNode(false);
  tela.replaceWith(nova); tela = nova;
  const faz = () => {
    const d = Math.min(devicePixelRatio || 1, 2), w = tela.width = Math.round(tela.clientWidth * d), h = tela.height = Math.round(tela.clientHeight * d);
    const c = tela.getContext('2d'), q = enquadra(w, h);
    pintaCeu(c, w, h, q);
    pinta(c, { agua: n => AGUA[n], espuma: PAPEL }, q);
  };
  faz(); addEventListener('resize', faz);
  tela.dataset.modo = 'desenho';
}

/* ---- a simulação ---- */
const gl = tela.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
if (!gl || !gl.getExtension('EXT_color_buffer_float')) { desenho(); return; }

const VERTICE = `#version 300 es
out vec2 uv;
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); uv=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
function programa(corpo) {
  const p = gl.createProgram();
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;\nprecision highp sampler2D;\nin vec2 uv;\nout vec4 cor;\n' + corpo]]) {
    const s = gl.createShader(tipo); gl.shaderSource(s, fonte); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const onde = {};
  return { usa(v) {
    gl.useProgram(p);
    let unidade = 0;
    for (const k in v) {
      const l = onde[k] ??= gl.getUniformLocation(p, k), x = v[k];
      if (x && x.tex) { gl.activeTexture(gl.TEXTURE0 + unidade); gl.bindTexture(gl.TEXTURE_2D, x.tex); gl.uniform1i(l, unidade++); }
      else if (Array.isArray(x)) gl['uniform' + x.length + 'fv'](l, x);
      else gl.uniform1f(l, x);
    }
  } };
}

let P;
try {
  P = {
    // leva o que há em "campo" com a velocidade (em uv por segundo)
    leva: programa(`uniform sampler2D vel, campo; uniform float dt, resta;
void main(){ cor = texture(campo, uv - dt*texture(vel,uv).xy) * resta; }`),
    // a tinta anda com a água e volta devagar ao desenho, que respira
    tinta: programa(`uniform sampler2D vel, campo, alvo; uniform float dt, volta, t;
void main(){
  vec2 balanco = vec2(sin(t*.8 + uv.y*9.), sin(t*1.1 + uv.x*11.)) * vec2(.0035,.0055) * (1.-uv.y*.5);
  cor = mix(texture(campo, uv - dt*texture(vel,uv).xy), texture(alvo, uv + balanco), volta);
}`),
    // o mar empurra sozinho: um rolo dentro da crista e um vaivém embaixo; o ponteiro empurra onde passa
    forca: programa(`uniform sampler2D vel; uniform float dt, t, aspecto, raio; uniform vec2 rolo, ponto, puxao;
void main(){
  vec2 v = texture(vel,uv).xy, p = vec2(aspecto,1.);
  vec2 d = (uv-rolo)*p;
  float forte = min(1., aspecto/1.5); // em tela estreita o mesmo empurrão rasgava a onda
  v += dt * vec2(-d.y, d.x) * -1.5 * forte * exp(-dot(d,d)/.03) * (.65+.35*sin(t*.9));
  float baixo = smoothstep(.55,0.,uv.y);
  v += dt * forte * baixo * vec2(.11*sin(t*.7 + uv.x*9. + uv.y*5.), .09*sin(t*1.3 + uv.x*17.));
  vec2 e = (uv-ponto)*p;
  v += puxao * exp(-dot(e,e)/raio);
  cor = vec4(v,0.,1.);
}`),
    giro: programa(`uniform sampler2D vel; uniform vec2 px;
void main(){ cor = vec4(.5*((texture(vel,uv+vec2(px.x,0)).y - texture(vel,uv-vec2(px.x,0)).y) - (texture(vel,uv+vec2(0,px.y)).x - texture(vel,uv-vec2(0,px.y)).x))); }`),
    vortice: programa(`uniform sampler2D vel, giro; uniform vec2 px; uniform float dt;
void main(){
  float l=texture(giro,uv-vec2(px.x,0)).x, r=texture(giro,uv+vec2(px.x,0)).x, b=texture(giro,uv-vec2(0,px.y)).x, a=texture(giro,uv+vec2(0,px.y)).x, c=texture(giro,uv).x;
  vec2 f = .5*vec2(abs(a)-abs(b), abs(l)-abs(r)); f /= length(f)+1e-5;
  cor = vec4(texture(vel,uv).xy + f * c * dt * 14., 0., 1.);
}`),
    diverge: programa(`uniform sampler2D vel; uniform vec2 px;
void main(){ cor = vec4(.5*(texture(vel,uv+vec2(px.x,0)).x/px.x - texture(vel,uv-vec2(px.x,0)).x/px.x + texture(vel,uv+vec2(0,px.y)).y/px.y - texture(vel,uv-vec2(0,px.y)).y/px.y)); }`),
    // pressão por Jacobi, em unidades de célula
    pressao: programa(`uniform sampler2D p, div; uniform vec2 px;
void main(){ cor = vec4((texture(p,uv-vec2(px.x,0)).x + texture(p,uv+vec2(px.x,0)).x + texture(p,uv-vec2(0,px.y)).x + texture(p,uv+vec2(0,px.y)).x - texture(div,uv).x) * .25); }`),
    projeta: programa(`uniform sampler2D vel, p; uniform vec2 px;
void main(){ vec2 g = .5*vec2(texture(p,uv+vec2(px.x,0)).x - texture(p,uv-vec2(px.x,0)).x, texture(p,uv+vec2(0,px.y)).x - texture(p,uv-vec2(0,px.y)).x);
  cor = vec4(texture(vel,uv).xy - g*px, 0., 1.); }`),
    // a gravura: cores chapadas, traço de tinta nas bordas e grão de papel
    mostra: programa(`uniform sampler2D tinta, ceu, alvo, vel; uniform float t; uniform vec3 a0, a1, a2, a3, a4, papel, traco;
float grao(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float degrau(float v, float corte){ float f = max(fwidth(v)*.75, .012); return smoothstep(corte-f, corte+f, v); }
void main(){
  vec4 d = texture(tinta, uv);
  // água quieta mostra o traço firme do desenho (garras e borrifo); água mexida, a tinta que corre
  vec2 v = texture(vel,uv).xy;
  vec2 balanco = vec2(sin(t*.8 + uv.y*9.), sin(t*1.1 + uv.x*11.)) * vec2(.0035,.0055) * (1.-uv.y*.5);
  vec4 firme = texture(alvo, uv + balanco - v*.12);
  float mexida = smoothstep(.03,.22,length(v));
  d.g = mix(firme.g, d.g, mexida*.45);
  d.r = mix(max(firme.r, firme.g), d.r, max(mexida, .4));
  d.b = mix(d.b, firme.b, .55*(1.-mexida));
  float n = d.b*4.;
  vec3 c = a0;
  c = mix(c,a1,degrau(n,.5)); c = mix(c,a2,degrau(n,1.5)); c = mix(c,a3,degrau(n,2.5)); c = mix(c,a4,degrau(n,3.5));
  float risco = min(min(abs(n-.5),abs(n-1.5)), min(abs(n-2.5),abs(n-3.5)));
  c = mix(c, traco, (1.-smoothstep(0., fwidth(n)*1.2+.02, risco))*.35);
  float agua = degrau(d.r,.5), espuma = degrau(d.g,.5);
  vec3 branco = mix(papel, a4, .28*smoothstep(.93,.55,d.g));
  c = mix(c, branco, espuma);
  c = mix(c, traco, (1.-smoothstep(.04,.3,abs(d.g-.46)))*.8*step(.5,d.r));
  c = mix(c, a4, (1.-smoothstep(.08,.36,abs(d.r-.5)))*.55*(1.-espuma));
  vec3 fim = mix(texture(ceu,uv).rgb, c, agua);
  vec2 g = floor(gl_FragCoord.xy*.7);
  fim += (grao(g)-.5)*.045;
  cor = vec4(fim,1.);
}`),
  };
} catch (e) { console.warn(e); desenho(); return; }

gl.bindVertexArray(gl.createVertexArray());
let feitos = [];
function alvoDe(w, h, interno, formato, tipo, fonte) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  if (fonte) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, interno, formato, tipo, fonte); feitos.push({ tex }); return { tex }; }
  gl.texImage2D(gl.TEXTURE_2D, 0, interno, w, h, 0, formato, tipo, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const r = { tex, fbo, w, h };
  feitos.push(r);
  return r;
}
const par = (...a) => { let x = alvoDe(...a), y = alvoDe(...a); return { get le() { return x; }, get grava() { return y; }, troca() { [x, y] = [y, x]; } }; };
function desenhaEm(alvo, prog, v) {
  prog.usa(v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, alvo ? alvo.fbo : null);
  gl.viewport(0, 0, alvo ? alvo.w : gl.drawingBufferWidth, alvo ? alvo.h : gl.drawingBufferHeight);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

let vel, pre, gir, dvg, tinta, alvo, ceu, px, rolo, aspecto, medida = [0, 0];
function monta() {
  const w = tela.clientWidth, h = tela.clientHeight;
  if (!w || !h) return;
  medida = [w, h];
  for (const f of feitos) { gl.deleteTexture(f.tex); if (f.fbo) gl.deleteFramebuffer(f.fbo); }
  feitos = [];
  const d = Math.min(devicePixelRatio || 1, 1.5, 1920 / w);
  tela.width = Math.round(w * d); tela.height = Math.round(h * d);
  aspecto = w / h;
  // grade baixa de propósito: a placa de vídeo é de mais gente
  const sh = Math.round(Math.min(144, Math.max(96, 144 / Math.sqrt(aspecto)))), sw = Math.round(Math.min(256, sh * aspecto));
  const tw = Math.min(1280, tela.width), th = Math.round(tw / aspecto);
  px = [1 / sw, 1 / sh];
  vel = par(sw, sh, gl.RG16F, gl.RG, gl.HALF_FLOAT);
  pre = par(sw, sh, gl.R16F, gl.RED, gl.HALF_FLOAT);
  gir = alvoDe(sw, sh, gl.R16F, gl.RED, gl.HALF_FLOAT);
  dvg = alvoDe(sw, sh, gl.R16F, gl.RED, gl.HALF_FLOAT);
  tinta = par(tw, th, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);

  const folha = document.createElement('canvas');
  folha.width = tw; folha.height = th;
  const c = folha.getContext('2d'), q = enquadra(tw, th);
  c.fillStyle = 'rgb(0,0,100)'; c.fillRect(0, 0, tw, th);
  pinta(c, { agua: n => `rgb(255,0,${n * 63})`, espuma: 'rgb(255,255,200)' }, q);
  alvo = alvoDe(0, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folha);
  pintaCeu(c, tw, th, q);
  ceu = alvoDe(0, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, folha);
  rolo = [(q.ox + 620 * q.s) / tw, 1 - (q.oy + 340 * q.s) / th];
  desenhaEm(tinta.le, P.tinta, { vel: vel.le, campo: alvo, alvo, dt: 0, volta: 1, t: 0 });
}

const dedo = { ponto: [0, 0], puxao: [0, 0], antes: null };
function move(e) {
  const r = tela.getBoundingClientRect();
  const p = [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  if (dedo.antes && e.type === 'pointermove') {
    dedo.ponto = p;
    dedo.puxao = [dedo.puxao[0] + (p[0] - dedo.antes[0]) * 9, dedo.puxao[1] + (p[1] - dedo.antes[1]) * 9].map(x => Math.max(-.9, Math.min(.9, x)));
  } else if (e.type === 'pointerdown') { dedo.ponto = p; dedo.puxao = [.18, -.3]; }
  dedo.antes = p;
}
for (const n of ['pointermove', 'pointerdown']) palco.addEventListener(n, move, { passive: true });
for (const n of ['pointerleave', 'pointercancel', 'pointerup']) palco.addEventListener(n, () => dedo.antes = null, { passive: true });

let t = 0, quadros = 0;
function passo(dt) {
  t += dt;
  desenhaEm(vel.grava, P.forca, { vel: vel.le, dt, t, aspecto, rolo, ponto: dedo.ponto, puxao: dedo.puxao, raio: .0035 }); vel.troca();
  dedo.puxao = [0, 0];
  desenhaEm(gir, P.giro, { vel: vel.le, px });
  desenhaEm(vel.grava, P.vortice, { vel: vel.le, giro: gir, px, dt }); vel.troca();
  desenhaEm(dvg, P.diverge, { vel: vel.le, px: px });
  // a divergência sai em 1/s; na conta da pressão entra em células
  for (let i = 0; i < 18; i++) { desenhaEm(pre.grava, P.pressao, { p: pre.le, div: dvg, px }); pre.troca(); }
  desenhaEm(vel.grava, P.projeta, { vel: vel.le, p: pre.le, px }); vel.troca();
  desenhaEm(vel.grava, P.leva, { vel: vel.le, campo: vel.le, dt, resta: Math.exp(-dt * .9) }); vel.troca();
  desenhaEm(tinta.grava, P.tinta, { vel: vel.le, campo: tinta.le, alvo, dt, volta: 1 - Math.exp(-dt * 1.5), t }); tinta.troca();
}
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function mostra() {
  desenhaEm(null, P.mostra, { tinta: tinta.le, ceu, alvo, vel: vel.le, t, a0: rgb(AGUA[0]), a1: rgb(AGUA[1]), a2: rgb(AGUA[2]), a3: rgb(AGUA[3]), a4: rgb(AGUA[4]), papel: rgb(PAPEL), traco: rgb(CEU) });
  tela.dataset.quadros = ++quadros;
}

let pedido = 0, ultimo = 0, visivel = true;
function quadro(agora) {
  pedido = requestAnimationFrame(quadro);
  const d = agora - ultimo;
  if (d < 15.5) return; // no máximo 60 quadros, em monitor de qualquer ritmo
  ultimo = agora;
  passo(Math.min(d, 33) / 1000);
  mostra();
}
function acerta() {
  const anda = visivel && !document.hidden && !calma.matches;
  if (anda && !pedido) pedido = requestAnimationFrame(quadro);
  if (!anda && pedido) { cancelAnimationFrame(pedido); pedido = 0; }
  tela.dataset.modo = calma.matches ? 'parada' : anda ? 'agua' : 'pausa';
}

monta();
// a água começa já em movimento
if (!calma.matches) for (let i = 0; i < 90; i++) passo(1 / 60);
mostra();
new IntersectionObserver(e => { visivel = e[e.length - 1].isIntersecting; acerta(); }).observe(palco);
document.addEventListener('visibilitychange', acerta);
calma.addEventListener('change', () => { monta(); mostra(); acerta(); });
let espera;
addEventListener('resize', () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    // no celular a barra do navegador encolhe a tela a toda hora; só refaz se mudou de verdade
    if (tela.clientWidth === medida[0] && Math.abs(tela.clientHeight - medida[1]) < 90) return;
    monta(); mostra();
  }, 200);
});
tela.addEventListener('webglcontextlost', () => { cancelAnimationFrame(pedido); desenho(); });
acerta();
})();
