(function () {
  'use strict';

  const template = [
    ['Kitchen', 'Cabinet doors', 'Splashback & tiles', 'Sink & taps', 'Benchtop'],
    ['Bathroom', 'Shower screen', 'Basin & vanity', 'Floor tiles', 'Towel rails'],
    ['Living room', 'Walls & paint', 'Flooring', 'Windows', 'Blinds'],
    ['Entry', 'Door & lock', 'Intercom', 'Skirting boards', 'Keys handed over']
  ];

  const words = {
    Kitchen:'厨房', Bathroom:'浴室', 'Living room':'客厅', Entry:'玄关',
    'Cabinet doors':'橱柜门', 'Splashback & tiles':'防溅墙及瓷砖', 'Sink & taps':'水槽及水龙头', Benchtop:'台面',
    'Shower screen':'淋浴隔断', 'Basin & vanity':'洗手盆及浴室柜', 'Floor tiles':'地砖', 'Towel rails':'毛巾架',
    'Walls & paint':'墙面及油漆', Flooring:'地板', Windows:'窗户', Blinds:'百叶窗',
    'Door & lock':'入户门及门锁', Intercom:'对讲机', 'Skirting boards':'踢脚线', 'Keys handed over':'钥匙交接',
    'Hairline crack in the tile above the sink. Replace before handover.':'水槽上方瓷砖有细裂纹，交接前需更换。',
    'Paint scuff next to the balcony door. Touch up the wall.':'阳台门旁墙面有擦痕，需要补漆。',
  };
  const enStatuses = {pass:'Pass', issue:'Issue', na:'N/A', open:'Pending'};
  const zhStatuses = {pass:'通过', issue:'问题', na:'不适用', open:'待查'};
  const label = (s, zh) => zh && Object.hasOwn(words, s) ? words[s] : s;
  const status = (s, zh) => (zh ? zhStatuses : enStatuses)[s];
  const check = name => ({name, state:'open', note:'', photo:''});
  function blank(date) {
    return {version:1, sample:false, site:'', client:'', address:'', date, ref:'',
      areas:template.map(([name,...items]) => ({name, items: items.map(check)}))};
  }
  function sample() {
    const data = Object.assign(blank('2026-12-12'), {sample:true, site:'Harbour Apartments',
      client:'Rowan Studio', address:'Unit 04, Fitzroy VIC', ref:'SN-024'});
    const items = data.areas.flatMap(a => a.items);
    for (const i of [0,2,4,5,6,9,10]) items[i].state='pass';
    items[7].state='na';
    Object.assign(items[1], {state:'issue', photo:'illustration',
      note:'Hairline crack in the tile above the sink. Replace before handover.'});
    Object.assign(items[8], {state:'issue',note:'Paint scuff next to the balcony door. Touch up the wall.'});
    return data;
  }
  function stats(items) {
    const totals = {pass:0, issue:0, open:0, na:0, total:items.length};
    for (const item of items) totals[item.state]++;
    totals.done = totals.total - totals.open;
    return totals;
  }
  function summary(data) {
    return stats(data.areas.flatMap(a=>a.items));
  }

  // Rebuild a whitelisted structure before using a draft in the UI or report.
  function parse(source) {
    const fail = () => { throw new Error('Invalid or oversized SiteNote draft.'); };
    if (typeof source !== 'string' || source.length > 24000000) fail();
    const d = JSON.parse(source);
    function str(v, max=100, required=false) {
      if (typeof v !== 'string' || v.length > max || (required && !v.trim())) fail();
      return v;
    }
    function list(arr, limit) {
      if (!Array.isArray(arr) || !arr.length || arr.length>limit) fail();
      return arr;
    }
    if (d.version !== 1 || typeof d.sample !== 'boolean' || typeof d.date !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !Number.isFinite(Date.parse(d.date)) ||
        new Date(d.date).toISOString().slice(0,10) !== d.date) fail();
    return {version:1, sample:d.sample, site:str(d.site,100,true), client:str(d.client),
      address:str(d.address,150), date:d.date, ref:str(d.ref,30),
      areas:list(d.areas,24).map(a => ({name:str(a.name,60,true), items:list(a.items,60).map(i => {
        if (!Object.hasOwn(zhStatuses, i.state) || typeof i.state !== 'string') fail();
        const photo=str(i.photo,1500000);
        if (photo && photo !== 'illustration' && !/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(photo)) fail();
        return {name:str(i.name,100,true), state:i.state, note:str(i.note,1200), photo};
      })}))};
  }

  // Encode all user text, even when the draft was created on this device.
  const esc = s => String(s).replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function report(data, zh, illustration) {
    const t = (en,cn) => zh ? cn : en;
    const l = s => esc(label(s,zh));
    const s = summary(data);
    return `<article class="report">
      <header><b>SiteNote</b> ${t('Condition report','现场状况报告')} <span>${esc(data.ref)}</span></header>
      ${data.sample?`<strong>${t('Fictional example','虚构示例')}</strong>`:''}
      <h1>${esc(data.site)}</h1>
      <p>${[data.address,data.client,data.date].filter(Boolean).map(esc).join('  ·  ')}</p>
      <div class="totals"><b>${s.done}/${s.total} ${t('checked','已检查')}</b>${['pass','issue','na','open'].map(k=>`<span>${status(k,zh)} · ${s[k]}</span>`).join('')}</div>
      ${data.areas.map((a,j)=>`<section><h2>${String(j+1).padStart(2,'0')} &nbsp; ${l(a.name)}</h2>
        ${a.items.map(i=>`<div class="line">
          <b>${l(i.name)}</b><strong class="${i.state}">${status(i.state,zh)}</strong>
          <div>${l(i.note)}${i.photo ? `<figure><img alt="" src="${esc(i.photo==='illustration'?illustration:i.photo)}">${i.photo==='illustration'?`<figcaption>${t('Illustration','示意图')}</figcaption>`:''}</figure>`:''}</div>
        </div>`).join('')}</section>`).join('')}
    </article>`;
  }

  globalThis.SiteNote = {blank,sample,stats,summary,parse,esc,label,status,check,report};
  if (typeof module !== 'undefined' && module.exports) module.exports = globalThis.SiteNote;
})();
