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
const I = { tel: 'M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z', cam: 'M3 7h11v10H3zM14 11l7-4v10l-7-4', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3', gira: 'M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5', cel: 'M7 2h10v20H7zM11 18.500h2', pc: 'M3 4h18v12H3zM8 20h8M12 16v4', x: 'M4 14c5-5 11-5 16 0l-2.500 3-3.500-1.500v-3h-4v3L6.500 17z' };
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
  if (o.t === 'oi') { const antes = online(a); if (!a) a = AP[o.de] = { novas: 0, l: lk.s }; if (g.novo) { delete g.novo; guarda.poe('ligs', LG); aviso(String(o.nome || 'Aparelho').slice(0, 24) + ' conectado') } a.nome = String(o.nome || 'Aparelho').slice(0, 24); a.tipo = o.tipo === 'cel' ? 'cel' : 'pc'; a.visto = Date.now(); if (!antes || o.r) guarda.poe('aparelhos', AP); if (!antes || o.r) { if (o.r) oi(false, lk); for (const m of MS[o.de] || []) if (m.eu && !m.ok && !m.av) manda('msg', o.de, { id: m.id, x: m.x, em: m.em }) } if (!aberto && innerWidth > 720) abre(o.de); lista(); return }
  if (!a) return; if (o.t !== 'tchau') a.visto = Date.now();
  if (o.t === 'tchau') { a.visto = 0; lista(); setTimeout(() => oi(true, lk), 800); return } // pode haver outra janela aberta lá: pergunta de novo
  if (o.t === 'msg') { manda('ok', o.de, { m: o.id }); if ((MS[o.de] || []).some(m => m.id === o.id)) return; anota(o.de, { id: o.id, x: String(o.x).slice(0, 2000), em: Number(o.em) || Date.now() }); if (aberto !== o.de || document.hidden) { a.novas = (a.novas || 0) + 1; notifica(a.nome, String(o.x).slice(0, 120)); bip() } lista(); return }
  if (o.t === 'ok') { const m = (MS[o.de] || []).find(m => m.id === o.m); if (m) { m.ok = 1; guarda.poe('mensagens', MS); if (aberto === o.de) conversa() } return }
  // ligação
  if (o.t === 'liga') { if (lig) return manda('ocupado', o.de, { c: o.c }); lig = { c: o.c, q: o.de, video: !!o.video, sdp: o.sdp, est: 'chega', gelo: [], cam: false }; lig.tm = setTimeout(() => acaba('Ligação perdida', false), 45000); toque(true); notifica(a.nome, o.video ? 'Chamada de vídeo. Clique para atender.' : 'Está ligando. Clique para atender.', true); tela(); return }
  if (!lig || o.c !== lig.c || o.de !== lig.q) return;
  if (o.t === 'atende') { clearTimeout(lig.tm); toque(false); lig.est = 'conecta'; tela(); await lig.pc.setRemoteDescription(forte(o.sdp)); await solta() }
  else if (o.t === 'gelo') { lig.gelo.push(o.g); await solta() }
  else if (o.t === 'cam') { lig.deleCam = !!o.on; tela() }
  else if (o.t === 'recusa') acaba('Não quis atender', false); else if (o.t === 'ocupado') acaba('Está em outra ligação', false);
  else if (o.t === 'desliga') acaba(lig.est === 'chega' ? 'Ligação perdida' : 'Ligação encerrada', false)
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
async function notifica(t, x, chamada) { try { if ((document.hidden || !document.hasFocus()) && window.Notification?.permission === 'granted') { const o = { body: x, tag: chamada ? 'chamada' : 'aviso', icon: 'icone-192.png', requireInteraction: !!chamada, renotify: true }; if (reg) await reg.showNotification(t, o); else { const n = new Notification(t, o); n.onclick = () => { focus(); n.close() } } if (chamada && lig?.est !== 'chega') tiraAviso() } } catch (e) { } }
async function tiraAviso() { try { for (const n of await reg?.getNotifications({ tag: 'chamada' }) || []) n.close() } catch (e) { } }
$('som').onclick = acorda; addEventListener('click', () => { if (!som || som.state !== 'running') acorda() });

// ---------- ligação ----------
let lig = null, frente = true;
const midia = v => navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: v ? camera() : false });
const camera = () => ({ facingMode: frente ? 'user' : 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30, max: 30 } });
// imagem: começa já com boa velocidade (o padrão começa baixinho e demora a subir) e libera até 4 Mbps
const G = 'x-google-start-bitrate=2000;x-google-min-bitrate=300;x-google-max-bitrate=4000';
const forte = d => ({ type: d.type, sdp: d.sdp.split('m=').map(p => p.startsWith('video') ? p.replace(/a=rtpmap:(\d+) (?:VP8|VP9|H264|AV1)\/90000\r\n/g, (l, n) => p.includes(`a=fmtp:${n} `) ? l : l + `a=fmtp:${n} ${G}\r\n`).replace(/a=fmtp:\d+ (?!apt=|x-google)[^\r]*/g, l => l + ';' + G) : p).join('m=') });
async function capricha(l) { try { const s = l.tv?.sender; if (!s?.track) return; const p = s.getParameters(); if (!p.encodings?.length) return; Object.assign(p.encodings[0], { maxBitrate: 4000000, maxFramerate: 30, scaleResolutionDownBy: 1 }); p.degradationPreference = 'maintain-resolution'; await s.setParameters(p) } catch (e) { } }
// H264 é o que o iPhone faz direto no chip: imagem melhor e esquenta menos
function prefere(tv) { try { const c = RTCRtpReceiver.getCapabilities('video').codecs, h = c.filter(x => /H264/i.test(x.mimeType)); if (h.length) tv.setCodecPreferences([...h, ...c.filter(x => !h.includes(x))]) } catch (e) { } }
async function mede() { const l = lig; if (l?.est !== 'fala') return; let v = '', fraca = false; try { for (const x of (await l.pc.getStats()).values()) { if (x.type === 'inbound-rtp' && x.kind === 'video' && x.frameHeight && l.deleCam) v = Math.min(x.frameWidth, x.frameHeight) + 'p'; if (x.type === 'outbound-rtp' && x.kind === 'video' && l.cam && x.qualityLimitationReason === 'bandwidth') fraca = true } } catch (e) { } l.info = (v ? ', imagem ' + v : '') + (fraca ? '. Sua internet está segurando a imagem' : '') }
async function abreMidia(v) { try { return await midia(v) } catch (e) { if (v) { try { const s = await midia(false); aviso('Sem câmera aqui. Vai só com a voz.'); return s } catch (_) { } } aviso(e.name === 'NotAllowedError' ? 'Libere o microfone para este site nas permissões do navegador' : 'Não achei microfone neste aparelho'); return null } }
function liga2(l) {
  const pc = l.pc = new RTCPeerConnection({ iceServers: ICE }); l.dele = new MediaStream(); $('deles').srcObject = l.dele;
  pc.onicecandidate = e => { if (e.candidate) manda('gelo', l.q, { c: l.c, g: e.candidate.toJSON() }) };
  // a voz toca num elemento separado: junto com um vídeo ainda vazio ela ficaria esperando
  pc.ontrack = e => { const v = e.track.kind === 'video'; if (v) l.dele.addTrack(e.track); else $('voz').srcObject = new MediaStream([e.track]); $(v ? 'deles' : 'voz').play().catch(() => { }) };
  pc.onconnectionstatechange = () => { if (lig !== l) return; const s = pc.connectionState; clearTimeout(l.cai);
    if (s === 'connected') { l.est = 'fala'; l.ini = l.ini || Date.now(); clearTimeout(l.tm); capricha(l); manda('cam', l.q, { c: l.c, on: l.cam }); tela() } else if (s === 'failed') acaba(l.ini ? 'A ligação caiu' : 'As duas redes não deixaram conectar direto. Tente trocar uma delas, do Wi-Fi para o 4G', true); else if (s === 'disconnected') { l.est = 'conecta'; tela(); l.cai = setTimeout(() => acaba('A ligação caiu', true), 15000) } };
}
async function solta() { const l = lig; if (!l?.pc?.remoteDescription) return; while (l.gelo.length) await l.pc.addIceCandidate(l.gelo.shift()).catch(() => { }) }
async function telefona(video) {
  if (lig) return; const q = aberto; if (!online(AP[q])) { aviso('Procurando ' + AP[q].nome); acorda(); oi(true); for (let i = 0; i < 16 && !online(AP[q]); i++) await new Promise(f => setTimeout(f, 250)); if (lig) return } if (!online(AP[q])) return aviso('O aplicativo está fechado em ' + AP[q].nome + '. Abra lá para poder tocar.'); acorda(); const l = lig = { c: sorte(12), q, video, est: 'chama', gelo: [], meu: 1 }; tela();
  const s = await abreMidia(video); if (lig !== l) { s?.getTracks().forEach(t => t.stop()); return } if (!s) return acaba('', false); l.s = s; liga2(l); prende(l, true); await l.pc.setLocalDescription(await l.pc.createOffer()); if (lig !== l) return;
  await manda('liga', q, { c: l.c, video, sdp: l.pc.localDescription.toJSON() }); l.tm = setTimeout(() => acaba('Não atendeu', true), 42000); toque(true); tela()
}
// o canal de vídeo existe sempre; ligar a câmera no meio só troca a faixa
function prende(l, criou) { const [a] = l.s.getAudioTracks(), v = l.s.getVideoTracks()[0] || null; if (criou) { l.pc.addTransceiver(a, { direction: 'sendrecv' }); l.tv = l.pc.addTransceiver(v || 'video', { direction: 'sendrecv' }); prefere(l.tv) } else { const [ta, tv] = l.pc.getTransceivers(); ta.direction = tv.direction = 'sendrecv'; ta.sender.replaceTrack(a); if (v) tv.sender.replaceTrack(v); l.tv = tv } l.cam = !!v; $('meu').srcObject = l.s }
async function atende(video) {
  const l = lig; if (!l || l.est !== 'chega') return; clearTimeout(l.tm); l.est = 'conecta'; irmas?.postMessage(l.c); toque(false); acorda(); tela(); const s = await abreMidia(video); if (lig !== l) { s?.getTracks().forEach(t => t.stop()); return } if (!s) { manda('recusa', l.q, { c: l.c }); return acaba('', false) }
  l.s = s; liga2(l); await l.pc.setRemoteDescription(forte(l.sdp)); prende(l, false); await l.pc.setLocalDescription(await l.pc.createAnswer()); await manda('atende', l.q, { c: l.c, sdp: l.pc.localDescription.toJSON() }); l.tm = setTimeout(() => acaba('Não consegui conectar', true), 30000); solta(); tela()
}
async function mudaCam(on) { const l = lig; if (!l?.tv) return; const v = l.s.getVideoTracks()[0]; if (v) { v.stop(); l.s.removeTrack(v) } if (on) { try { const n = (await navigator.mediaDevices.getUserMedia({ video: camera() })).getVideoTracks()[0]; if (lig !== l) return n.stop(); l.s.addTrack(n); await l.tv.sender.replaceTrack(n) } catch (e) { on = false; aviso('Não consegui abrir a câmera'); await l.tv.sender.replaceTrack(null) } } else await l.tv.sender.replaceTrack(null); capricha(l); l.cam = on; $('meu').srcObject = l.s; manda('cam', l.q, { c: l.c, on }); tela() }
function acaba(t, avisa) { const l = lig; if (!l) return; lig = null; clearTimeout(l.tm); clearTimeout(l.cai); toque(false); if (avisa) manda('desliga', l.q, { c: l.c }); l.s?.getTracks().forEach(t => t.stop()); l.pc?.close(); $('deles').srcObject = $('voz').srcObject = $('meu').srcObject = null; if (t) { aviso(t); const d = l.ini ? ' de ' + dura(l) : ''; anota(l.q, { id: sorte(16), av: 1, em: Date.now(), x: l.ini ? (l.video ? 'Vídeo' : 'Ligação') + d : t }) } tela() }
const dura = l => { const s = (Date.now() - l.ini) / 1000 | 0; return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0') };
const estado = l => ({ chama: 'Chamando', chega: l.video ? 'Chamada de vídeo' : 'Está ligando para você', conecta: 'Conectando', fala: l.ini ? dura(l) : '' })[l.est];
function tela() {
  const c = $('cham'), l = lig; c.hidden = !l; if (!l) return; const a = AP[l.q], v = l.deleCam && l.est === 'fala'; c.className = (l.est === 'chega' || l.est === 'chama' ? 'toca ' : '') + (v ? 'video' : ''); $('quem').firstElementChild.innerHTML = svg(a.tipo === 'cel' ? 'cel' : 'pc'); $('qn').textContent = a.nome; $('qs').textContent = estado(l); $('meu').hidden = !l.cam; $('meu').className = frente ? '' : 'tras'; $('deles').style.opacity = v ? 1 : 0;
  const mudo = l.s && !l.s.getAudioTracks()[0]?.enabled, B = l.est === 'chega' ? [['recusar', 'Recusar', 'x', 'vm', () => { irmas?.postMessage(l.c); manda('recusa', l.q, { c: l.c }); acaba('Você recusou', false) }], ['atender', 'Atender', 'tel', 'vd', () => atende(false)], ...(l.video ? [['atendervideo', 'Com vídeo', 'cam', 'vd', () => atende(true)]] : [])]
    : [['mudo', mudo ? 'Sem som' : 'Microfone', 'mic', '', () => { const t = l.s?.getAudioTracks()[0]; if (t) t.enabled = !t.enabled; tela() }, mudo], ['camera', 'Câmera', 'cam', '', () => mudaCam(!l.cam), l.cam], ...(l.cam && movel ? [['virar', 'Virar', 'gira', '', () => { frente = !frente; mudaCam(true) }]] : []), ['desligar', 'Desligar', 'x', 'vm', () => acaba(l.ini ? 'Ligação encerrada' : 'Você cancelou', true)]];
  $('bots').replaceChildren(...B.map(([k, t, i, cl, f, p]) => { const b = document.createElement('button'); b.id = 'b-' + k; b.className = cl; if (p !== undefined) b.setAttribute('aria-pressed', !!p); b.innerHTML = `<span>${svg(i)}</span>${t}`; b.onclick = f; return b }))
}
setInterval(() => { if (lig?.est === 'fala') $('qs').textContent = dura(lig) + (lig.info || '') }, 1000); setInterval(mede, 2500);
// tela inicial
const solto = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iPhone|iPad/i.test(navigator.userAgent); let oferta = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); oferta = e; $('tela1').hidden = false }); addEventListener('appinstalled', () => { $('tela1').hidden = true; aviso('Aplicativo instalado') });
$('tela1').hidden = !!solto || !ios; $('tela1').textContent = movel ? 'Colocar na tela inicial' : 'Instalar no computador';
$('tela1').onclick = () => { if (oferta) { oferta.prompt(); oferta = null; $('tela1').hidden = true } else $('ajuda').hidden = false }; $('fajuda').onclick = () => $('ajuda').hidden = true;
$('lvoz').onclick = () => telefona(false); $('lvid').onclick = () => telefona(true);

// ---------- conectar aparelhos pelo mesmo código ----------
// Um campo só: quem coloca o mesmo código se encontra. Se os dois tocaram em Conectar agora há pouco,
// a conexão é direta; se só um tocou, o outro precisa deixar. O segredo do contato vai trancado
// com uma chave feita na hora entre os dois (ECDH), nunca aberto no servidor.
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))), un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
const par = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
const junta = async (meu, dele) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', un64(dele), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, meu, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
let num = null, pedido = null, busca = null; const respondidos = new Set();
// letras e números, sem diferença de maiúscula, acento ou espaço
const arruma = t => String(t || '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 20);
const ruim = c => c.length < 6 ? 'O código precisa ter pelo menos 6 letras ou números.' : /^(.)\1+$/.test(c) || '01234567890123456789'.includes(c) || '9876543210'.includes(c) ? 'Esse código é fácil de adivinhar. Misture letras e números.' : '';
async function poeCodigo(novo) { let v = novo || guarda.le('numero'); if (!v || ruim(v)) v = sorte(8); guarda.poe('numero', v); $('meucod').value = v; if (num?.v === v) return; const d = await deriva(v, 'ramal-numero'), velho = num; num = { v, ...d }; for (const f of fios) { if (velho) f.larga(velho.canal); f.assina(d.canal) } }
const diz = async (q, o) => { const d = await fecha(q.chave, { ...o, de: EU }); for (const f of fios) f.manda(d, q.canal) };
const st = (t, erro) => { $('mst').textContent = t; $('mst').className = erro ? 'erro' : '' };
const fechaPedido = () => { pedido = null; $('pedido').hidden = true; tiraAviso() };
function paraBusca() { if (busca) clearInterval(busca.iv); busca = null; $('salva').disabled = false }
async function chegouNumero(d, onde) {
  if (!num || onde !== num.canal) return; const q = num, o = await abreCx(q.chave, d); if (o.de === EU || typeof o.de !== 'string') return;
  if (o.para) { const b = busca; if (!b || o.para !== b.n) return;
    if (o.k === 'viu') { b.viu = true; st('Achei. Agora toque em "Deixar" no outro aparelho.') }
    else if (o.k === 'ja') { paraBusca(); st('Esses aparelhos já estão conectados.') }
    else if (o.k === 'nao') { paraBusca(); st('O outro aparelho não deixou.', true) }
    else if (o.k === 'da') { const c = (await abreCx(await junta(b.kp.privateKey, o.pub), un64(o.c))).codigo; if (!vale(c)) return; paraBusca(); if (pedido?.de === o.de) fechaPedido(); st('Conectado.'); await novaLig(c) }
    return }
  if (o.k !== 'pede' || typeof o.n !== 'string' || respondidos.has(o.n)) return;
  if (online(AP[o.de])) return diz(q, { k: 'ja', para: o.n });
  if (busca) { if (EU < o.de) await aceita(o, q); return } // os dois tocaram em Conectar: só um deles responde
  diz(q, { k: 'viu', para: o.n }); if (pedido) { if (pedido.de === o.de) pedido = { ...o, q }; return } pedido = { ...o, q }; $('pnome').textContent = String(o.nome || 'Um aparelho').slice(0, 24) + ' quer se conectar a este aparelho'; $('pedido').hidden = false; bip(); notifica('Eliano e Janaína', $('pnome').textContent)
}
async function aceita(p, q) { respondidos.add(p.n); paraBusca(); const s = sorte(12), kp = await par(), k = await junta(kp.privateKey, p.pub); await diz(q, { k: 'da', para: p.n, pub: b64(await crypto.subtle.exportKey('raw', kp.publicKey)), c: b64(await fecha(k, { codigo: s })) }); st('Conectado.'); await novaLig(s) }
$('sim').onclick = async () => { const p = pedido; if (!p) return; fechaPedido(); await aceita(p, p.q) };
$('nao').onclick = () => { const p = pedido; if (!p) return; fechaPedido(); respondidos.add(p.n); diz(p.q, { k: 'nao', para: p.n }) };
$('meucod').oninput = () => { paraBusca(); st('') };
$('fcod').onsubmit = async e => {
  e.preventDefault(); acorda(); const v = arruma($('meucod').value), m = ruim(v); if (m) return st(m, true); paraBusca(); $('salva').disabled = true; $('meucod').blur(); st('Procurando'); await poeCodigo(v);
  const kp = await par(), b = busca = { kp, n: sorte(14), ini: Date.now() }, pub = b64(await crypto.subtle.exportKey('raw', kp.publicKey)), q = num;
  const f = () => { if (busca !== b) return; const t = Date.now() - b.ini; if (t > 300000) { paraBusca(); return st('Ninguém respondeu com esse código. Toque em Conectar de novo quando o outro estiver aberto.', true) } if (!b.viu && t > 4000) st('Código salvo. Agora coloque o mesmo código no outro aparelho e toque em Conectar lá também.'); diz(q, { k: 'pede', n: b.n, pub, nome, tipo }) }; setTimeout(f, 400); b.iv = setInterval(f, 2500)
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
duas($('remove'), 'Tirar mesmo?', async () => { const tds = AP[aberto].k || [AP[aberto].l]; await manda('tchau', aberto); for (const id in AP) if (tds.includes(AP[id].l)) { delete AP[id]; delete MS[id] } for (const [c, l] of porCanal) if (tds.includes(l.s)) { porCanal.delete(c); for (const f of fios) f.larga(c) } LG.splice(0, LG.length, ...LG.filter(l => !tds.includes(l.s))); guarda.poe('ligs', LG); guarda.tira('codigo'); guarda.poe('aparelhos', AP); guarda.poe('mensagens', MS); fechaConversa(); aviso('Tirado da lista') });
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
