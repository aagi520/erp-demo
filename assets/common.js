
const D = window.DATA;
const nf = n => Number(n).toLocaleString('en-US');
const money = n => 'NT$ ' + nf(Math.round(n));
const yi = n => (n/100000000).toFixed(2) + ' 億';
const wan = n => nf(Math.round(n/10000)) + ' 萬';
const K = D.kpi;
const INS = (window.buildInsights ? window.buildInsights(D) : {});

function sidebar(active){
  const nav = `<a href="index.html" data-pg="index.html"><span class="ic">◧</span>總覽</a><a href="buyers.html" data-pg="buyers.html"><span class="ic">◔</span>買家管理</a><a href="acquisition.html" data-pg="acquisition.html"><span class="ic">▤</span>收購進車</a><a href="inventory.html" data-pg="inventory.html"><span class="ic">▦</span>車輛庫存</a><a href="sales.html" data-pg="sales.html"><span class="ic">◈</span>成交分析</a><a href="finance.html" data-pg="finance.html"><span class="ic">$</span>財會收付</a>`;
  document.getElementById('side').innerHTML =
   `<div class="brand"><svg class="logo" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8c878"/><stop offset="1" stop-color="#c9a14a"/></linearGradient></defs><g fill="url(#lg)"><polygon points="8,72 20,72 32,28 20,28"/><polygon points="30,72 42,72 54,28 42,28"/><polygon points="52,72 64,72 76,28 64,28"/><polygon points="74,40 86,40 92,28 80,28"/><polygon points="70,58 82,58 88,46 76,46"/></g></svg><div><h1>JD RESERVA</h1><div class="cn">金 帝 國 際</div></div></div>
    <div class="tt">PREMIUM PRE-OWNED</div>
    <nav class="nav">${nav}</nav>
    <div class="foot">金帝國際車業有限公司<br>ERP 營運網站 · 離線版<br>資料 ${D.monthly[0].ym} ~ ${D.monthly[D.monthly.length-1].ym}</div>`;
  document.querySelectorAll('.nav a').forEach(a=>{ if(a.dataset.pg===active) a.classList.add('active'); });
}
function kpiCards(el, arr){
  document.getElementById(el).innerHTML = arr.map(x=>{
    const has = INS[x.lab];
    const btn = has ? `<button class="ins-btn" data-k="${x.lab}" title="AI 洞見">✦ AI 洞見</button>` : '';
    return `<div class="kpi ${x.g?'g':''}"><div class="lab">${x.lab}</div>
    <div class="val">${x.val}${x.unit?'<small>'+x.unit+'</small>':''}</div>
    <div class="sub">${x.sub||''}</div>${btn}</div>`;}).join('');
  document.querySelectorAll(`#${el} .ins-btn`).forEach(b=>
    b.addEventListener('click', ()=>openInsight(b.dataset.k)));
}

function ensureModal(){
  if(document.getElementById('insModal')) return;
  const m = document.createElement('div');
  m.id='insModal'; m.className='ins-modal';
  m.innerHTML =
   `<div class="ins-box">
      <button class="ins-close" id="insClose">✕</button>
      <div class="ins-tag">✦ AI 營運洞見 · 企業主視角</div>
      <h3 id="insTitle"></h3>
      <div class="ins-metric" id="insMetric"></div>
      <div class="ins-sec"><div class="ins-h q">問題分析</div><p id="insProblem"></p></div>
      <div class="ins-sec"><div class="ins-h s">問題來源</div><p id="insSource"></p></div>
      <div class="ins-sec"><div class="ins-h a">建議對策</div><ul id="insActions"></ul></div>
      <div class="ins-note">＊洞見依本儀表板數據自動生成，供決策參考，非財務簽證。</div>
    </div>`;
  document.body.appendChild(m);
  m.addEventListener('click', e=>{ if(e.target===m) closeInsight(); });
  document.getElementById('insClose').addEventListener('click', closeInsight);
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeInsight(); });
}
function openInsight(key){
  const d = INS[key]; if(!d) return;
  ensureModal();
  document.getElementById('insTitle').textContent = d.title || key;
  document.getElementById('insMetric').textContent = '指標：' + key;
  document.getElementById('insProblem').textContent = d.problem;
  document.getElementById('insSource').textContent = d.source;
  document.getElementById('insActions').innerHTML = d.actions.map(a=>`<li>${a}</li>`).join('');
  document.getElementById('insModal').classList.add('show');
}
function closeInsight(){
  const m=document.getElementById('insModal'); if(m) m.classList.remove('show');
}
function donut(el, rate, label){
  const R=68,C=2*Math.PI*R,off=C*(1-rate/100);
  document.getElementById(el).innerHTML =
   `<svg width="170" height="170" viewBox="0 0 170 170" style="transform:rotate(-90deg)">
      <circle cx="85" cy="85" r="${R}" fill="none" stroke="#2a2a2e" stroke-width="17"/>
      <circle cx="85" cy="85" r="${R}" fill="none" stroke="#5ad19a" stroke-width="17"
        stroke-dasharray="${C}" stroke-dashoffset="${off}" stroke-linecap="round"/>
    </svg><div class="c"><b>${rate}%</b><span>${label}</span></div>`;
}
function dualChart(el){
  const bm = Object.fromEntries(D.buy_monthly.map(m=>[m.ym,m.amount]));
  const ms = D.monthly.map(m=>({ym:m.ym,s:m.amount,b:bm[m.ym]||0}));
  const mx = Math.max(...ms.map(m=>Math.max(m.s,m.b)));
  document.getElementById(el).innerHTML = ms.map(m=>
   `<div class="col" title="${m.ym}&#10;成交 ${money(m.s)}&#10;收購 ${money(m.b)}">
      <div class="pair"><div class="bar b1" style="height:${(m.s/mx*100).toFixed(1)}%"></div>
      <div class="bar b2" style="height:${(m.b/mx*100).toFixed(1)}%"></div></div>
      <div class="xl">${m.ym.slice(2)}</div></div>`).join('');
}
function singleChart(el, series, cls){
  const mx=Math.max(...series.map(m=>m.amount));
  document.getElementById(el).innerHTML = series.map(m=>
   `<div class="col" title="${m.ym}：${money(m.amount)}">
      <div class="pair"><div class="bar single ${cls}" style="height:${(m.amount/mx*100).toFixed(1)}%"></div></div>
      <div class="xl">${m.ym.slice(2)}</div></div>`).join('');
}
function salesTable(el){
  const mx=Math.max(...D.by_sales.map(s=>s.amount));
  document.querySelector(el+' tbody').innerHTML = D.by_sales.map(s=>{
    const cr=s.custs?(s.converted/s.custs*100).toFixed(0):0;
    return `<tr><td>${s.sales}</td><td class="r">${s.custs}</td><td class="r">${s.converted}</td>
     <td class="r">${cr}%</td><td class="r">${nf(s.amount)}</td>
     <td><div class="mini-bar"><i style="width:${(s.amount/mx*100).toFixed(1)}%"></i></div></td></tr>`;}).join('');
}
