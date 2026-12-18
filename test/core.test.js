'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const C = require('../core');

test('the checked-in example matches the browser and includes pending work', ()=>{
  const data = require('../examples/sample.json');
  assert.deepEqual(C.sample(), data);
  assert.deepEqual(C.parse(JSON.stringify(data)), data);
  assert.deepEqual(C.summary(data), {open:6, pass:7, issue:2, na:1, done:10, total:16});
});

test('draft changes are independent and N/A counts as reviewed', ()=>{
  const data = C.blank('2026-12-12');
  data.areas[0].items[0].state='na';
  data.areas.push({name:'Balcony',items:[C.check('Sliding door')]});
  assert.equal(C.summary(data).done,1);
  assert.equal(C.summary(data).total,17);
  assert.equal(C.summary(C.blank('2026-12-12')).done,0);
});

test('admit JPEG drafts and reject invalid dates, empty areas and external images', ()=>{
  const data=C.sample();
  const item=data.areas[0].items[0];
  item.photo='data:image/jpeg;base64,/9j/AA==';
  const parse=()=>C.parse(JSON.stringify(data));
  assert.deepEqual(parse(),data);
  for (const photo of ['https://example.com/photo.png','data:image/svg+xml;base64,AA==','" onerror="alert(1)']) {
    item.photo=photo;
    assert.throws(parse);
  }
  item.photo='';
  for(const state of ['unknown', null, 'constructor', '__proto__']) {
    item.state=state;
    assert.throws(parse);
  }
  item.state='pass';
  assert.doesNotThrow(parse);
  for(const change of [{date:'2025-02-29'},{areas:[]},{site:' '},{version:2}]){
    assert.throws(()=>C.parse(JSON.stringify({...data,...change})));
  }
});

test('report escapes user text and translates starter labels', ()=>{
  const data=C.sample();
  data.site='</h1><script>unexpected()</script>';
  data.areas[0].items[1].note='<b>hello & 你好</b>';
  const html=C.report(data,true,'examples/tile.svg');
  assert.match(html,/虚构示例/);
  assert.match(html,/厨房/);
  assert.match(html,/&lt;b&gt;hello &amp; 你好&lt;\/b&gt;/);
  assert.doesNotMatch(html,/<script/);
  assert.match(html,/10\/16/);
});

test('CLI writes standalone HTML and refuses to overwrite an existing file', t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sitenote-'));
  const out=path.join(dir,'test.html');
  t.after(()=>{if (fs.existsSync(out)) fs.unlinkSync(out); fs.rmdirSync(dir);});
  const run=()=>execFileSync(process.execPath, [
    path.join(__dirname,'../cli.js'), path.join(__dirname,'../examples/sample.json'), out, 'zh'
  ],{stdio:'pipe'});
  run();
  const report=fs.readFileSync(out,'utf8');
  assert.match(report,/data:image\/svg\+xml;base64,/);
  assert.match(report,/防溅墙及瓷砖/);
  assert.throws(run);
  assert.equal(fs.readFileSync(out,'utf8'), report);
});
