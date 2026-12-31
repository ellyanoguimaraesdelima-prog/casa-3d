// Prosa fora do Claude: faz o papel de window.claude usando as cotas grátis de várias empresas.
// Nenhuma chave fica neste arquivo. Cada pessoa cola a sua, e ela fica só no aparelho dela.
{
const guarda = { le: (k, d) => { try { return JSON.parse(localStorage['prosa.' + k]) ?? d; } catch { return d; } }, poe: (k, v) => { try { localStorage['prosa.' + k] = JSON.stringify(v); } catch {} } };
const CASAS = {
  gemini: { nome: 'Gemini', dono: 'Google', link: 'https://aistudio.google.com/apikey' },
  groq: { nome: 'GPT aberto e Qwen', dono: 'Groq', link: 'https://console.groq.com/keys' },
  router: { nome: 'Modelos abertos', dono: 'OpenRouter', link: 'https://openrouter.ai/settings/keys' }
};
const M = (casa, id, nome, x) => ({ casa, id, nome, k: casa + ':' + id, ...x });
const G38 = M('gemini', 'gemini-3.8-flash', 'Gemini 3.8 Flash', { ve: 1, pensa: 1 }), G36 = M('gemini', 'gemini-3.6-flash', 'Gemini 3.6 Flash', { ve: 1, pensa: 1 }), G35 = M('gemini', 'gemini-3.5-flash-lite', 'Gemini 3.5 Flash-Lite', { ve: 1, pensa: 1 }), G31 = M('gemini', 'gemini-3.1-flash-lite', 'Gemini 3.1 Flash-Lite', { ve: 1 }), G25 = M('gemini', 'gemini-2.5-flash-lite', 'Gemini 2.5 Flash-Lite', { ve: 1, busca: 1 });
const Q = M('groq', 'qwen/qwen3.8-27b', 'Qwen 3.8', { ve: 1, extra: { reasoning_format: 'hidden' } }), GPT = M('groq', 'openai/gpt-oss-120b', 'GPT-OSS 120B', { extra: { include_reasoning: false } }), GPTm = M('groq', 'openai/gpt-oss-20b', 'GPT-OSS 20B', { extra: { include_reasoning: false } });
const G4 = M('gemini', 'gemini-4-hydrogen', 'Gemini 4 Hydrogen', { ve: 1 });
// os Flash fortes têm poucas perguntas por dia; os Lite, mais fracos, ficam de reserva
const DIA = [G38, G36, G4, GPT, Q, G35, G31, G25, GPTm], FORTE = DIA;
let chaves = guarda.le('chaves', {}), pausas = guarda.le('pausas', {}), prova = guarda.le('prova', {}), ultimo = '', falha = '';
const RECUSA = { gemini: 'O Google recusou a chave. Crie outra no botão Pegar chave, escolhendo um projeto novo, e cole de novo.', groq: 'O Groq recusou a chave. Crie outra e cole de novo.', router: 'O OpenRouter recusou a chave. Crie outra e cole de novo.' };
// testa a chave assim que ela é colada, sem gastar pergunta da cota
async function testa(k) { const v = chaves[k]; if (!v) return; prova[k] = { s: 'testando' }; pinta(); let s = 'ok', d = '';
  try { const r = await fetch({ gemini: 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', groq: 'https://api.groq.com/openai/v1/models', router: 'https://openrouter.ai/api/v1/key' }[k], { headers: k === 'gemini' ? { 'x-goog-api-key': v } : { authorization: 'Bearer ' + v }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) { const j = await r.text().catch(() => ''); s = r.status === 400 || r.status === 401 || r.status === 403 ? 'recusada' : 'duvida'; d = r.status + ' ' + (/"reason":\s*"([A-Z_]+)"/.exec(j)?.[1] || ''); } }
  catch { s = 'duvida'; d = 'sem conexão'; }
  if (chaves[k] !== v) return; prova[k] = { s, d }; guarda.poe('prova', prova); if (s === 'ok') { delete pausas[k]; guarda.poe('pausas', pausas); } pinta(); return s; }
const parado = m => { const p = Math.max(pausas[m.k]?.ate || 0, pausas[m.casa]?.ate || 0); return p > Date.now() ? p : 0; };
const para = (k, ms, por) => { pausas[k] = { ate: Date.now() + ms, por }; for (const q in pausas) if (pausas[q].ate < Date.now()) delete pausas[q]; guarda.poe('pausas', pausas); };
// a cota diária do Google volta à meia-noite da Califórnia
const ateVirar = () => { const [h, m] = new Date().toLocaleTimeString('en-GB', { timeZone: 'America/Los_Angeles', hour: '2-digit', minute: '2-digit' }).split(':').map(Number); return ((24 - h % 24) * 60 - m + 2) * 60000; };
const erro = (code, message, x) => Object.assign(new Error(message), { code, ...x });
const b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
async function abertos() { // a lista de modelos grátis do OpenRouter muda sempre: pergunta uma vez por dia
  let g = guarda.le('abertos', null); if (!g || Date.now() - g.t > 864e5) try { const r = await fetch('https://openrouter.ai/api/v1/models', { signal: AbortSignal.timeout(8000) }), j = await r.json(); g = { t: Date.now(), l: j.data.filter(m => m.id.endsWith(':free') && (m.architecture?.output_modalities || ['text']).join() === 'text').sort((a, b) => (b.context_length || 0) - (a.context_length || 0)).slice(0, 12).map(m => ({ id: m.id, nome: String(m.name || m.id).replace(/\s*\(free\)/i, ''), ve: (m.architecture?.input_modalities || []).includes('image') ? 1 : 0 })) }; guarda.poe('abertos', g); } catch { g ||= { l: [] }; }
  return g.l.map(m => M('router', m.id, m.nome, { ve: m.ve })); }
const DIFICIL = /\b(calcul|quantos? (sacos?|metros?|tijolos?|quilos?|litros?)|or[cç]amento|projeto|planej|dimension|compar|passo a passo|c[oó]digo|programa[rç]|contrato|explique em detalhe|analis)/i;
// corta conversas longas para caber na cota por minuto dos menores
const corta = (P, max) => { const ini = P.slice(0, 2), r = []; let n = 0; for (let i = P.length - 1; i >= 2; i--) { n += P[i].content.length; if (n > max && r.length) break; r.unshift(P[i]); } while (r.length > 1 && r[0].role === 'assistant') r.shift(); return [...ini, ...r]; };
async function* linhasSSE(r, sinal) { const L = r.body.getReader(), d = new TextDecoder(); let s = ''; sinal.addEventListener('abort', () => L.cancel().catch(() => {}), { once: true }); for (;;) { const { done, value } = await L.read(); if (done) break; s += d.decode(value, { stream: true }); let i; while ((i = s.indexOf('\n')) >= 0) { const l = s.slice(0, i).trim(); s = s.slice(i + 1); if (l.startsWith('data:')) yield l.slice(5).trim(); } } if (s.trim().startsWith('data:')) yield s.trim().slice(5).trim(); }
function monta(m, P, o, forte, simples) {
  const h = { 'content-type': 'application/json' }, img = o.b64 || [];
  if (m.casa === 'gemini') { h['x-goog-api-key'] = chaves.gemini; const c = P.map((q, i) => ({ role: q.role === 'assistant' ? 'model' : 'user', parts: [...(i === o.alvo(P) ? img.map(x => ({ inlineData: { mimeType: x.t, data: x.d } })) : []), { text: q.content }] })), b = { contents: c };
    if (m.pensa && !simples) b.generationConfig = { thinkingConfig: { thinkingLevel: forte ? 'high' : /chamada de voz/.test(P[0].content) ? 'low' : 'medium' } }; if (o.webSearch && m.busca) b.tools = [{ google_search: {} }];
    return ['https://generativelanguage.googleapis.com/v1beta/models/' + m.id + ':streamGenerateContent?alt=sse', h, b]; }
  h.authorization = 'Bearer ' + chaves[m.casa]; const alvo = o.alvo(P), b = { model: m.id, stream: true, messages: P.map((q, i) => ({ role: q.role, content: i === alvo && img.length ? [{ type: 'text', text: q.content }, ...img.slice(0, 3).map(x => ({ type: 'image_url', image_url: { url: `data:${x.t};base64,${x.d}` } }))] : q.content })), ...(simples ? {} : m.extra) };
  return [m.casa === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions', h, b]; }
// uma tentativa com um modelo; devolve o texto ou lança { troca } para o rodízio seguir
async function tenta(m, P, o, forte, solta, simples) {
  const ab = new AbortController(), para1 = () => ab.abort(); o.signal?.addEventListener('abort', para1, { once: true }); if (o.signal?.aborted) ab.abort();
  let vig; const vigia = ms => { clearTimeout(vig); vig = setTimeout(para1, ms); }; const voz = /chamada de voz/.test(P[0].content); vigia(voz ? 14000 : forte ? 60000 : 25000); let t = '', fim = '', src = [];
  try { const [u, h, b] = monta(m, P, o, forte, simples), r = await fetch(u, { method: 'POST', headers: h, body: JSON.stringify(b), signal: ab.signal });
    if (!r.ok) { const j = await r.text().catch(() => ''); falha = `${m.nome}, erro ${r.status} ${/"reason":\s*"([A-Z_]+)"/.exec(j)?.[1] || ''}`.trim(); if (r.status === 401) { prova[m.casa] = { s: 'recusada', d: falha.split('erro ')[1] }; guarda.poe('prova', prova); } const d = parseFloat(/"retryDelay":\s*"([\d.]+)s/.exec(j)?.[1] || r.headers.get('retry-after') || 0);
      if (r.status === 400 && !simples && !/API[_ ]?KEY/i.test(j)) { clearTimeout(vig); return await tenta(m, P, o, forte, solta, true); }
      if (r.status === 401 || r.status === 403 || /API[_ ]?KEY[_ ]?(NOT_)?(INVALID|VALID)|API key not valid/i.test(j)) para(r.status === 403 && m.casa !== 'gemini' ? m.k : m.casa, 3e5, 'chave');
      else if (r.status === 429) { const dia = /PerDay|per day|RPD|TPD|free-models-per-day/i.test(j); para(dia && m.casa === 'router' ? 'router' : m.k, dia ? m.casa === 'gemini' ? ateVirar() : Math.max(d * 1000, 36e5) : Math.max(d * 1000, 45000), 'cota'); }
      else if (r.status === 402) para(m.casa === 'router' ? m.k : m.casa, 36e5, 'cota'); else if (r.status === 404 || r.status === 400) para(m.k, r.status === 404 ? 864e5 : 6e4, 'fora'); else para(m.k, 45000, 'ocupado');
      throw erro('troca', 'HTTP ' + r.status); }
    for await (const l of linhasSSE(r, ab.signal)) { if (l === '[DONE]') { fim ||= 'stop'; break; } let j; try { j = JSON.parse(l); } catch { continue; } if (j.error) throw erro('troca', 'erro no meio'); vigia(25000); let x = '';
      if (m.casa === 'gemini') { const c = j.candidates?.[0]; x = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join(''); fim = c?.finishReason || fim; for (const g of c?.groundingMetadata?.groundingChunks || []) if (g.web?.uri && !src.some(s => s.url === g.web.uri)) src.push({ url: g.web.uri, title: g.web.title || '' }); if (j.promptFeedback?.blockReason) fim = 'SAFETY'; }
      else { const c = j.choices?.[0]; x = c?.delta?.content || ''; fim = c?.finish_reason || fim; }
      if (x) { t += x; solta(t); } }
    if (ab.signal.aborted || !fim) throw erro('troca', 'cortou'); if (!t.trim()) { if (!/SAFETY|content_filter/i.test(fim)) para(m.k, 30000, 'ocupado'); throw erro('troca', 'vazia'); }
    return { text: t, truncated: /MAX_TOKENS|length/.test(fim), sources: src }; }
  catch (e) { if (o.signal?.aborted) throw erro('aborted', 'parada', { text: t }); if (!t && e.code !== 'troca' || ab.signal.aborted) { para(m.k, 45000, 'ocupado'); falha = `${m.nome}, ${ab.signal.aborted ? 'demorou demais' : 'sem conexão'}`; } throw erro('troca', e.message, { meio: t }); }
  finally { clearTimeout(vig); o.signal?.removeEventListener('abort', para1); } }
async function sample(P0, o = {}) {
  const P = typeof P0 === 'string' ? [{ role: 'user', content: P0 }] : P0, fala = P[P.length - 1].content, forte = o.modelTier === 'complex' || DIFICIL.test(fala) || fala.length > 500;
  if (!Object.values(chaves).some(Boolean)) { setTimeout(abreCerebros, 300); throw erro('sem_chave', 'Falta colocar a primeira chave grátis. Abri a tela Cérebros para você.'); }
  const img = o.images?.length ? await Promise.all([...o.images].map(async b => ({ t: b.type || 'image/jpeg', d: await b64(b) }))) : [], op = { ...o, b64: img, alvo: Q => { for (let i = Q.length - 1; i >= 0; i--) if (Q[i].alvo) return i; return Q.length - 1; } };
  let L = [...(forte ? FORTE : DIA), ...(chaves.router ? await abertos() : [])].filter(m => chaves[m.casa] && (!img.length || m.ve)); if (o.webSearch) L = [...L.filter(m => m.busca), ...L.filter(m => !m.busca)];
  let feito = ''; const base = P.map((q, i) => i === P.length - 1 ? { ...q, alvo: true } : q); let caiu = 0;
  for (const m of L) { if (parado(m)) continue; if (o.signal?.aborted) throw erro('aborted', 'parada', { text: feito });
    let Q = m.casa === 'gemini' ? base : corta(base, m.casa === 'groq' ? 9000 : 20000); if (o.webSearch && !m.busca) Q = [{ ...Q[0], content: Q[0].content + '\n\nAtenção: agora você está sem acesso à internet. Diga isso em uma frase e responda com o que sabe, avisando que pode estar desatualizado.' }, ...Q.slice(1)];
    if (feito) Q = [...Q, { role: 'assistant', content: feito }, { role: 'user', content: 'Sua resposta foi cortada. Continue exatamente do ponto em que parou, sem repetir nada e sem comentar a interrupção.' }];
    const antes = feito; try { const r = await tenta(m, Q, op, forte, t => o.onText?.({ text: antes + limpaP(t), delta: '' })); ultimo = m.nome; falha = ''; pinta(); return { ...r, text: antes + limpaP(r.text), modelo: m.nome }; }
    catch (e) { if (e.code !== 'troca') throw Object.assign(e, { text: antes + (e.text || '') }); caiu++; feito = antes + limpaP(e.meio || ''); if (!navigator.onLine) throw erro('sem_rede', 'O aparelho está sem internet. Quando voltar, toque em responder de novo.', { text: feito }); } }
  pinta(); const com = Object.keys(CASAS).filter(k => chaves[k]), ruim = com.filter(k => pausas[k]?.por === 'chave' && pausas[k].ate > Date.now()); if (ruim.length === com.length) { setTimeout(abreCerebros, 300); throw erro('sem_chave', RECUSA[ruim[0]], { text: feito }); }
  const v = L.map(parado).filter(Boolean), q = v.length ? Math.min(...v) : 0, seg = Math.ceil((q - Date.now()) / 1000);
  throw erro('tudo', (img.length && !L.length ? 'Nenhuma das suas chaves enxerga imagem. Coloque a do Gemini na tela Cérebros.' : `Todos os cérebros grátis estão descansando.${q ? seg < 120 ? ` O primeiro volta em ${Math.max(seg, 5)} segundos.` : ` O primeiro volta às ${new Date(q).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.` : ''}${com.length < 3 ? ' Colocar mais uma chave na tela Cérebros aumenta a cota.' : ''} Enquanto isso, o botão Levar ao Claude funciona.`), { text: feito }); }
const limpaP = t => t.replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
sample.limits = async () => ({ images: true, webSearch: true });
// ---------- conversas guardadas neste aparelho ----------
const idb = new Promise((ok, no) => { const r = indexedDB.open('prosa', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const op = async (modo, f) => { const d = await idb; return new Promise((ok, no) => { const t = d.transaction('d', modo), r = f(t.objectStore('d')); t.oncomplete = () => ok(r?.result); t.onerror = () => no(t.error); }); };
const olhos = new Set(), snap = (id, v) => ({ id, exists: v !== undefined, data: () => v });
const doc = p => { const pai = p.slice(0, p.lastIndexOf('/')), id = p.slice(pai.length + 1), avisa = () => olhos.forEach(o => o.c === pai && o.f()); return { id, get: async () => snap(id, await op('readonly', s => s.get(p))), set: async v => { await op('readwrite', s => s.put(JSON.parse(JSON.stringify(v)), p)); avisa(); }, delete: async () => { await op('readwrite', s => s.delete(p)); avisa(); } }; };
const colecao = c => { const pega = async campo => { const f = IDBKeyRange.bound(c + '/', c + '/\uffff'), [k, v] = await Promise.all([op('readonly', s => s.getAllKeys(f)), op('readonly', s => s.getAll(f))]), docs = k.map((q, i) => [q.slice(c.length + 1), v[i]]).filter(([q]) => !q.includes('/')).map(([q, w]) => snap(q, w)); if (campo) docs.sort((a, b) => a.data()[campo] - b.data()[campo]); return { docs }; };
  return { doc: id => doc(c + '/' + id), get: () => pega(), orderBy: x => ({ get: () => pega(x) }), onSnapshot: (f, e) => { const o = { c, f: () => pega().then(f, e) }; olhos.add(o); o.f(); return () => olhos.delete(o); } }; };
const NS = { sample, db: { doc, collection: colecao }, user: { id: async () => 'eu' } };
window.claude = { use: async n => NS[n] || null };
// ---------- tela Cérebros ----------
let dlg; const pinta = () => { if (!dlg) return; for (const k in CASAS) { const p = pausas[k], e = dlg.querySelector(`[data-s="${k}"]`), ms = [...DIA, ...(guarda.le('abertos', { l: [] }).l.map(m => M('router', m.id, m.nome)))].filter(m => m.casa === k), n = ms.filter(m => !parado(m)).length; const pv = prova[k]; e.textContent = !chaves[k] ? 'Sem chave' : pv?.s === 'testando' ? 'Testando a chave' : pv?.s === 'recusada' ? `${RECUSA[k]} (${pv.d})` : pv?.s === 'duvida' ? `Chave guardada, mas o teste falhou (${pv.d})` : p?.por === 'chave' && p.ate > Date.now() ? 'Chave não aceita' : k === 'router' && !ms.length ? 'Chave guardada' : n ? `${pv?.s === 'ok' ? 'Chave funcionando' : 'Chave guardada'}: ${n} de ${ms.length} modelos livres` : 'Descansando até a cota voltar'; e.className = !chaves[k] || pv?.s === 'testando' ? '' : pv?.s === 'recusada' || pv?.s === 'duvida' ? 'ruim' : n ? 'bom' : ''; } dlg.querySelector('#cult').textContent = (ultimo ? `Quem respondeu por último: ${ultimo}. ` : '') + (falha ? `Última falha: ${falha}.` : ''); };
const abreCerebros = () => { if (!dlg) return; document.body.classList.remove('ab'); pinta(); if (!dlg.open) dlg.showModal(); };
addEventListener('DOMContentLoaded', () => { dlg = document.getElementById('dcer');
  dlg.querySelector('#clista').innerHTML = Object.entries(CASAS).map(([k, c], i) => `<li><b>${i + 1}. ${c.nome}</b> <small>${c.dono}</small><span data-s="${k}"></span><div class="dl"><input type="password" id="ch-${k}" data-k="${k}" placeholder="Cole a chave aqui" aria-label="Chave de ${c.nome}" autocomplete="off" autocapitalize="off" spellcheck="false"><a href="${c.link}" target="_blank" rel="noopener">Pegar chave</a></div></li>`).join('');
  dlg.querySelectorAll('input').forEach(i => { if (chaves[i.dataset.k]) i.placeholder = 'Chave guardada. Cole outra para trocar'; const salva = () => { const k = i.dataset.k, v = i.value.replace(/\s+/g, ''); if (!v) return; chaves = { ...chaves, [k]: v }; guarda.poe('chaves', chaves); for (const q in pausas) if (q === k || q.startsWith(k + ':')) delete pausas[q]; guarda.poe('pausas', pausas); i.value = ''; i.placeholder = 'Chave guardada. Cole outra para trocar'; testa(k); if (k === 'router') abertos().then(pinta); }; i.salva = salva; i.addEventListener('change', salva); i.addEventListener('paste', () => setTimeout(salva, 50)); });
  document.getElementById('bcer').addEventListener('click', abreCerebros); document.getElementById('fechac').addEventListener('click', () => { dlg.querySelectorAll('input').forEach(i => i.salva()); dlg.close(); }); document.getElementById('apagac').addEventListener('click', () => { chaves = {}; prova = {}; guarda.poe('prova', prova); guarda.poe('chaves', chaves); dlg.querySelectorAll('input').forEach(i => i.placeholder = 'Cole a chave aqui'); pinta(); });
  if (!Object.values(chaves).some(Boolean)) setTimeout(abreCerebros, 600); else Promise.all(Object.keys(chaves).map(testa)).then(r => { if (r.length && r.every(s => s === 'recusada')) abreCerebros(); }); });
}
