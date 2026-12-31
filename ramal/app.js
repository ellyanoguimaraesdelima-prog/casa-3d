// Eliano e Janaína (pasta ramal): ligação de voz, vídeo e mensagem entre aparelhos que usam o mesmo código.
// A voz e o vídeo vão direto de um aparelho ao outro (WebRTC). Os servidores públicos
// abaixo só entregam os avisos ("está tocando") e as mensagens, sempre criptografados com o código.
{
const $ = i => document.getElementById(i);
const SERV = window.RAMAL_SERV || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const ICE = window.RAMAL_ICE || [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const ALF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const guarda = { le(k, d) { try { return JSON.parse(localStorage.getItem('ramal-' + k)) ?? d } catch (e) { return d } }, poe(k, v) { try { localStorage.setItem('ramal-' + k, JSON.stringify(v)) } catch (e) { } }, tira(k) { try { localStorage.removeItem('ramal-' + k) } catch (e) { } } };
const sorte = n => { let s = ''; while (s.length < n) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 248) s += ALF[b % ALF.length] } return s };
const I = { tel: 'M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z', cam: 'M3 7h11v10H3zM14 11l7-4v10l-7-4', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3', gira: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', cel: 'M7 2h10v20H7zM11 18.500h2', pc: 'M3 4h18v12H3zM8 20h8M12 16v4', grupo: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.500 0 0 0 0 7zM2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M18.500 8v6M15.500 11h6', hd: 'M4 7h10M18 7h2M4 12h2M10 12h10M4 17h8M16 17h4M14 5v4M6 10v4M12 15v4', tela: 'M3 4h18v12H3zM8 20h8M12 13V7.500M9.500 10L12 7.500 14.500 10', x: 'M4 14c5-5 11-5 16 0l-2.500 3-3.500-1.500v-3h-4v3L6.500 17z' };
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
let avT; const aviso = t => { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(avT); avT = setTimeout(() => $('aviso').hidden = true, 4500) };
const movel = /iPhone|iPad|Android/i.test(navigator.userAgent), tipo = movel ? 'cel' : 'pc';
const EU = guarda.le('id') || sorte(12); guarda.poe('id', EU);
$('lvoz').innerHTML = svg('tel'); $('lvid').innerHTML = svg('cam');
let nome = guarda.le('nome', movel ? 'Celular' : 'Computador'), pronto = false; $('nome').value = nome;
// cada contato tem um segredo só dele: quem entra por um não enxerga os outros
const LG = guarda.le('ligs') || (guarda.le('codigo') ? [{ s: guarda.le('codigo') }] : []), porCanal = new Map();

// ---------- cliente MQTT mínimo ----------
class Fio {
  constructor(url, topicos, chegou, mudou) { Object.assign(this, { url, topicos: new Set(topicos), chegou, mudou, ok: false, esp: 1500, fim: false }); this.abre() }
  assina(t) { this.topicos.add(t); if (this.ok) this.pac(0x82, [0, 1, ...Fio.txt(t), 0]) }
  reabre() { const w = this.w; this.w = null; this.ok = false; clearTimeout(this.tm); this.esp = 1500; try { w?.close() } catch (e) { } this.abre() }
  larga(t) { this.topicos.delete(t); if (this.ok) this.pac(0xA2, [0, 1, ...Fio.txt(t)]) }
  para() { this.fim = true; this.ok = false; clearInterval(this.bate); clearTimeout(this.tm); const w = this.w; this.w = null; setTimeout(() => w?.close(), 300) }
  static txt(t) { const b = new TextEncoder().encode(t); return [b.length >> 8, b.length & 255, ...b] }
  abre() {
    if (this.fim) return; let w; try { w = new WebSocket(this.url, 'mqtt') } catch (e) { return this.refaz() } this.w = w; w.binaryType = 'arraybuffer'; let sobra = new Uint8Array(0);
    const s = Fio.txt;
    w.onopen = () => this.pac(0x10, [...s('MQTT'), 4, 2, 0, 150, ...s('ramal' + sorte(14))]);
    w.onmessage = e => { this.vivo = Date.now(); const n = new Uint8Array(e.data), b = new Uint8Array(sobra.length + n.length); b.set(sobra); b.set(n, sobra.length); let i = 0;
      while (i + 1 < b.length) { let l = 0, m = 1, k = i + 1, c; do { if (k >= b.length) { l = -1; break } c = b[k++]; l += (c & 127) * m; m *= 128 } while (c & 128); if (l < 0 || k + l > b.length) break; const t = b[i] >> 4, d = b.subarray(k, k + l); i = k + l;
        if (t === 2) { if (d[1]) { w.close(); break } this.pac(0x82, [0, 1, ...[...this.topicos].flatMap(t => [...s(t), 0])]) } else if (t === 9) { if (this.ok) continue; this.ok = true; this.esp = 1500; this.mudou() } else if (t === 3) { const q = 2 + (d[0] << 8 | d[1]); this.chegou(d.slice(q), new TextDecoder().decode(d.slice(2, q))) } } sobra = b.slice(i) };
    w.onclose = () => { if (this.w !== w) return; this.ok = false; this.mudou(); this.refaz() };
    clearInterval(this.bate); this.vivo = Date.now(); this.bate = setInterval(() => { if (Date.now() - this.vivo > 60000) w.close(); else if (this.ok) this.pac(0xC0, []) }, 22000)
  }
  refaz() { clearTimeout(this.tm); this.tm = setTimeout(() => this.abre(), this.esp); this.esp = Math.min(30000, this.esp * 1.8) }
  pac(t, c) { const l = []; let n = c.length; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; l.push(b) } while (n); if (this.w?.readyState === 1) { const o = new Uint8Array(1 + l.length + c.length); o[0] = t; o.set(l, 1); o.set(c, 1 + l.length); this.w.send(o) } }
  manda(d, topico) { if (!this.ok) return; const t = new TextEncoder().encode(topico), c = new Uint8Array(2 + t.length + d.length); c.set([t.length >> 8, t.length & 255]); c.set(t, 2); c.set(d, 2 + t.length); this.pac(0x30, c) }
}
let fios = []; const vistos = new Set(); let caixa = Promise.resolve();
async function deriva(c, sal) {
  const m = await crypto.subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 250000 }, m, 512));
  return { chave: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), canal: 'ramal/v1/' + [...b.slice(32, 52)].map(x => x.toString(16).padStart(2, '0')).join('') }
}
const fecha = async (k, o) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(JSON.stringify(o)))), d = new Uint8Array(12 + c.length); d.set(iv); d.set(c, 12); return d };
const abreCx = async (k, d) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, k, d.slice(12))));
async function manda(t, para, m = {}, so) { const o = { ...m, t, para, de: EU, id: m.id || sorte(16), ts: Date.now() }, v = [...porCanal.values()].filter(l => so ? l === so : !para || l.s === AP[para]?.l); for (const l of v) { const d = await fecha(l.chave, o); for (const f of fios) f.manda(d, l.canal) } }
async function poeLig(s) { const l = { s, ...await deriva(s, 'ramal-v1') }; porCanal.set(l.canal, l); for (const f of fios) f.assina(l.canal); return l }
async function novaLig(s) { LG.push({ s, novo: 1 }); guarda.poe('ligs', LG); const l = await poeLig(s); for (const t of [500, 2500]) setTimeout(() => oi(true, l), t) }
function chegou(d, onde) { caixa = caixa.then(async () => { const lk = porCanal.get(onde); if (!lk) return chegouNumero(d, onde).catch(() => { }); let o; try { o = await abreCx(lk.chave, d) } catch (e) { return }
  const k = o.t + o.id; if (o.de === EU || typeof o.de !== 'string' || o.para && o.para !== EU || vistos.has(k)) return; vistos.add(k); if (vistos.size > 3000) vistos.delete(vistos.values().next().value);
  if (o.t !== 'msg' && Math.abs(Date.now() - o.ts) > 600000) return; try { await trata(o, lk) } catch (e) { console.warn('ramal', e) } }) }

// ---------- aparelhos e mensagens ----------
const AP = guarda.le('aparelhos', {}), MS = guarda.le('mensagens', {}); for (const a of Object.values(AP)) { a.visto = 0; a.l = a.l || LG[0]?.s } let aberto = null;
const online = a => a && Date.now() - a.visto < 75000;
const oi = (r, so) => manda('oi', null, { nome, tipo, r: r ? 1 : 0 }, so);
const hora = t => new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
function anota(q, m) { (MS[q] = MS[q] || []).push(m); if (MS[q].length > 300) MS[q].shift(); guarda.poe('mensagens', MS); if (q === aberto) conversa() }
async function trata(o, lk) {
  let a = AP[o.de]; const g = LG.find(x => x.s === lk.s); if (!g) return;
  // um contato não pode se passar por outro: cada aparelho só vale pelo segredo dele
  if (a && !(a.k || [a.l]).includes(lk.s)) { if (o.t !== 'oi' || !g.novo) return; a.k = [...(a.k || [a.l]), lk.s].slice(-6); a.l = lk.s }
  if (o.t === 'oi') { const antes = online(a); if (!a) a = AP[o.de] = { novas: 0, l: lk.s }; if (g.novo) { delete g.novo; guarda.poe('ligs', LG); aviso(String(o.nome || 'Aparelho').slice(0, 24) + ' conectado'); if (Date.now() - irPara < 15000 && !lig) { irPara = 0; setTimeout(() => AP[o.de] && abre(o.de), 0) } } a.nome = String(o.nome || 'Aparelho').slice(0, 24); a.tipo = o.tipo === 'cel' ? 'cel' : 'pc'; a.visto = Date.now(); if (!antes || o.r) guarda.poe('aparelhos', AP); if (!antes || o.r) { if (o.r) oi(false, lk); for (const m of MS[o.de] || []) if (m.eu && !m.ok && !m.av) manda('msg', o.de, { id: m.id, x: m.x, em: m.em }) } if (!aberto && innerWidth > 720) abre(o.de); lista(); return }
  if (!a) return; if (o.t !== 'tchau') a.visto = Date.now();
  if (o.t === 'tchau') { a.visto = 0; lista(); setTimeout(() => oi(true, lk), 800); return } // pode haver outra janela aberta lá: pergunta de novo
  if (o.t === 'msg') { manda('ok', o.de, { m: o.id }); if ((MS[o.de] || []).some(m => m.id === o.id)) return; anota(o.de, { id: o.id, x: String(o.x).slice(0, 2000), em: Number(o.em) || Date.now() }); if (aberto !== o.de || document.hidden) { a.novas = (a.novas || 0) + 1; notifica(a.nome, String(o.x).slice(0, 120)); bip() } lista(); return }
  if (o.t === 'ok') { const m = (MS[o.de] || []).find(m => m.id === o.m); if (m) { m.ok = 1; guarda.poe('mensagens', MS); if (aberto === o.de) conversa() } return }
  // ligação
  if (o.t === 'liga') { if (lig) { if (lig.c === o.c && lig.ps.has(o.de)) return; return manda('ocupado', o.de, { c: o.c }) } const p = peer(o.de, a.nome, a.tipo); p.est = 'chega'; p.sdp = o.sdp; lig = { c: o.c, est: 'chega', video: !!o.video, com: (Array.isArray(o.com) ? o.com : []).map(x => String(x).slice(0, 24)).slice(0, 5), ps: new Map([[o.de, p]]), cam: false }; lig.tm = setTimeout(() => acaba('Ligação perdida', false), 45000); toque(true); notifica(a.nome, o.video ? 'Chamada de vídeo. Clique para atender.' : 'Está ligando. Clique para atender.', true); tela(); return }
  if (!lig || o.c !== lig.c) return; const p = lig.ps.get(o.de); if (p) await recebe(p, o)
}
let jaLista = '';
function lista() { $('lado').classList.toggle('so', !Object.keys(AP).length); if (aberto) { const a = AP[aberto]; $('cn').textContent = a.nome; $('cs').textContent = online(a) ? 'Disponível' : 'Sem conexão com esse aparelho agora' } const j = JSON.stringify([aberto, Object.entries(AP).map(([i, a]) => [i, a.nome, a.tipo, a.novas, online(a)])]); if (j === jaLista) return; jaLista = j; const l = $('lista'), v = Object.entries(AP).sort((a, b) => online(b[1]) - online(a[1])); l.replaceChildren(...v.map(([id, a]) => { const b = document.createElement('button'), on = online(a); b.className = on ? 'on' : ''; b.setAttribute('aria-pressed', id === aberto); b.innerHTML = `<span class="cara">${svg(a.tipo === 'cel' ? 'cel' : 'pc')}</span><span><b></b><small></small></span>`; b.querySelector('b').textContent = a.nome; b.querySelector('small').textContent = on ? 'Disponível' : 'Sem conexão agora'; if (a.novas) { const e = document.createElement('em'); e.textContent = a.novas; b.append(e) } b.onclick = () => abre(id); return b })); if (!v.length) { const p = document.createElement('p'); p.textContent = 'Nenhum aparelho ainda. '; l.append(p) } }
function abre(id) { aberto = id; AP[id].novas = 0; guarda.poe('aparelhos', AP); $('casa').classList.add('aberta'); $('vazio').hidden = true; $('msgs').hidden = $('envia').hidden = false; document.querySelector('#conversa header').hidden = false; lista(); conversa() }
function conversa() { const c = $('msgs'); c.replaceChildren(...(MS[aberto] || []).map(m => { const d = document.createElement('div'); d.className = m.av ? 'av' : m.eu ? 'eu' : ''; d.textContent = m.x; const s = document.createElement('small'); s.textContent = hora(m.em) + (m.eu && !m.av ? m.ok ? ', entregue' : ', esperando' : ''); d.append(s); return d })); c.scrollTop = c.scrollHeight }
const fechaConversa = () => { aberto = null; $('casa').classList.remove('aberta'); $('vazio').hidden = false; $('msgs').hidden = $('envia').hidden = true; document.querySelector('#conversa header').hidden = true; lista() };
$('volta').onclick = fechaConversa;
$('envia').onsubmit = e => { e.preventDefault(); const x = $('txt').value.trim(); if (!x) return; $('txt').value = ''; const m = { id: sorte(16), x, em: Date.now(), eu: 1 }; anota(aberto, m); manda('msg', aberto, { id: m.id, x, em: m.em }) };

// ---------- toque ----------
let som, tk; const acorda = () => { som = som || new (window.AudioContext || window.webkitAudioContext)(); return som.resume().catch(() => { }).then(verSom) }, verSom = () => $('som').hidden = !!som && som.state === 'running';
const nota = (f, t, d, v = .16) => { const o = som.createOscillator(), g = som.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v, t + d - .04); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g).connect(som.destination); o.start(t); o.stop(t + d) };
const bip = () => { if (som?.state === 'running') { nota(880, som.currentTime, .12); nota(1175, som.currentTime + .13, .16) } };
const tit = document.title; function toque(on) { clearInterval(tk); document.title = tit; navigator.vibrate?.(0); if (!on) return tiraAviso(); const chega = lig.est === 'chega', f = () => { if (chega) { document.title = document.title === tit ? 'Ligação chegando' : tit; navigator.vibrate?.([500, 200, 500]) } if (som?.state !== 'running') return; const t = som.currentTime; if (chega) for (let i = 0; i < 8; i++) nota(i % 2 ? 784 : 988, t + i * .14, .13, .24); else nota(425, t, 1, .08) }; f(); tk = setInterval(f, chega ? 2200 : 4000) }
// aviso do sistema: aparece por cima das outras janelas quando o aplicativo está minimizado
let reg = null;
async function notifica(t, x, chamada) { try { if ((document.hidden || !document.hasFocus()) && window.Notification?.permission === 'granted') { const o = { body: x, tag: chamada ? 'chamada' : 'aviso', icon: 'logo-192.png', requireInteraction: !!chamada, renotify: true }; if (reg) await reg.showNotification(t, o); else { const n = new Notification(t, o); n.onclick = () => { focus(); n.close() } } if (chamada && lig?.est !== 'chega') tiraAviso() } } catch (e) { } }
async function tiraAviso() { try { for (const n of await reg?.getNotifications({ tag: 'chamada' }) || []) n.close() } catch (e) { } }
$('som').onclick = acorda; addEventListener('click', () => { if (!som || som.state !== 'running') acorda() });

// ---------- ligação ----------
// Cada pessoa da chamada tem uma conexão direta com cada outra. Quem entra no meio é apresentado
// por quem convidou: os recados entre dois que não são contatos passam por essa pessoa.
let lig = null, frente = true, qual = guarda.le('qual', 0); const MAX = 5; // eu e mais cinco
const peer = (id, nome, tipo, via) => ({ id, nome: String(nome || 'Alguém').slice(0, 24), tipo: tipo === 'cel' ? 'cel' : 'pc', via, est: 'chama', gelo: [], cam: false, pede: 0 });
const midia = v => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: v ? camera() : false });
const camera = () => ({ facingMode: frente ? 'user' : 'environment', width: { ideal: lig?.cheia || qual === 1080 ? 1920 : 1280 }, height: { ideal: lig?.cheia || qual === 1080 ? 1080 : 720 }, frameRate: { ideal: 30, max: 30 } });
async function abreMidia(v) { try { return await midia(v) } catch (e) { if (v) { try { const s = await midia(false); aviso('Sem câmera aqui. Vai só com a voz.'); return s } catch (_) { } } aviso(e.name === 'NotAllowedError' ? 'Libere o microfone para este site nas permissões do navegador' : 'Não achei microfone neste aparelho'); return null } }

// recados: direto pela conexão quando ela já está aberta; senão pelo servidor ou por quem apresentou
function pelo(p, o) { if (p.dc?.readyState === 'open') { try { p.dc.send(JSON.stringify(o)); return true } catch (e) { } } return false }
function fala(p, t, m = {}) { const l = lig, o = { ...m, t, c: l?.c || p.c }; if (!['oferta', 'resposta', 'atende'].includes(t) && pelo(p, o)) return; if (!p.via) return manda(t, p.id, o); const v = l?.ps.get(p.via); if (!v) return; const w = { t: 'rel', c: o.c, x: p.id, y: EU, yn: nome, yt: tipo, m: o }; if (!pelo(v, w) && !v.via) manda('rel', v.id, w) }
async function recebe(p, o) {
  const l = lig; if (!l || l.ps.get(p.id) !== p) return;
  if (o.t === 'rel') {
    if (o.x === EU) { let q = l.ps.get(o.y); if (!q && o.m?.t === 'oferta' && l.est !== 'chega' && l.ps.size < MAX) { q = peer(o.y, o.yn, o.yt, p.id); q.est = 'conecta'; l.ps.set(q.id, q); aviso(q.nome + ' está na chamada') } if (q && q.via === p.id && o.m && o.m.t !== 'rel') await recebe(q, o.m); return }
    const q = l.ps.get(o.x), y = o.y === p.id ? p : l.ps.get(o.y); if (q && y && (y === p || y.via === p.id)) { const w = { t: 'rel', c: l.c, x: o.x, y: o.y, yn: y.nome, yt: y.tipo, m: o.m }; if (!pelo(q, w) && !q.via) manda('rel', q.id, w) } return
  }
  if (o.t === 'atende' || o.t === 'resposta') {
    if (!p.pc) return; clearTimeout(p.tm); p.est = 'conecta'; if (l.est === 'chama') l.est = 'conecta'; toque(false); await p.pc.setRemoteDescription(forte(o.sdp)); await solta(p); vigia(p);
    if (o.t === 'atende') for (const q of l.ps.values()) if (q !== p && q.est !== 'chama') fala(q, 'entra', { p: { id: p.id, nome: p.nome, tipo: p.tipo } }); tela()
  } else if (o.t === 'entra') { const n = o.p; if (!n || typeof n.id !== 'string' || n.id === EU || l.ps.has(n.id) || l.ps.size >= MAX) return; const q = peer(n.id, n.nome, n.tipo, p.id); q.est = 'conecta'; l.ps.set(q.id, q); aviso(q.nome + ' entrou na chamada'); abrePc(q); prende(q, true); await q.pc.setLocalDescription(await q.pc.createOffer()); fala(q, 'oferta', { sdp: q.pc.localDescription.toJSON() }); vigia(q); tela() }
  else if (o.t === 'oferta') { if (p.pc || l.est === 'chega') return; abrePc(p); await p.pc.setRemoteDescription(forte(o.sdp)); prende(p, false); await p.pc.setLocalDescription(await p.pc.createAnswer()); fala(p, 'resposta', { sdp: p.pc.localDescription.toJSON() }); await solta(p); vigia(p); tela() }
  else if (o.t === 'gelo') { p.gelo.push(o.g); await solta(p) }
  else if (o.t === 'cam') { p.cam = !!o.on; p.mostra = !!o.tela; tela() }
  else if (o.t === 'qual') { p.pede = NIV.some(n => n[0] === o.h) ? o.h : 0; ajusta() }
  else if (o.t === 'recusa') sai(p, 'Não quis atender'); else if (o.t === 'ocupado') sai(p, 'Está em outra ligação');
  else if (o.t === 'desliga') sai(p, l.est === 'chega' ? 'Ligação perdida' : l.ps.size > 1 ? 'Saiu da chamada' : 'Ligação encerrada')
}
const vigia = p => { clearTimeout(p.tm); p.tm = setTimeout(() => { if (p.est !== 'fala') sai(p, 'Não consegui conectar', true) }, 30000) };
async function solta(p) { if (!p.pc?.remoteDescription) return; while (p.gelo.length) await p.pc.addIceCandidate(p.gelo.shift()).catch(() => { }) }
function abrePc(p) {
  const l = lig, pc = p.pc = new RTCPeerConnection({ iceServers: ICE, bundlePolicy: 'max-bundle' }), d = p.vd = document.createElement('div'); p.c = l.c; d.className = 'quadro'; d.innerHTML = `<video class="deles" autoplay playsinline muted></video><audio class="voz" autoplay></audio><span class="cara">${svg(p.tipo)}</span><b></b>`; d.querySelector('b').textContent = p.nome; $('grade').append(d); const [v, a] = d.children;
  p.dc = pc.createDataChannel('c', { negotiated: true, id: 0 }); p.dc.onmessage = e => { try { const o = JSON.parse(e.data); recebe(p, o).catch(x => console.warn('ramal', x)) } catch (x) { } };
  p.dc.onopen = () => { fala(p, 'cam', { on: !!faixa(), tela: !!l.mostra }); fala(p, 'qual', { h: qual }) };
  pc.onicecandidate = e => { if (e.candidate && lig === l) fala(p, 'gelo', { g: e.candidate.toJSON() }) };
  // a voz toca num elemento separado: junto com um vídeo ainda vazio ela ficaria esperando
  pc.ontrack = e => { const x = e.track.kind === 'video' ? v : a; x.srcObject = new MediaStream([e.track]); if (x === v) v.onloadeddata = () => { p.viu = true; tela() }; x.play().catch(() => { }) };
  pc.onconnectionstatechange = () => { if (lig !== l || l.ps.get(p.id) !== p) return; const s = pc.connectionState; clearTimeout(p.cai);
    if (s === 'connected') { p.est = l.est = 'fala'; p.ini = p.ini || Date.now(); l.ini = l.ini || Date.now(); clearTimeout(p.tm); clearTimeout(l.tm); ajusta(); tela() } else if (s === 'failed') sai(p, p.ini ? 'A ligação caiu' : 'As duas redes não deixaram conectar direto. Tente trocar uma delas, do Wi-Fi para o 4G', true); else if (s === 'disconnected') { p.est = 'conecta'; tela(); p.cai = setTimeout(() => sai(p, 'A ligação caiu', true), 15000) } }
}
const faixa = () => lig?.mostra || lig?.s?.getVideoTracks()[0] || null;
// o canal de vídeo existe sempre; ligar a câmera no meio só troca a faixa
function prende(p, criou) { const l = lig, a = l.s?.getAudioTracks()[0] || null, v = faixa(); if (criou) { p.ta = p.pc.addTransceiver(a || 'audio', { direction: 'sendrecv' }); p.tv = p.pc.addTransceiver(v || 'video', { direction: 'sendrecv' }); prefere(p.tv) } else { const [ta, tv] = p.pc.getTransceivers().filter(t => t.receiver.track.kind !== 'data'); ta.direction = tv.direction = 'sendrecv'; if (a) ta.sender.replaceTrack(a); if (v) tv.sender.replaceTrack(v); p.ta = ta; p.tv = tv } }
async function telefona(video, q) {
  if (lig) return; if (!await acha(q) || lig) return; acorda(); const a = AP[q], p = peer(q, a.nome, a.tipo), l = lig = { c: sorte(12), est: 'chama', video, ps: new Map([[q, p]]), cam: false }; tela();
  const m = entraMidia(l, video); await chama(p); if (lig === l && l.est === 'chama') toque(true); tela(); await m
}
// a ligação não espera a câmera: som e imagem entram na conexão assim que abrirem
async function entraMidia(l, video) { const s = await abreMidia(video); if (lig !== l) { s?.getTracks().forEach(t => t.stop()); return } if (!s) return acaba('', true); l.s = s; l.cam = !!s.getVideoTracks()[0]; const a = s.getAudioTracks()[0]; for (const p of l.ps.values()) p.ta?.sender.replaceTrack(a).catch(() => { }); await poeFaixa(); for (const x of document.querySelectorAll('.voz,.deles')) if (x.srcObject) x.play().catch(() => { }) }
async function acha(q) { if (!online(AP[q])) { aviso('Procurando ' + AP[q].nome); oi(true); for (let i = 0; i < 16 && !online(AP[q]); i++) await new Promise(f => setTimeout(f, 250)) } if (online(AP[q])) return true; aviso('O aplicativo está fechado em ' + AP[q].nome + '. Abra lá para poder tocar.'); return false }
async function chama(p) { const l = lig; abrePc(p); prende(p, true); await p.pc.setLocalDescription(await p.pc.createOffer()); if (lig !== l) return; await manda('liga', p.id, { c: l.c, video: !!faixa() || l.video, com: [...l.ps.values()].filter(q => q !== p).map(q => q.nome), sdp: p.pc.localDescription.toJSON() }); p.tm = setTimeout(() => sai(p, 'Não atendeu', true), 42000) }
async function convida(q) { const l = lig; if (!l || l.ps.has(q)) return; if (l.ps.size >= MAX) return aviso('A chamada já está cheia'); if (!await acha(q) || lig !== l || l.ps.has(q)) return; const p = peer(q, AP[q].nome, AP[q].tipo); l.ps.set(q, p); aviso('Chamando ' + p.nome); await chama(p); tela() }
async function atende(video) {
  const l = lig; if (!l || l.est !== 'chega') return; const [p] = l.ps.values(); clearTimeout(l.tm); l.est = p.est = 'conecta'; irmas?.postMessage(l.c); toque(false); acorda(); tela(); const m = entraMidia(l, video);
  abrePc(p); await p.pc.setRemoteDescription(forte(p.sdp)); prende(p, false); await p.pc.setLocalDescription(await p.pc.createAnswer()); await fala(p, 'atende', { sdp: p.pc.localDescription.toJSON() }); vigia(p); solta(p); tela(); await m
}
async function poeFaixa() { const l = lig; if (!l) return; const v = faixa(); for (const p of l.ps.values()) { try { await p.tv?.sender.replaceTrack(v) } catch (e) { } if (p.pc) fala(p, 'cam', { on: !!v, tela: !!l.mostra }) } $('meu').srcObject = l.s; ajusta(); tela() }
async function mudaCam(on) { const l = lig; if (!l?.s) return; const v = l.s.getVideoTracks()[0]; if (v) { v.stop(); l.s.removeTrack(v) } if (on) { try { const n = (await navigator.mediaDevices.getUserMedia({ video: camera() })).getVideoTracks()[0]; if (lig !== l) return n.stop(); l.s.addTrack(n) } catch (e) { on = false; aviso('Não consegui abrir a câmera') } } l.cam = on; await poeFaixa() }
async function mostraTela() { const l = lig; if (!l?.s) return; if (l.mostra) { l.mostra.onended = null; l.mostra.stop(); l.mostra = null; return poeFaixa() } try { const v = (await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 15, max: 30 } }, audio: false })).getVideoTracks()[0]; if (lig !== l) return v.stop(); v.contentHint = 'detail'; l.mostra = v; v.onended = () => { if (lig === l && l.mostra === v) { l.mostra = null; poeFaixa() } }; await poeFaixa() } catch (e) { } }
function fechaP(p) { clearTimeout(p.tm); clearTimeout(p.cai); try { p.pc?.close() } catch (e) { } p.vd?.remove(); if (AP[p.id] && !p.via) anota(p.id, { id: sorte(16), av: 1, em: Date.now(), x: p.ini ? 'Ligação de ' + dura(p) : p.fim || 'Ligação encerrada' }) }
// uma pessoa sai; a chamada só acaba quando não sobra ninguém
function sai(p, t, avisa) { const l = lig; if (!l || l.ps.get(p.id) !== p) return; if (l.ps.size === 1) return acaba(t, avisa); if (avisa) fala(p, 'desliga'); l.ps.delete(p.id); p.fim = t; fechaP(p); aviso(p.nome + ': ' + t); if (![...l.ps.values()].some(q => q.est === 'chama')) toque(false); ajusta(); tela() }
function acaba(t, avisa) { const l = lig; if (!l) return; clearTimeout(l.tm); toque(false); $('opcoes').hidden = true; const ps = [...l.ps.values()]; if (avisa) for (const p of ps) fala(p, 'desliga'); lig = null; l.s?.getTracks().forEach(x => x.stop()); l.mostra?.stop(); setTimeout(() => ps.forEach(p => { try { p.pc?.close() } catch (e) { } }), avisa ? 250 : 0); for (const p of ps) { p.fim = t; const pc = p.pc; p.pc = null; if (t || p.ini) fechaP(p); else p.vd?.remove(); p.pc = pc } $('meu').srcObject = null; if (t) aviso(t); tela() }

// ---------- qualidade ----------
const NIV = [[0, 'Automática', 'Ajusta pela internet', 3000], [240, '240p', 'Internet bem fraca', 250], [360, '360p', 'Internet fraca', 500], [480, '480p', 'Internet média', 1000], [720, '720p', 'Internet boa', 2500], [1080, '1080p', 'Internet muito boa', 5000]];
// vale o pedido de quem manda e de quem recebe: fica o menor dos dois
const alvo = p => { const c = [qual, p.pede].filter(Boolean); if (c.length) return Math.min(...c); const n = lig.ps.size; return lig.mostra ? 1080 : Math.min(p.passo || 360, n < 2 ? 720 : n < 3 ? 480 : 360) };
async function ajusta() { const l = lig; if (!l?.s) return; const v = faixa(); if (!v) return; const ps = [...l.ps.values()].filter(p => p.tv); if (!ps.length) return;
  // para 1080p a câmera precisa ser aberta de novo, uma vez
  if (!l.mostra && !l.cheia && Math.max(...ps.map(alvo)) > 720) { l.cheia = true; const x = v.getSettings(); if (Math.min(x.width, x.height) < 1080) return mudaCam(true) }
  const g = v.getSettings(), base = Math.min(g.width || 1280, g.height || 720);
  for (const p of ps) try { const h = alvo(p), fixa = qual || p.pede, k = p.tv.sender.getParameters(); if (!k.encodings?.length) continue; Object.assign(k.encodings[0], { maxBitrate: 1000 * (fixa ? NIV.find(n => n[0] === h)[3] : { 1080: 3500, 720: 3000, 480: 1300, 360: 800 }[h]), maxFramerate: 30, scaleResolutionDownBy: Math.max(1, base / h) }); k.degradationPreference = fixa || l.mostra ? 'maintain-resolution' : 'balanced'; await p.tv.sender.setParameters(k) } catch (e) { } }
// começa já com boa velocidade: o padrão começa baixinho e demora a subir
const G = 'x-google-start-bitrate=700;x-google-min-bitrate=100;x-google-max-bitrate=5000';
const forte = d => ({ type: d.type, sdp: d.sdp.split('m=').map(p => p.startsWith('video') ? p.replace(/a=rtpmap:(\d+) (?:VP8|VP9|H264|AV1)\/90000\r\n/g, (l, n) => p.includes(`a=fmtp:${n} `) ? l : l + `a=fmtp:${n} ${G}\r\n`).replace(/a=fmtp:\d+ (?!apt=|x-google)[^\r]*/g, l => l + ';' + G) : p).join('m=') });
// H264 é o que o iPhone faz direto no chip: imagem melhor e esquenta menos
function prefere(tv) { try { const c = RTCRtpReceiver.getCapabilities('video').codecs, h = c.filter(x => /H264/i.test(x.mimeType)); if (h.length) tv.setCodecPreferences([...h, ...c.filter(x => !h.includes(x))]) } catch (e) { } }
async function mede() { const l = lig; if (l?.est !== 'fala') return; let v = 0, fraca = false, muda = false; try { for (const p of l.ps.values()) if (p.pc && p.est === 'fala') for (const x of (await p.pc.getStats()).values()) { if (x.type === 'inbound-rtp' && x.kind === 'video' && x.frameHeight && p.cam) v = Math.max(v, Math.min(x.frameWidth, x.frameHeight)); if (x.type === 'outbound-rtp' && x.kind === 'video' && faixa() && x.framesEncoded) { const ruim = x.qualityLimitationReason === 'bandwidth'; p.mal = ruim ? (p.mal || 0) + 1 : 0; const antes = p.passo || 360; if (!ruim) p.passo = antes < 480 ? 480 : 720; else if (p.mal > 2) { p.passo = antes > 480 ? 480 : 360; p.mal = 0 } if (p.passo !== antes) muda = true; if (ruim && antes < 720) fraca = true } } } catch (e) { } l.info = (v ? ', imagem ' + v + 'p' : '') + (fraca ? '. Sua internet está segurando a imagem' : ''); if (muda) ajusta() }

// ---------- telas da ligação ----------
const dura = l => { const s = (Date.now() - l.ini) / 1000 | 0; return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') };
const estado = l => ({ chama: 'Chamando', chega: (l.video ? 'Chamada de vídeo' : 'Está ligando para você') + (l.com?.length ? ', com ' + l.com.join(', ') : ''), conecta: 'Conectando', fala: l.ini ? dura(l) + ([...l.ps.values()].some(p => p.cam && !p.viu) ? ', abrindo a imagem' : l.info || '') : '' })[l.est];
function abreOpcoes(t, x, itens) { $('ot').textContent = t; $('op').textContent = x; $('ol').replaceChildren(...itens.map(([n, d, f, sel]) => { const b = document.createElement('button'), m = document.createElement('small'); b.append(n); m.textContent = d; b.append(m); if (sel !== undefined) b.setAttribute('aria-pressed', sel); b.onclick = () => { $('opcoes').hidden = true; f() }; return b })); $('opcoes').hidden = false }
$('ofecha').onclick = () => $('opcoes').hidden = true;
const menuQual = () => abreOpcoes('Qualidade do vídeo', 'Vale para a imagem que você envia e a que você recebe.', NIV.map(([h, n, d]) => [n, d, () => { qual = h; guarda.poe('qual', h); mostraQual(); for (const p of lig?.ps.values() || []) if (p.pc) fala(p, 'qual', { h }); ajusta(); aviso('Qualidade: ' + n) }, qual === h]));
const mostraQual = () => $('bqual').textContent = 'Qualidade do vídeo: ' + NIV.find(n => n[0] === qual)[1]; mostraQual(); $('bqual').onclick = menuQual;
const menuGente = () => { const v = Object.entries(AP).filter(([id]) => !lig.ps.has(id)); abreOpcoes('Adicionar à chamada', v.length ? 'Toque em quem você quer chamar.' : 'Todos os seus contatos já estão na chamada. Para ter mais gente, conecte outra pessoa com o código primeiro.', v.sort((a, b) => online(b[1]) - online(a[1])).map(([id, a]) => [a.nome, online(a) ? 'Disponível' : 'Sem conexão agora', () => convida(id)])) };
function tela() {
  const c = $('cham'), l = lig; c.hidden = !l; if (!l) return; const ps = [...l.ps.values()], [p] = ps, gr = ps.length > 1, um = !gr && p.cam && l.est === 'fala'; if (!p) return;
  c.className = (l.est === 'chega' || l.est === 'chama' ? 'toca ' : '') + (gr ? 'grupo n' + ps.length : um ? 'video' : ''); $('quem').firstElementChild.innerHTML = svg(p.tipo); $('qn').textContent = gr ? ps.length + 1 + ' na chamada' : p.nome; $('qs').textContent = estado(l);
  for (const q of ps) if (q.vd) { q.vd.className = 'quadro' + (q.cam && q.est === 'fala' ? ' tem' : '') + (q.mostra ? ' mostra' : ''); q.vd.querySelector('b').textContent = q.nome + (q.est === 'chama' ? ', chamando' : q.est === 'conecta' ? ', conectando' : '') }
  $('meu').hidden = !l.cam; $('meu').className = frente ? '' : 'tras';
  const mudo = l.s && !l.s.getAudioTracks()[0]?.enabled, B = l.est === 'chega' ? [['recusar', 'Recusar', 'x', 'vm', () => { irmas?.postMessage(l.c); fala(p, 'recusa'); acaba('Você recusou', false) }], ['atender', 'Atender', 'tel', 'vd', () => atende(false)], ...(l.video ? [['atendervideo', 'Com vídeo', 'cam', 'vd', () => atende(true)]] : [])]
    : [['mudo', mudo ? 'Sem som' : 'Microfone', 'mic', '', () => { const t = l.s?.getAudioTracks()[0]; if (t) t.enabled = !t.enabled; tela() }, mudo], ['camera', 'Câmera', 'cam', '', () => mudaCam(!l.cam), l.cam], ...(l.cam && movel ? [['virar', 'Virar', 'gira', '', () => { frente = !frente; mudaCam(true) }]] : []), ...(!movel && navigator.mediaDevices?.getDisplayMedia ? [['tela', l.mostra ? 'Parar tela' : 'Mostrar tela', 'tela', '', mostraTela, !!l.mostra]] : []), ['qual', 'Qualidade', 'hd', '', menuQual], ...(l.est === 'fala' ? [['mais', 'Adicionar', 'grupo', '', menuGente]] : []), ['desligar', 'Desligar', 'x', 'vm', () => acaba(l.ini ? 'Ligação encerrada' : 'Você cancelou', true)]];
  $('bots').className = l.est === 'chega' ? 'poucos' : ''; $('bots').replaceChildren(...B.map(([k, t, i, cl, f, x]) => { const b = document.createElement('button'); b.id = 'b-' + k; b.className = cl; if (x !== undefined) b.setAttribute('aria-pressed', !!x); b.innerHTML = `<span>${svg(i)}</span>${t}`; b.onclick = f; return b }))
}
setInterval(() => { if (lig?.est === 'fala') $('qs').textContent = estado(lig) }, 1000); setInterval(mede, 2000);
// versão nova: o aplicativo aberto há horas se atualiza sozinho, nunca no meio de uma ligação
const VER = (document.querySelector('script[src^="app.js"]')?.src.match(/v=(\d+)/) || [])[1]; $('ver').textContent = 'Versão ' + VER;
async function confere() { if (lig || document.activeElement?.value) return; try { const n = ((await (await fetch('./?n=' + Date.now(), { cache: 'no-store' })).text()).match(/app\.js\?v=(\d+)/) || [])[1]; if (n && +n > +VER && !lig && sessionStorage.getItem('ramal-ver') !== n) { sessionStorage.setItem('ramal-ver', n); location.reload() } } catch (e) { } }
setInterval(confere, 300000); setTimeout(confere, 3000); document.addEventListener('visibilitychange', () => { if (!document.hidden) confere() });
// tela inicial
const solto = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iPhone|iPad/i.test(navigator.userAgent); let oferta = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); oferta = e; $('tela1').hidden = false }); addEventListener('appinstalled', () => { $('tela1').hidden = true; aviso('Aplicativo instalado') });
$('tela1').hidden = !!solto || !ios; $('tela1').textContent = movel ? 'Colocar na tela inicial' : 'Instalar no computador';
$('tela1').onclick = () => { if (oferta) { oferta.prompt(); oferta = null; $('tela1').hidden = true } else $('ajuda').hidden = false }; $('fajuda').onclick = () => $('ajuda').hidden = true;
$('lvoz').onclick = () => telefona(false, aberto); $('lvid').onclick = () => telefona(true, aberto);

// ---------- conectar aparelhos pelo mesmo código ----------
// Um campo só: todo aparelho aberto com o mesmo código entra direto na lista, sem confirmação
// (pedido do dono). O segredo do contato vai trancado com uma chave feita na hora entre os dois (ECDH).
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const par = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
const junta = async (meu, dele) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', un64(dele), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, meu, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
let num = null, busca = null; const TIR = new Set(guarda.le('tirados', [])); const respondidos = new Set();
// letras e números, sem diferença de maiúscula, acento ou espaço
const arruma = t => String(t || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 20);
const ruim = c => c.length < 6 ? 'O código precisa ter pelo menos 6 letras ou números.' : /^(.)\1+$/.test(c) || '01234567890123456789'.includes(c) || '9876543210'.includes(c) ? 'Esse código é fácil de adivinhar. Misture letras e números.' : '';
async function poeCodigo(novo) { let v = novo || guarda.le('numero'); if (!v || ruim(v)) v = sorte(8); guarda.poe('numero', v); $('meucod').value = v; if (num?.v === v) return; const d = await deriva(v, 'ramal-numero'), velho = num; num = { v, ...d }; for (const f of fios) { if (velho) f.larga(velho.canal); f.assina(d.canal) } }
const diz = async (q, o) => { const d = await fecha(q.chave, { ...o, de: EU }); for (const f of fios) f.manda(d, q.canal) };
const st = (t, erro) => { $('mst').textContent = t; $('mst').className = erro ? 'erro' : '' };
function paraBusca() { if (busca) clearInterval(busca.iv); busca = null; $('salva').disabled = false }
async function chegouNumero(d, onde) {
  if (!num || onde !== num.canal) return; const q = num, o = await abreCx(q.chave, d); if (o.de === EU || typeof o.de !== 'string') return;
  if (o.para) { const b = busca; if (!b || o.para !== b.n) return;
    if (o.k === 'ja') { feito(b); st('Conectado.'); if (AP[o.de]) abre(o.de) }
    else if (o.k === 'da' && !b.veio.has(o.de)) { b.veio.add(o.de); const c = (await abreCx(await junta(b.kp.privateKey, o.pub), un64(o.c))).codigo; if (!vale(c)) return; feito(b); st('Conectado.'); irPara = Date.now(); await novaLig(c) }
    return }
  // quem foi tirado da lista não volta sozinho com o código antigo
  if (o.k !== 'pede' || typeof o.n !== 'string' || respondidos.has(o.n) || TIR.has(o.de)) return;
  if (online(AP[o.de])) return diz(q, { k: 'ja', para: o.n });
  if (busca && !busca.feito && EU > o.de) return; // os dois procurando ao mesmo tempo: só um responde
  respondidos.add(o.n); const s = sorte(12), kp = await par(), k = await junta(kp.privateKey, o.pub); await diz(q, { k: 'da', para: o.n, pub: b64(await crypto.subtle.exportKey('raw', kp.publicKey)), c: b64(await fecha(k, { codigo: s })) }); if (busca) { irPara = Date.now(); feito(busca) } st('Conectado.'); bip(); await novaLig(s)
}
// achou alguém: para de chamar, mas espera um pouco por outros aparelhos com o mesmo código
let irPara = 0; const feito = b => { if (b.feito) return; b.feito = true; clearInterval(b.iv); $('salva').disabled = false; setTimeout(() => { if (busca === b) busca = null }, 8000) };
$('meucod').oninput = () => { paraBusca(); st('') };
$('fcod').onsubmit = async e => {
  e.preventDefault(); acorda(); const v = arruma($('meucod').value), m = ruim(v); if (m) return st(m, true); paraBusca(); $('salva').disabled = true; $('meucod').blur(); st('Procurando'); TIR.clear(); guarda.poe('tirados', []); await poeCodigo(v);
  const kp = await par(), b = busca = { kp, n: sorte(14), ini: Date.now(), veio: new Set() }, pub = b64(await crypto.subtle.exportKey('raw', kp.publicKey)), q = num;
  const f = () => { if (busca !== b || b.feito) return; const t = Date.now() - b.ini; if (t > 300000) { paraBusca(); return st('Ninguém respondeu com esse código. Toque em Conectar de novo quando o outro estiver aberto.', true) } if (t > 4000) st('Código salvo. Agora coloque este mesmo código no outro aparelho e toque em Conectar lá.'); diz(q, { k: 'pede', n: b.n, pub, nome, tipo }) }; setTimeout(f, 400); b.iv = setInterval(f, 2500)
};

// ---------- entrada ----------
const vale = c => typeof c === 'string' && c.length === 12 && [...c].every(x => ALF.includes(x)); 
// relógio numa linha à parte: o navegador não freia quando a janela fica escondida
function relogio(f, ms) { try { const w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`]))); w.onmessage = f; w.onerror = () => setInterval(f, ms) } catch (e) { setInterval(f, ms) } }
async function entra() {
  $('inicio').hidden = true; $('casa').hidden = false; $('meunome').textContent = nome; lista(); verSom(); await Promise.all(LG.map(l => poeLig(l.s))); guarda.poe('ligs', LG); guarda.poe('aparelhos', AP); pronto = true;
  const mudou = () => { const on = fios.some(f => f.ok); $('rede').className = on ? 'on' : ''; $('rede').textContent = on ? 'Pronto' : 'Conectando'; if (on) oi(true) }; fios = SERV.map(u => new Fio(u, porCanal.keys(), chegou, mudou)); relogio(() => { oi(!document.hidden); lista() }, 20000); await poeCodigo();
  if (convite) { $('meucod').value = convite; $('fcod').requestSubmit() }
}
$('comeca').onsubmit = e => { e.preventDefault(); nome = $('nome').value.trim() || nome; guarda.poe('nome', nome); acorda(); try { window.Notification?.requestPermission?.() } catch (e) { } guarda.poe('entrou', 1); entra() };
$('copia').onclick = async () => { const u = location.href.split('#')[0] + '#' + num.v; try { await navigator.clipboard.writeText(u); aviso('Convite copiado. Cole no WhatsApp da pessoa.') } catch (e) { aviso('Não consegui copiar. Passe o código.') } };
// ações que não voltam pedem um segundo toque
const duas = (b, t, f) => { const ini = b.textContent; let em = 0; b.onclick = () => { if (Date.now() - em > 4000) { em = Date.now(); b.textContent = t; setTimeout(() => b.textContent = ini, 4000) } else { em = 0; b.textContent = ini; f() } } };
duas($('remove'), 'Tirar mesmo?', async () => { const tds = AP[aberto].k || [AP[aberto].l]; await manda('tchau', aberto); for (const id in AP) if (tds.includes(AP[id].l)) TIR.add(id); guarda.poe('tirados', [...TIR].slice(-100)); for (const id in AP) if (tds.includes(AP[id].l)) { delete AP[id]; delete MS[id] } for (const [c, l] of porCanal) if (tds.includes(l.s)) { porCanal.delete(c); for (const f of fios) f.larga(c) } LG.splice(0, LG.length, ...LG.filter(l => !tds.includes(l.s))); guarda.poe('ligs', LG); guarda.tira('codigo'); guarda.poe('aparelhos', AP); guarda.poe('mensagens', MS); fechaConversa(); aviso('Tirado da lista') });
addEventListener('pagehide', () => { if (lig) acaba('', true); if (pronto) manda('tchau', null) }); addEventListener('pageshow', e => { if (e.persisted && pronto) oi(true) });
// ao voltar para a tela, o iPhone costuma deixar a conexão morta com cara de viva: abre de novo
let sumiu = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { sumiu = Date.now(); return } if (!pronto) return; if (!lig) for (const f of fios) if (!f.ok || movel && Date.now() - sumiu > 5000) f.reabre(); oi(true) });
addEventListener('online', () => { if (pronto) for (const f of fios) f.reabre() });
// a mesma conta aberta em duas janelas: quando uma atende ou recusa, a outra para de tocar
const irmas = window.BroadcastChannel ? new BroadcastChannel('ramal') : null; if (irmas) irmas.onmessage = e => { if (lig?.est === 'chega' && lig.c === e.data) acaba('', false) };
const convite = (location.hash.match(/^#([A-Z0-9]{6,20})$/) || [])[1]; if (location.hash) history.replaceState(null, '', location.pathname);
if (LG.length || guarda.le('entrou')) entra();
if ('serviceWorker' in navigator && isSecureContext) { navigator.serviceWorker.register('sw.js').catch(() => { }); navigator.serviceWorker.ready.then(x => reg = x) }
// segurar uma trava evita que o navegador congele a página quando ela fica minimizada
navigator.locks?.request('ramal-acordado-' + EU, { mode: 'shared' }, () => new Promise(() => { })).catch(() => { });
}
