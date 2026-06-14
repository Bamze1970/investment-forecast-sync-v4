import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, setDoc, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const DATA = {"assets": [{"name": "Gold", "group": "Precious Metals", "quantityMode": "grams_input_toz_price", "quantityLabel": "грам", "priceLabel": "€/тр. унция", "quantity": 500.0, "currentValue": 67290.709, "low4yValue": 97786.858, "base4yValue": 139695.511, "high4yValue": 181604.165, "sourceQuantityNote": "Количество в грамове; цената е в €/тр. унция.", "baseUnitPrice": 4185.9500124741}, {"name": "Silver", "group": "Precious Metals", "quantityMode": "grams_input_toz_price", "quantityLabel": "грам", "priceLabel": "€/тр. унция", "quantity": 4100.0, "currentValue": 7638.109, "low4yValue": 8618.842, "base4yValue": 13901.359, "high4yValue": 19183.875, "sourceQuantityNote": "Количество в грамове; цената е в €/тр. унция.", "baseUnitPrice": 57.9443283116}, {"name": "onemarkets BlackRock Global Equity Dynamic Opportunities", "group": "Funds", "quantityMode": "direct_units", "quantityLabel": "дял", "priceLabel": "€/дял", "quantity": 12.975767769264312, "currentValue": 2083.0, "low4yValue": 26826.446, "base4yValue": 32405.121, "high4yValue": 36503.446, "sourceQuantityNote": "Количество в дялове.", "baseUnitPrice": 160.53}, {"name": "onemarkets J.P. Morgan US Equities Fund", "group": "Funds", "quantityMode": "direct_units", "quantityLabel": "дял", "priceLabel": "€/дял", "quantity": 14.268702717848138, "currentValue": 2037.0, "low4yValue": 26777.962, "base4yValue": 32333.821, "high4yValue": 36409.33, "sourceQuantityNote": "Количество в дялове.", "baseUnitPrice": 142.76}, {"name": "AMUNDI FUNDS ASIA EQUITY FOCUS - A EUR (C)", "group": "Funds", "quantityMode": "direct_units", "quantityLabel": "дял", "priceLabel": "€/дял", "quantity": 12.843520048055263, "currentValue": 3421.0, "low4yValue": 6293.699, "base4yValue": 8220.228, "high4yValue": 10027.746, "sourceQuantityNote": "Количество в дялове.", "baseUnitPrice": 266.36}, {"name": "AMUNDI FUNDS CHINA EQUITY - A EUR (C)", "group": "Funds", "quantityMode": "direct_units", "quantityLabel": "дял", "priceLabel": "€/дял", "quantity": 170.6529713866471, "currentValue": 2326.0, "low4yValue": 4914.7, "base4yValue": 6522.947, "high4yValue": 7983.159, "sourceQuantityNote": "Количество в дялове.", "baseUnitPrice": 13.63}, {"name": "AMUNDI FUNDS US PIONEER FUND - A EUR (C)", "group": "Funds", "quantityMode": "direct_units", "quantityLabel": "дял", "priceLabel": "€/дял", "quantity": 213.26566328316414, "currentValue": 6093.0, "low4yValue": 11345.838, "base4yValue": 15344.173, "high4yValue": 19134.55, "sourceQuantityNote": "Количество в дялове.", "baseUnitPrice": 28.57}, {"name": "Solana", "group": "Crypto", "quantityMode": "direct_units", "quantityLabel": "SOL", "priceLabel": "€/SOL", "quantity": 155.0, "currentValue": 10447.0, "low4yValue": 25575.0, "base4yValue": 44175.0, "high4yValue": 80600.0, "special": "solana", "sourceQuantityNote": "Количество в SOL.", "baseUnitPrice": 67.4}], "horizons": [{"key": "week", "title": "1 седмица"}, {"key": "month", "title": "1 месец"}, {"key": "q1", "title": "Q1"}, {"key": "q2", "title": "Q2"}, {"key": "q3", "title": "Q3"}, {"key": "q4", "title": "Q4"}, {"key": "y1", "title": "1 година"}, {"key": "y2", "title": "2 години"}, {"key": "y3", "title": "3 години"}, {"key": "y4", "title": "4 години"}], "solHorizonPrices": {"month": {"low": 58.0, "base": 67.4, "high": 88.0}, "q1": {"low": 64.0, "base": 74.0, "high": 98.0}, "q2": {"low": 70.0, "base": 82.0, "high": 115.0}, "q3": {"low": 75.0, "base": 89.0, "high": 130.0}, "q4": {"low": 80.0, "base": 96.0, "high": 145.0}, "y1": {"low": 82.0, "base": 105.0, "high": 165.0}, "y2": {"low": 95.0, "base": 148.0, "high": 240.0}, "y3": {"low": 130.0, "base": 215.0, "high": 360.0}, "y4": {"low": 165.0, "base": 285.0, "high": 520.0}}, "troyOunceGrams": 31.1034768, "solanaInvestedCost": 14500.0, "note": "Тази версия връща хоризонтите 1 седмица, 1 месец, Q1, Q2, Q3, Q4, 1Y, 2Y, 3Y и 4Y. За 1 седмица няма отделни source прогнози, затова се показва текущата стойност. За месец–3Y Solana използва наличните прогнози, а останалите активи се показват по текущи стойности. За 4Y се използват low/base/high стойностите за всички активи.", "firebase": {"apiKey": "AIzaSyCcjmxbbX7PXBFpNdmnMbb-syDR4YmSJWU", "authDomain": "investment-forecast-sync.firebaseapp.com", "projectId": "investment-forecast-sync", "storageBucket": "investment-forecast-sync.firebasestorage.app", "messagingSenderId": "1000194711035", "appId": "1:1000194711035:web:84a23189429ec96ae293f5e"}};
const STORAGE_KEY = 'inv-sync-store-v4';
const SETTINGS_KEY = 'inv-sync-settings-v4';
let db = null;
let activePortfolioId = '';
let unsub = null;
let suppressRemoteWrite = false;
let selectedScenario = 'base';

const dashboardView = document.getElementById('dashboardView');
const contentView = document.getElementById('contentView');
const statusBar = document.getElementById('statusBar');
const syncBtn = document.getElementById('syncBtn');
const resetBtn = document.getElementById('resetBtn');
const syncModal = document.getElementById('syncModal');
const portfolioIdInput = document.getElementById('portfolioIdInput');
const saveSyncBtn = document.getElementById('saveSyncBtn');
const closeSyncBtn = document.getElementById('closeSyncBtn');
const navDashboard = document.getElementById('navDashboard');
const navUnits = document.getElementById('navUnits');
const navHorizons = document.getElementById('navHorizons');
const navSolana = document.getElementById('navSolana');

const fmtEuro = (v) => new Intl.NumberFormat('bg-BG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) + ' €';
const fmtNum = (v) => new Intl.NumberFormat('bg-BG', { minimumFractionDigits: 2, maximumFractionDigits: 6 }).format(v);
const colors = ['#1565C0','#2E7D32','#F9A825','#D32F2F','#6A1B9A','#00838F','#EF6C00','#455A64'];

function setStatus(text){ statusBar.textContent = text; }
function showModal(){ syncModal.classList.remove('hidden'); syncModal.style.display='flex'; syncModal.setAttribute('aria-hidden','false'); }
function hideModal(){ syncModal.classList.add('hidden'); syncModal.style.display='none'; syncModal.setAttribute('aria-hidden','true'); }
function setNav(key){ [navDashboard,navUnits,navHorizons,navSolana].forEach(x=>x.classList.remove('active')); if(key==='dashboard')navDashboard.classList.add('active'); if(key==='units')navUnits.classList.add('active'); if(key==='horizons')navHorizons.classList.add('active'); if(key==='solana')navSolana.classList.add('active'); }

function defaultStore(){ return { qty:Object.fromEntries(DATA.assets.map(a=>[a.name,a.quantity])), unitPrice:Object.fromEntries(DATA.assets.map(a=>[a.name,a.baseUnitPrice])) }; }
function getStore(){ try { const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}'); return { ...defaultStore(), ...parsed, qty: { ...Object.fromEntries(DATA.assets.map(a=>[a.name,a.quantity])), ...(parsed.qty||{}) }, unitPrice: { ...Object.fromEntries(DATA.assets.map(a=>[a.name,a.baseUnitPrice])), ...(parsed.unitPrice||{}) } }; } catch { return defaultStore(); } }
function saveStore(store, writeRemote=true){ localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); if(writeRemote) syncToCloud(store); rerenderActive(); }
function getSettings(){ try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}'); } catch { return {}; } }
function saveSettings(s){ localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }
function qtyInputOf(name){ return Number(getStore().qty[name]); }
function unitPriceOf(name){ return Number(getStore().unitPrice[name]); }
function qtyUnits(asset){ return asset.quantityMode==='grams_input_toz_price' ? qtyInputOf(asset.name)/DATA.troyOunceGrams : qtyInputOf(asset.name); }
function currentValue(asset){ return qtyUnits(asset) * unitPriceOf(asset.name); }
function factor(asset){ const baseQty = asset.quantityMode==='grams_input_toz_price' ? asset.quantity / DATA.troyOunceGrams : asset.quantity; const base = baseQty * asset.baseUnitPrice; return currentValue(asset) / (base || 1); }
function totalCurrent(){ return DATA.assets.reduce((a,x)=>a + currentValue(x), 0); }

function scenarioSlices(hKey, sKey){
  return DATA.assets.map(asset=>{
    let value = 0;
    if(hKey === 'week') value = currentValue(asset);
    else if(hKey === 'y4') value = asset[sKey+'4yValue'] * factor(asset);
    else if(asset.special === 'solana'){
      const horizon = DATA.solHorizonPrices[hKey];
      if(horizon){
        const unitScale = unitPriceOf(asset.name)/asset.baseUnitPrice;
        value = qtyInputOf(asset.name) * horizon[sKey] * unitScale;
      } else value = currentValue(asset);
    } else value = currentValue(asset);
    return { name: asset.name, value };
  });
}
function totalFor(hKey, sKey){ return scenarioSlices(hKey, sKey).reduce((a,b)=>a+b.value,0); }
function pieSvg(slices){ const total=slices.reduce((a,b)=>a+b.value,0)||1; const cx=110, cy=110, r=100; let angle=-Math.PI/2; const parts=slices.map((s,i)=>{ const frac=s.value/total; const next=angle+frac*Math.PI*2; const x1=cx+Math.cos(angle)*r; const y1=cy+Math.sin(angle)*r; const x2=cx+Math.cos(next)*r; const y2=cy+Math.sin(next)*r; const large=frac>0.5?1:0; const path=`M ${cx} ${cy} L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z`; angle=next; return `<path d="${path}" fill="${colors[i % colors.length]}"></path>`; }).join(''); return `<svg class="pie-svg" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">${parts}</svg>`; }
function legendMarkup(slices){ const total=slices.reduce((a,b)=>a+b.value,0)||1; return slices.map((s,i)=>{ const pct=s.value/total*100; return `<div class="legend-item"><span class="swatch" style="background:${colors[i % colors.length]}"></span><div><div>${s.name}</div><div class="note">${fmtEuro(s.value)} • ${pct.toFixed(1)}%</div></div></div>`; }).join(''); }

function showDashboard(){
  setNav('dashboard'); dashboardView.classList.remove('hidden'); contentView.classList.add('hidden');
  dashboardView.innerHTML = `<section class="card"><h2 class="section-title">Dashboard</h2><p class="note">${DATA.note}</p><div class="grid grid-4"><div class="metric"><span>Текущ портфейл</span><strong>${fmtEuro(totalCurrent())}</strong></div><div class="metric"><span>4Y Low</span><strong>${fmtEuro(totalFor('y4','low'))}</strong></div><div class="metric"><span>4Y Base</span><strong>${fmtEuro(totalFor('y4','base'))}</strong></div><div class="metric"><span>4Y High</span><strong>${fmtEuro(totalFor('y4','high'))}</strong></div></div><div class="grid grid-2" style="margin-top:12px"><button class="quick-btn" id="goUnits"><strong>Количество и цена</strong>Редактирай количествата и цените</button><button class="quick-btn" id="goHorizons"><strong>Хоризонти</strong>1 седмица, 1 месец, Q1, Q2, Q3, Q4, 1Y, 2Y, 3Y, 4Y</button></div></section><section class="card"><h2 class="section-title">Бързи бутони</h2><div class="quick-grid">${DATA.horizons.map(h=>`<button class="quick-btn horizon-open" data-key="${h.key}"><strong>${h.title}</strong>Base total: ${fmtEuro(totalFor(h.key,'base'))}</button>`).join('')}</div></section>`;
  document.getElementById('goUnits').addEventListener('click', showUnitsEditor);
  document.getElementById('goHorizons').addEventListener('click', showHorizonsList);
  dashboardView.querySelectorAll('.horizon-open').forEach(btn=>btn.addEventListener('click',()=>openHorizon(btn.dataset.key)));
}

function showUnitsEditor(){
  setNav('units'); dashboardView.classList.add('hidden'); contentView.classList.remove('hidden');
  contentView.innerHTML = `<section class="card"><h2 class="section-title">Количество и цена</h2><p class="note">Gold/Silver: количество в грамове, цена в €/тр. унция. 1 тройунция = ${fmtNum(DATA.troyOunceGrams)} г.</p><div class="table-wrap"><div class="unit-row head-row"><div>Инвестиция</div><div>Количество</div><div>Текущо в единици</div><div>Цена/ед.</div><div>Текуща стойност</div><div>4Y Base</div><div>Действие</div></div>${DATA.assets.map(a => `<div class="unit-row"><div><strong>${a.name}</strong><div class="group">${a.group} • количество: ${a.quantityLabel} • цена: ${a.priceLabel}</div><div class="small">${a.sourceQuantityNote||''}</div></div><div><input type="number" min="0" step="0.000001" class="qty-input" data-name="${a.name}" value="${qtyInputOf(a.name)}"></div><div><strong>${fmtNum(qtyUnits(a))}</strong><div class="small">${a.quantityMode==='grams_input_toz_price' ? 'тр. унции' : a.quantityLabel}</div></div><div><input type="number" min="0" step="0.000001" class="price-input" data-name="${a.name}" value="${unitPriceOf(a.name)}"></div><div><strong>${fmtEuro(currentValue(a))}</strong></div><div><strong>${fmtEuro(a.base4yValue * factor(a))}</strong></div><div><button class="primary save-btn" data-name="${a.name}">Запази</button></div></div>`).join('')}</div></section>`;
  contentView.querySelectorAll('.save-btn').forEach(btn => btn.addEventListener('click', () => saveRow(btn.dataset.name)));
}

function saveRow(name){
  const store = getStore();
  const qtyInput = contentView.querySelector(`.qty-input[data-name="${CSS.escape(name)}"]`);
  const priceInput = contentView.querySelector(`.price-input[data-name="${CSS.escape(name)}"]`);
  const q = Number(qtyInput.value); const p = Number(priceInput.value);
  if(!Number.isFinite(q) || q < 0 || !Number.isFinite(p) || p < 0) return;
  store.qty[name] = q; store.unitPrice[name] = p; saveStore(store, true);
}

function showHorizonsList(){
  setNav('horizons'); dashboardView.classList.add('hidden'); contentView.classList.remove('hidden');
  contentView.innerHTML = `<section class="card"><h2 class="section-title">Хоризонти</h2><p class="note">1 седмица използва текущата стойност, защото няма отделни source прогнози. За месец–3Y Solana използва наличните сценарии, а останалите активи са по текуща стойност. За 4Y всички активи използват low/base/high стойности.</p><div class="quick-grid">${DATA.horizons.map(h=>`<button class="quick-btn horizon-open" data-key="${h.key}"><strong>${h.title}</strong>Base total: ${fmtEuro(totalFor(h.key,'base'))}</button>`).join('')}</div></section>`;
  contentView.querySelectorAll('.horizon-open').forEach(btn=>btn.addEventListener('click',()=>openHorizon(btn.dataset.key)));
}

function openHorizon(key){
  setNav('horizons'); dashboardView.classList.add('hidden'); contentView.classList.remove('hidden');
  const h=DATA.horizons.find(x=>x.key===key); const tabs=[{id:'low',label:'Песимистичен'},{id:'base',label:'Основен'},{id:'high',label:'Оптимистичен'}];
  const slices=scenarioSlices(key,selectedScenario); const total=slices.reduce((a,b)=>a+b.value,0);
  contentView.innerHTML = `<section class="card"><h2 class="section-title">${h.title}</h2><p class="note">${key==='week' ? '1 седмица използва текущата стойност поради липса на отделни source прогнози.' : 'Промените по количества и цени се отразяват автоматично.'}</p><div class="tabs">${tabs.map(t=>`<button class="tab ${t.id===selectedScenario?'active':''}" data-tab="${t.id}">${t.label}</button>`).join('')}</div><div class="grid grid-2"><div class="metric"><span>Обща стойност</span><strong>${fmtEuro(total)}</strong></div><div class="metric"><span>Сценарий</span><strong>${tabs.find(t=>t.id===selectedScenario).label}</strong></div></div><div class="pie-grid" style="margin-top:16px"><div class="pie-card"><h3>${tabs.find(t=>t.id===selectedScenario).label}</h3><div class="pie-wrap"><div class="pie-box">${pieSvg(slices)}</div><div class="legend">${legendMarkup(slices)}</div></div></div></div></section>`;
  contentView.querySelectorAll('.tab').forEach(btn=>btn.addEventListener('click',()=>{selectedScenario=btn.dataset.tab; openHorizon(key);}));
}

function showSolana(){
  setNav('solana'); dashboardView.classList.add('hidden'); contentView.classList.remove('hidden');
  const qty=qtyInputOf('Solana'); const unit=unitPriceOf('Solana'); const monthBase = DATA.solHorizonPrices.month.base * (unit / DATA.assets.find(x=>x.name==='Solana').baseUnitPrice) * qty; const y4Base = totalFor('y4','base');
  contentView.innerHTML = `<section class="card"><h2 class="section-title">Solana</h2><div class="grid grid-2"><div class="card"><div class="row"><span>Количество</span><strong>${fmtNum(qty)} SOL</strong></div><div class="row"><span>Текуща цена</span><strong>${fmtEuro(unit)}</strong></div><div class="row"><span>Текуща стойност</span><strong>${fmtEuro(qty*unit)}</strong></div><div class="row"><span>1 месец (Base)</span><strong>${fmtEuro(monthBase)}</strong></div><div class="row"><span>4Y Base общ портфейл</span><strong>${fmtEuro(y4Base)}</strong></div></div></div></section>`;
}

function rerenderActive(){ if(navUnits.classList.contains('active')) showUnitsEditor(); else if(navHorizons.classList.contains('active')) showHorizonsList(); else if(navSolana.classList.contains('active')) showSolana(); else showDashboard(); }

async function setupSync(){
  try {
    const app = initializeApp(DATA.firebase);
    const auth = getAuth(app); db = getFirestore(app);
    await signInAnonymously(auth);
    const settings = getSettings();
    if(settings.portfolioId) connectPortfolio(settings.portfolioId); else setStatus('Sync готов. Натисни Sync и въведи Portfolio ID.');
  } catch(e) {
    console.error(e);
    setStatus('Грешка при Firebase login');
  }
}

function connectPortfolio(portfolioId){
  if(!db || !portfolioId) { setStatus('Липсва Firebase или Portfolio ID'); return; }
  activePortfolioId = portfolioId.trim();
  if(unsub) unsub();
  const ref = doc(db, 'portfolios', activePortfolioId);
  unsub = onSnapshot(ref, async (snap) => {
    if(!snap.exists()){
      await setDoc(ref, { store: getStore(), updatedAt: serverTimestamp() }, { merge: true });
      setStatus('Създаден нов cloud portfolio: ' + activePortfolioId);
      return;
    }
    const data = snap.data();
    if(data && data.store){
      suppressRemoteWrite = true;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.store));
      suppressRemoteWrite = false;
      rerenderActive();
      setStatus('Синхронизирано с cloud portfolio: ' + activePortfolioId);
    }
  }, (error) => {
    console.error(error);
    setStatus('Грешка при Firestore sync');
  });
}

async function syncToCloud(store){
  if(suppressRemoteWrite || !db || !activePortfolioId) return;
  const ref = doc(db, 'portfolios', activePortfolioId);
  try { await setDoc(ref, { store, updatedAt: serverTimestamp() }, { merge: true }); setStatus('Промените са качени: ' + activePortfolioId); } catch(e) { console.error(e); setStatus('Грешка при sync'); }
}

syncBtn.addEventListener('click', ()=>{ portfolioIdInput.value = getSettings().portfolioId || ''; showModal(); });
closeSyncBtn.addEventListener('click', ()=> hideModal());
saveSyncBtn.addEventListener('click', ()=>{ const portfolioId = portfolioIdInput.value.trim(); if(!portfolioId){ setStatus('Въведи Portfolio ID'); return; } saveSettings({ portfolioId }); hideModal(); connectPortfolio(portfolioId); });
resetBtn.addEventListener('click', ()=>{ const s = defaultStore(); saveStore(s, true); });
navDashboard.addEventListener('click', showDashboard); navUnits.addEventListener('click', showUnitsEditor); navHorizons.addEventListener('click', showHorizonsList); navSolana.addEventListener('click', showSolana);

hideModal(); showDashboard(); setupSync();
if('serviceWorker' in navigator) window.addEventListener('load', ()=>navigator.serviceWorker.register('./service-worker.js?v=4'));
