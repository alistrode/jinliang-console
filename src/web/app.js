const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const STATUSES = ["未提交", "阻塞", "已投", "已收录", "被拒", "不适用"];
const PILL = { "待审核": "", "待处理": "", "已收录": "listed", "已上线": "listed", "被拒": "rejected" };
const SECS = { endpoints: "sec-endpoints", sent: "sec-sent", blocked: "sec-blocked", ledger: "sec-ledger", assets: "sec-assets" };

let state = { site: {}, submissions: [], ledger: [], lastProbe: null };
let probeHistory = [];

function toast(m) {
  const t = $("#toast");
  t.textContent = m;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 1600);
}

async function api(path, body) {
  const opt = body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {};
  const r = await fetch(path, opt);
  if (!r.ok) throw new Error("HTTP " + r.status);
  return r.json();
}

/* ---------------- 首屏 ---------------- */
function renderHero() {
  const p = state.lastProbe;
  const total = p ? p.total : 7;
  const passed = p ? p.passed : 0;
  const blocked = state.ledger.filter(r => r.status === "阻塞").length;
  const sent = state.submissions.length;
  const unsent = state.ledger.filter(r => r.status === "未提交").length;

  const failed = p ? p.results.filter(r => !r.ok) : [];
  const core = failed.filter(r => ["/pricing", "/api/pricing", "/api/status", "/"].includes(r.path));

  let verdict, why;
  if (!p) {
    verdict = '先跑一次自检';
    why = `还不知道站点对匿名访客长什么样。<b>7 个端点</b>里有几个要登录，直接决定后面 <b>${blocked} 家</b>能不能投。`;
  } else if (ratio(p) < 1) {
    verdict = '先开门，<span class="soft">再投</span>';
    why = `7 个端点里 <b>${total - passed} 个</b>还躲在登录后面 —— 人工核站的 <b>${blocked} 家</b>现在投等于送拒。` +
      (core.length ? `先修这三个就够：<b>${[...new Set(core.map(r => r.path))].slice(0, 3).join('</b>、<b>')}</b>。` : '');
  } else {
    verdict = '门开了，<span class="soft">可以投</span>';
    why = `端点全部通过，<b>${blocked} 家</b>可以开始投；已投的 <b>${sent} 家</b>在等审核回执。`;
  }

  $("#verdict").innerHTML = verdict;
  $("#why").innerHTML = why;

  const cls = (b) => b ? "ok" : (p && ratio(p) >= .5 ? "" : "bad");
  $("#metrics").innerHTML = [
    `<div class="metric ${cls(ratio(p) === 1)}"><b>${passed}<i>/${total}</i></b><span>开门度</span></div>`,
    `<div class="metric"><b>${sent}</b><span>已投</span></div>`,
    `<div class="metric ${blocked ? "dim" : "ok"}"><b>${blocked}</b><span>阻塞</span></div>`,
    `<div class="metric dim"><b>${unsent}</b><span>待投</span></div>`,
  ].join("");

  $("#stamp").textContent = p
    ? "自检 " + new Date(p.ts * 1000).toLocaleString("zh-CN", { month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    : "未自检";

  $("#n-endpoints").textContent = passed === total ? "全通过" : `${total - passed} 个还挡着`;
  $("#n-sent").textContent = sent ? `${sent} 家等回执` : "还没投";
  $("#n-blocked").textContent = blocked ? `${blocked} 家等开门` : "没有";
  $("#n-ledger").textContent = `${state.ledger.length} 家里 ` + state.ledger.filter(r => r.status === "已投").length + " 已投";
}

const ratio = p => p ? p.passed / p.total : 0;

/* ---------------- 端点 ---------------- */
function renderProbe() {
  const p = state.lastProbe;
  const tb = $("#probe-tbl tbody");
  if (!p) { tb.innerHTML = '<tr><td class="note">还没有自检记录。</td></tr>'; return; }
  tb.innerHTML = p.results.map(r => `
    <tr>
      <td class="k mono">${r.path}</td>
      <td class="v ${r.ok ? "ok" : "bad"}">${r.ok ? "通" : "挡"} <span class="note">${r.code || "ERR"} / ${r.want}</span></td>
      <td class="note">${r.ms} ms</td>
      <td class="note">${(r.body || r.name || "").slice(0, 70)}</td>
    </tr>`).join("");
  renderSpark();
}

function renderSpark() {
  const rows = probeHistory.slice().reverse().slice(-40);
  $("#spark").style.display = rows.length > 1 ? "flex" : "none";
  $("#spark").innerHTML = rows.map(r => {
    const pct = Math.round(r.passed / r.total * 100);
    const cls = pct === 100 ? "full" : pct >= 50 ? "mid" : "";
    return `<i class="${cls}" style="height:${Math.max(4, Math.round(pct / 100 * 34))}px" title="${r.passed}/${r.total}"></i>`;
  }).join("");
  $("#spark-cap").textContent = rows.length > 1
    ? `${rows.length} 次自检，左旧右新`
    : "每次自检一根柱，越高越通透";
}

/* ---------------- 已投 ---------------- */
function renderSubs() {
  const box = $("#subs");
  if (!state.submissions.length) { box.innerHTML = '<p class="foot">还没有投递记录。</p>'; return; }
  box.innerHTML = state.submissions.map(s => `
    <div class="sent-item" data-id="${s.id}">
      <div class="sent-head">
        <span class="sent-name">${s.name}</span>
        <span class="pill ${PILL[s.status] || ""}">${s.status}</span>
      </div>
      <div class="sent-grid">
        <b>回执</b><span class="mono">${s.ref || "—"}</span>
        <b>记录</b><span>${s.note || "—"}</span>
      </div>
      <textarea class="sent-next" data-edit="nextAction" rows="2" spellcheck="false">${s.nextAction || ""}</textarea>
      <div class="sent-acts">
        <button class="link" data-save="${s.id}">保存</button>
        <a class="link" href="${s.url}" target="_blank" rel="noopener">打开后台</a>
      </div>
    </div>`).join("");
}

/* ---------------- 阻塞 ---------------- */
function renderBlocked() {
  const rows = state.ledger.filter(r => r.status === "阻塞");
  $("#blocked").innerHTML = rows.length
    ? rows.map(r => `<div class="blocked-row"><span class="who">${r.name}</span><span class="why">${(r.note || r.need || "").replace(/^阻塞\s*·\s*/, "")}</span></div>`).join("")
    : '<p class="foot">没有阻塞项。</p>';
}

/* ---------------- 台账 ---------------- */
function renderLedger() {
  const q = $("#q").value.trim().toLowerCase();
  const f = $("#f-status").value;
  const all = state.ledger.map((r, i) => ({ ...r, _i: i }));
  const rows = all
    .filter(r => !f || r.status === f)
    .filter(r => !q || [r.name, r.url, r.note, r.entry].join(" ").toLowerCase().includes(q));

  $("#ledger-tbl tbody").innerHTML = rows.map(r => `
    <tr>
      <td class="k"><span class="dim">${r.name}</span><div class="mono">${r.url.replace(/^https?:\/\//, "")}</div></td>
      <td class="note">${r.entry}</td>
      <td><select data-i="${r._i}">${STATUSES.map(s => `<option ${s === r.status ? "selected" : ""}>${s}</option>`).join("")}</select></td>
      <td><input data-i="${r._i}" value="${(r.note || "").replace(/"/g, "&quot;")}" placeholder="—"></td>
    </tr>`).join("");

  const counts = STATUSES.map(s => [s, all.filter(r => r.status === s).length]).filter(([, n]) => n);
  $("#ledger-foot").textContent = `共 ${all.length} 家 · 显示 ${rows.length} · ` + counts.map(([s, n]) => `${s} ${n}`).join(" / ");
}

async function saveLedger(index, patch) {
  await api("/api/ledger", { index, ...patch });
  state.ledger[index] = { ...state.ledger[index], ...patch };
  renderHero(); renderBlocked();
  toast("已保存");
}

/* ---------------- 交互 ---------------- */
function openSec(key) {
  const el = document.getElementById(SECS[key]);
  if (!el) return;
  el.open = true;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  window.history.replaceState(null, "", "#" + key);
}

async function runProbe() {
  const b = $("#btn-probe");
  b.disabled = true; b.textContent = "探测中…";
  try {
    const p = await api("/api/probe", {});
    state.lastProbe = p;
    probeHistory = await api("/api/history");
    renderHero(); renderProbe();
    toast(`${p.passed}/${p.total} 通过`);
  } catch (e) {
    toast("自检失败：" + e.message);
  } finally {
    b.disabled = false; b.textContent = "重新自检";
  }
}

document.addEventListener("click", async e => {
  const t = e.target;
  if (t.id === "btn-probe") return runProbe();
  if (t.dataset.open) return openSec(t.dataset.open);
  if (t.dataset.copy) {
    const txt = $("#" + t.dataset.copy).textContent;
    try { await navigator.clipboard.writeText(txt); toast("已复制"); }
    catch { toast("请手动选中复制"); }
    return;
  }
  if (t.dataset.save) {
    const val = t.closest(".sent-item").querySelector('[data-edit="nextAction"]').value;
    await api("/api/submissions", { id: t.dataset.save, nextAction: val });
    const s = state.submissions.find(x => x.id === t.dataset.save);
    if (s) s.nextAction = val;
    toast("已保存");
  }
});

document.addEventListener("change", e => {
  const t = e.target;
  if (t.tagName === "SELECT" && t.dataset.i !== undefined) saveLedger(+t.dataset.i, { status: t.value });
  if (t.tagName === "INPUT" && t.dataset.i !== undefined) saveLedger(+t.dataset.i, { note: t.value });
});

$("#q").addEventListener("input", renderLedger);
$("#f-status").addEventListener("change", renderLedger);

/* ---------------- 启动 ---------------- */
(async function init() {
  try {
    state = await api("/api/overview");
    probeHistory = await api("/api/history");
    renderHero();
    renderProbe();
    renderSubs();
    renderBlocked();
    renderLedger();
    const h = (location.hash || "").replace("#", "");
    if (SECS[h]) document.getElementById(SECS[h]).open = true;
  } catch (e) {
    $("#verdict").textContent = "读不到本地服务";
    $("#why").textContent = "确认 start.cmd 还开着，然后刷新。";
  }
})();
