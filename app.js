'use strict';
const $ = id => document.getElementById(id);
const C = SiteNote;
const e = C.esc;
const dialog = $('dialog');
let data = C.sample(), room = 0, expanded = 1, zh = location.hash === '#zh', dirty = false, timer;
const t = (en, cn) => zh ? cn : en;
const local = s => e(C.label(s,zh));
const pad = i => String(i+1).padStart(2,'0');
const icons = {
  plus:'M12 5v14M5 12h14', edit:'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
  pass:'M4 12l5 5L20 6', issue:'M12 3L2 20h20zM12 9v4m0 3v.3', na:'M5 12h14',
  arrow:'M4 12h16m-7-7 7 7-7 7', next:'M9 5l7 7-7 7', down:'M5 9l7 7 7-7',
  camera:'M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 6 0 0 1 16 0',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  date:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16', save:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
  folder:'M3 16V4h7l2 3h9v4M2 20l3-9h17l-3 9z', lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  close:'M5 5l14 14M19 5 5 19', note:'M4 4h16v13H9l-5 4zM8 9h8m-8 4h5',
  kitchen:'M2 11h20M4 11v10h16V11M12 11v10M8 14h.3m7.7 0h.3M9 11V6a3 3 0 0 1 6 0',
  bath:'M2 12h20m-18 0v3q0 5 5 5h6q5 0 5-5v-3M6 12V6a3 3 0 0 1 6 0M8 20v2m8-2v2',
  sofa:'M5 10V8q0-4 4-4h6q4 0 4 4v2M2 13a3 3 0 0 1 6 0v1h8v-1a3 3 0 0 1 6 0v6H2zM5 19v2m14-2v2',
  entry:'M4 21h16M6 21V3h12v18m-4-9h.5', square:'M4 4h16v16H4z'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;
const btn = (action,label,cls='',attrs='') => `<button type="button" data-do="${action}" class="${cls}" ${attrs}>${label}</button>`;
const art = 'examples/tile.svg';
const exampleCaption = () => t('Illustration','示意图');
const binarySize = value => new Blob([JSON.stringify(value)]).size;
const limit = 24000000;

// A schematic for the four starter areas. Additional rooms get a list entry only.
function plan() {
  const rooms = ['M6 6h117v67H6z','M6 73h81v71H6z','M123 6h145v138H123z','M87 73h36v71H87z'];
  return `<svg class="plan" viewBox="0 0 274 150" aria-hidden="true">
    ${rooms.map((p,i)=>`<path d="${p}" stroke="none" fill="${room===i?'#fc7739':'#d9edff'}" fill-opacity="${room===i?'.33':'.055'}"/>`).join('')}
    <g stroke="#acc0d3" stroke-width="1.1">
      <path d="M6 23h16v32h70v18M35 58h22v12H35zM61 58h21v12H61zM70 64h4M6 6h19v16H6M39 61h4v5h-4zM49 61h4v5h-4z"/>
      <path d="M10 78h30v29H10zM10 78l30 29m0-29-30 29M10 115h17v25H10zM14 119h10v16H14zM44 140v-11a9 9 0 0 1 18 0v11"/>
      <path d="M99 140V116H87M123 95h-19M123 114a19 19 0 0 1-19-19M87 106H68m0 0a19 19 0 0 1 19-19M98 144v-21a21 21 0 0 1 21 21"/>
      <path d="M145 21h93v96h-93zM171 51h34v47h-34zM220 37h23v75h-23zM238 41h-18m0 65h18M238 37v75M220 73h18M130 39h10v69h-10zM241 124h24v16h-24z"/>
      <path d="M14 4h74v5H14zM159 4h78v5h-78zM266 22h5v98h-5z"/>
    </g>
    <path d="M14 6H6v138h92m21 0h149v-24m0-98V6h-31m-78 0H88m35 0v17m0 30v42m0 19v30M6 73h117m-36 0v14m0 19v38" stroke="#dce8f2" stroke-width="3.4"/>
    ${rooms[room]?`<path d="${rooms[room]}" stroke="#ff8849" stroke-width="2.5"/>`:''}
    ${[[63,32],[55,96],[188,74],[105,87]].map(([x,y],i)=>`<g transform="translate(${x} ${y})" stroke="none"><circle r="11" fill="${i===room?'#ff8142':'#152a3c'}"/><text y="4" text-anchor="middle" fill="${i===room?'#122639':'#fff'}" font-size="11" font-weight="700">${pad(i)}</text></g>`).join('')}
    ${rooms.map((path,i)=>`<path d="${path}" stroke="none" fill="transparent" data-do="room" data-i="${i}"/>`).join('')}
  </svg>`;
}
function sidebar(s) {
  return `<aside>
    <div class="overview">
      <div class="split"><b>${t('Inspection progress','检查进度')}</b><span>${s.done} / ${s.total}</span></div>
      <div class="progress"><div style="width:${s.done/s.total*100}%"></div></div>
      ${plan()}
      <div class="split stats"><span>${s.pass} ${t('passed','通过')}</span><span>${s.issue} ${t(s.issue===1?'issue':'issues','问题')}</span><span>${s.na} ${t('N/A','不适用')}</span><span>${s.open} ${t('pending','待查')}</span></div>
    </div>
    <div class="areas"><div class="split"><h3>${t('Areas','检查区域')}</h3>${btn('addRoom',icon('plus')+t('Add area','添加区域'),'link')}</div>
    <nav>${data.areas.map((a,i)=>{
      const count=C.stats(a.items);
      return btn('room',`${icon(['kitchen','bath','sofa','entry'][i]||'square')}<span>${local(a.name)}</span><small>${count.done}/${count.total}</small>${icon('next')}`,
        room===i?'current':'',`data-i="${i}" aria-pressed="${room===i}"`);
    }).join('')}</nav></div>
  </aside>`;
}
function detail(item) {
  return `<div class="extra">
    <div class="note"><div class="split"><label for="note">${t('Notes','备注')}</label>${btn('editItem',icon('edit')+t('Edit item','编辑项目'),'edit-name')}</div>
    <textarea id="note" maxlength="1200" placeholder="${t('Add a note…','添加备注…')}">${local(item.note)}</textarea></div>
    <div class="evidence">
      ${item.photo?`<div class="shot">${btn('enlarge',`<img src="${item.photo==='illustration'?art:item.photo}" alt="${t('Enlarge image','放大图片')}">`)}
      ${item.photo==='illustration'?`<span>${exampleCaption()}</span>`:''}${btn('remove',icon('close'),'remove',`aria-label="${t('Remove image','移除图片')}"`)}</div>`:''}
      ${btn('photo',icon('camera')+(item.photo?t('Replace','替换图片'):t('Add photo','添加照片')),'photo')}
    </div>
  </div>`;
}
function checklist(area) {
  const s = C.stats(area.items);
  return `<section class="sheet">
    <div class="sheet-head split">
      <div><h3>${t('Area','区域')} ${pad(room)} / ${String(data.areas.length).padStart(2,'0')}</h3><h2>${local(area.name)}</h2></div>
      ${btn('add',icon('plus')+t('Add item','添加检查项'),'outline')}
    </div>
    ${area.items.map((item,i)=>`<div class="check ${item.state} ${expanded===i?'expanded':''}" data-i="${i}">
      <div class="row">
        ${btn('expand',`<small>${pad(i)}</small><span>${local(item.name)}</span>${expanded!==i&&(item.note||item.photo)?icon(item.photo?'camera':'note'):''}`,'name',`aria-expanded="${expanded===i}"`)}
        <div class="choices">${['pass','issue','na'].map(k=>btn(k,icon(k)+C.status(k,zh),k,`aria-pressed="${k===item.state}"`)).join('')}</div>
        ${btn('expand',icon('down'),'toggle',`aria-label="${t('Notes and photo','备注与照片')}" aria-expanded="${expanded===i}"`)}
      </div>
      ${expanded===i?detail(item):''}
    </div>`).join('')}
    <div class="sheet-foot split"><span>${s.done} ${t('of','/')} ${s.total} ${t('checked','已检查')}</span>
    ${room<data.areas.length-1?btn('next',t('Next area','下一区域')+icon('arrow'),'navy'):btn('report',t('View report','查看报告')+icon('file'),'navy')}</div>
  </section>`;
}
function render() {
  document.documentElement.lang=zh?'zh-CN':'en-AU';
  document.title = 'SiteNote · '+t('Site inspections','现场检查');
  const date = new Intl.DateTimeFormat(document.documentElement.lang,{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(data.date));
  $('app').innerHTML=`<header class="top"><div class="wrap split">
    <div class="logo"><img src="mark.svg" alt="">SiteNote</div>
    <div class="actions">${btn('lang',t('中文','EN'),'lang')}${btn('open',icon('folder')+t('Open JSON','导入 JSON'),'load')}${btn('new',icon('plus')+t('New inspection','新建检查'),'light')}</div>
  </div></header>
  <main class="wrap">
    <div class="intro split">
      <div><div class="eyebrow">${e(data.ref)||t('INSPECTION','现场检查')}${data.sample?`<span>${t('Sample inspection','示例检查')}</span>`:''}</div>
      <div class="title"><h1>${e(data.site)}</h1>${btn('edit', icon('edit'),'edit',`aria-label="${t('Edit details','编辑详情')}"`)}</div>
      <div class="meta">${[['pin',data.address],['user',data.client],['date',date]].filter(x=>x[1]).map(([k,v])=>`<span>${icon(k)}${e(v)}</span>`).join('')}</div></div>
      <div class="actions">${btn('save',icon('save')+t('Save JSON','保存 JSON'),'outline')}${btn('report',icon('file')+t('Report / PDF','报告 / PDF'),'primary')}</div>
    </div>
    <div class="board">${sidebar(C.summary(data))}${checklist(data.areas[room])}</div>
    <footer class="split"><span>${icon('lock')}${t('On this device only. Save JSON to keep your changes.','仅在本机处理。请保存 JSON 以保留修改。')}</span>${btn('example',t('Reset to sample','恢复示例'),'link')}</footer>
  </main>`;
  $('print').innerHTML=C.report(data,zh,art);
  if (innerWidth<=820) {
    const active=document.querySelector('.current');
    active.parentElement.scrollLeft=active.offsetLeft-active.parentElement.offsetLeft-10;
  }
}
function notify(message) {
  $('message').textContent=message;
  clearTimeout(timer);
  timer=setTimeout(()=>$('message').textContent='',4200);
}
function modal(title, body, action, onSubmit) {
  dialog.className='';
  dialog.innerHTML=`<form><div class="split"><h2>${title}</h2>${btn('close',icon('close'),'close',`aria-label="${t('Close','关闭')}"`)}</div>
    ${body}${action?`<button class="primary">${action}</button>`:''}</form>`;
  dialog.querySelector('form').onsubmit=ev=>{ ev.preventDefault(); onSubmit?.(new FormData(ev.target)); };
  dialog.showModal();
}
function changed() { dirty=true; render(); }
function replace(next, isNew=false) {
  if (dirty && !confirm(t('Discard unsaved changes and replace this inspection?','放弃未保存的更改并替换此次检查？'))) return;
  room=0; expanded=next.areas[0].items.findIndex(i=>i.state==='issue');
  data=next; dirty=isNew; dialog.close(); render();
}
function details(fresh) {
  const now=new Date();
  const d=fresh?C.blank(new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)):data;
  const fields=[['site',t('Site name','项目名称'),100],['address',t('Location','地点'),150],['client',t('Client','客户'),100],['ref',t('Reference','项目编号'),30],['date',t('Date','日期'),10]];
  modal(fresh?t('New inspection','新建检查'):t('Edit details','编辑详情'),
    fields.map(([k,name,max])=>`<label>${name}<input name="${k}" value="${e(d[k])}" maxlength="${max}" ${k==='date'?'type="date" min="0001-01-01" max="9999-12-31" required':k==='site'?'required pattern=".*\\S.*"':''}></label>`).join(''),
    fresh?t('Start with 16 unchecked items','开始检查 16 项'):t('Save details','保存详情'), values=>{
      const next={...d,...Object.fromEntries(values)};
      if(fresh) replace(next,true);
      else {data=next; dialog.close(); changed();}
    });
}
function editItem() {
  const area=data.areas[room], item=area.items[expanded];
  modal(t('Edit item','编辑项目'),
    `<label>${t('Item to check','检查内容')}<input name="name" maxlength="100" value="${e(item.name)}" required pattern=".*\\S.*"></label>
     ${area.items.length>1||room>=4?btn('deleteItem',area.items.length===1?t('Remove area','删除区域'):t('Remove item','删除项目'),'danger'):''}`,
    t('Save','保存'), values=>{
      item.name=values.get('name').trim(); dialog.close(); changed();
    });
}
function add(newArea) {
  const area=data.areas[room];
  if(newArea?data.areas.length>=24:area.items.length>=60) return notify(t('Limit of 24 areas and 60 items per area.','最多 24 个区域，每个区域最多 60 项。'));
  const field=(k,label,max)=>`<label>${label}<input name="${k}" maxlength="${max}" required pattern=".*\\S.*"></label>`;
  modal(newArea?t('Add area','添加区域'):t('Add item','添加检查项'),
    (newArea?field('area',t('Area name','区域名称'),60):'')+field('item',t('Item to check','检查内容'),100),t('Add','添加'), values=>{
      if(newArea) {room=data.areas.length; data.areas.push({name:values.get('area').trim(),items:[]});}
      expanded=data.areas[room].items.push(C.check(values.get('item').trim()))-1;
      dialog.close(); changed();
      document.querySelector('.expanded').scrollIntoView({block:'nearest'});
    });
}
function download() {
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  if(blob.size>limit) return notify(t('Draft exceeds 24 MB. Remove photos before saving.','草稿超过 24 MB，请减少照片后保存。'));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='sitenote-'+data.date+'.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  dirty=false;
  notify(t('Download requested. Keep the JSON file private.','已请求下载。请妥善保管 JSON 文件。'));
}
$('json').onchange=async function(){
  const file=this.files[0]; this.value='';
  if(!file) return;
  try{
    if(file.size>limit) throw new Error();
    replace(C.parse(await file.text()));
  }catch{notify(t('Use a valid SiteNote JSON file up to 24 MB.','请选择 24 MB 以内的有效 SiteNote JSON 文件。'));}
};
async function compress(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>15000000) throw new Error();
  const bitmap=await createImageBitmap(file);
  try {
    const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const image=canvas.toDataURL('image/jpeg',.78);
    if(image.length>1500000 || !image.startsWith('data:image/jpeg;base64,/9j/')) throw new Error();
    return image;
  } finally {bitmap.close();}
}
$('photo').onchange=async function(){
  const file=this.files[0], target=data.areas[room].items[expanded];
  this.value='';
  if(!file) return;
  try {
    const image=await compress(file);
    if(binarySize(data)+image.length-target.photo.length>22500000) return notify(t('Photo space is full. Remove an image first.','照片空间已满，请先删除一张照片。'));
    target.photo=image; changed();
  } catch{notify(t('Try a smaller JPG, PNG or WebP under 15 MB.','请选择 15 MB 以内较小的 JPG、PNG 或 WebP 图片。'));}
};
function showReport() {
  $('print').innerHTML=C.report(data,zh,art);
  modal(t('Report preview','报告预览'),`<div class="preview">${$('print').innerHTML}</div>`,
    t('Print / Save PDF','打印 / 另存 PDF'),()=>{dialog.close(); window.print();});
  dialog.className='wide';
}
document.addEventListener('click', ev=>{
  const b=ev.target.closest('[data-do]');
  if(!b) return;
  const action=b.dataset.do;
  const index=Number(b.closest('[data-i]')?.dataset.i);
  const items=data.areas[room].items, item=items[index];
  switch(action) {
    case 'lang': zh=!zh; return render();
    case 'new': return details(true);
    case 'edit': return details(false);
    case 'close': return dialog.close();
    case 'example': return replace(C.sample());
    case 'add': return add(false);
    case 'addRoom': return add(true);
    case 'editItem': return editItem();
    case 'deleteItem':
      if(!confirm(t('Delete the item, note and image?','要删除检查项、备注和照片吗？'))) return;
      if(items.length>1) items.splice(expanded,1);
      else if(room>=4){ data.areas.splice(room,1); room--; }
      expanded=-1; dialog.close(); return changed();
    case 'save': return download();
    case 'report': return showReport();
    case 'open': return $('json').click();
    case 'photo': return $('photo').click();
    case 'remove':
      if(confirm(t('Remove this image?','移除这张图片？'))){item.photo=''; changed();}
      return;
    case 'enlarge':
      return modal(item.photo==='illustration'?exampleCaption():t('Photo','照片'),
        `<img class="full" src="${item.photo==='illustration'?art:item.photo}" alt="">`);
    case 'room': case 'next':
      room=action==='room'?index:room+1;
      expanded=data.areas[room].items.findIndex(i=>i.state==='issue');
      render();
      if(action==='next') document.querySelector('.sheet').scrollIntoView({block:'nearest'});
      return;
    case 'expand': expanded=expanded===index?-1:index; render(); break;
    case 'pass': case 'issue': case 'na':
      item.state=item.state===action?'open':action;
      if(item.state==='issue') expanded=index;
      changed(); break;
  }
  document.querySelector(`.check[data-i="${index}"] [data-do="${action}"]`)?.focus({preventScroll:true});
});
$('app').addEventListener('input', ev=>{
  if(ev.target.tagName==='TEXTAREA'){
    data.areas[room].items[expanded].note=ev.target.value;
    dirty=true;
  }
});
dialog.addEventListener('close',()=>{ if(!dialog.open) dialog.replaceChildren(); });
window.addEventListener('beforeprint',()=>{ $('print').innerHTML=C.report(data,zh,art); });
window.addEventListener('beforeunload', ev=>{
  if(dirty) {ev.preventDefault();ev.returnValue=true;}
});
render();
