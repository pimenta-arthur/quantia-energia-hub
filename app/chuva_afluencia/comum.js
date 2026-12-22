/* Funções comuns às páginas de chuva (index.html: morning call; modelos.html: assertividade).
   Carregar depois de ../padrao/graficos.js e dados.js. */
const D = DADOS;
const BAC = Object.fromEntries(D.bacias.map(b => [b.id, b]));
const HOJE = D.rodadas[D.rodadas.length - 1];
const ONTEM = D.rodadas[D.rodadas.length - 2];
const PRIO = Object.values(D.regioes).flat();
const NOMES = { ...D.produtos, consenso: "Consenso (média das médias)", persistencia: "Persistência (chuva de ontem)", chuva_zero: "Chuva zero" };

const somaDias = (s, k) => { const d = new Date(s + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
const difDias = (a, b) => Math.round((new Date(a + "T00:00:00Z") - new Date(b + "T00:00:00Z")) / 864e5);
const nomeRodada = r => (r === HOJE ? "hoje" : difDias(HOJE, r) === 1 ? "ontem" : dataBr(r));
const diaMes = s => dataBr(s).slice(0, 5);

/** rodada de um produto disponível até a data `ate`: a do dia ou, se ainda não saiu (EC45 antes das ~10h), a mais recente (D008) */
function rodadaDe(prod, ate) {
  const rs = Object.keys(D.previsao[prod] || {}).filter(r => r <= ate).sort();
  return rs.length ? rs[rs.length - 1] : null;
}
/** chuva prevista (mm) pela rodada `rod` para o dia-alvo `alvo`: d_k da rodada D = MERGE de D+k+1 (F007) */
function prevDia(prod, rod, bacia, alvo) {
  const v = D.previsao[prod]?.[rod]?.mm[bacia]?.[difDias(alvo, rod) - 1];
  return v == null ? null : v;
}
/** acumulado (mm) nos dias-alvo HOJE+a … HOJE+b; null se faltar algum dia */
function prevJanela(prod, rod, bacia, [a, b]) {
  let s = 0;
  for (let i = a; i <= b; i++) { const v = prevDia(prod, rod, bacia, somaDias(HOJE, i)); if (v == null) return null; s += v; }
  return s;
}
const rotJanela = ([a, b]) => `D+${a} a D+${b} (${diaMes(somaDias(HOJE, a))} a ${diaMes(somaDias(HOJE, b))})`;
const marcarAbas = (id, v) => document.querySelectorAll(`#${id} button`).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
function aoClicarAba(id, f) { document.getElementById(id).addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) f(b.dataset.v); }); }
