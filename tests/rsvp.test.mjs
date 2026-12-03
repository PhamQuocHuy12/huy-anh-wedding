import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { rsvpEndpoint, RSVP_CHANNEL, sendRsvp } from '../src/services/rsvp.js';

const code = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const origin = 'https://phamquochuy12.github.io';
const valid = { parentOrigin: origin, nonce: 'nonce-123456789012345', requestId: 'request-123456789012345', name: 'Khách mời', side: 'bride', attendance: 'yes', guests: '0', message: 'Chúc mừng hai bạn!', website: '' };

function backend() {
  const state = { rows: [], creates: 0, locked: false, busy: false, flushError: false, sheetName: 'Sheet1' };
  const properties = new Map();
  const sheet = {
    getLastRow: () => state.rows.length,
    appendRow: row => { state.rows.push(Array.from(row)); return sheet; },
    setName: name => { state.sheetName = name; return sheet; },
    setFrozenRows() {}, setColumnWidth() {}, hideColumns() {},
    getRange: (row,col,count = 1,width = 1) => {
      const range = {
        getValues: () => state.rows.slice(row-1,row-1+count).map(values => values.slice(col-1,col-1+width)),
        setBackground: () => range, setFontColor: () => range, setFontWeight: () => range, setNumberFormat: () => range,
        createTextFinder: text => ({ matchEntireCell() { return this; }, findNext: () => state.rows.slice(row-1,row-1+count).some(values => values[col-1] === text) ? {} : null }),
      };
      return range;
    },
  };
  const book = {
    getId: () => 'private-sheet-id', getUrl: () => 'https://docs.google.com/spreadsheets/d/private-sheet-id/edit',
    setSpreadsheetTimeZone() {}, getSheetByName: name => name === state.sheetName ? sheet : null,
    getSheets: () => [sheet], insertSheet: name => sheet.setName(name),
  };
  const html = text => ({ text, setXFrameOptionsMode() { return this; } });
  const context = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: key => properties.get(key), setProperty: (key,value) => properties.set(key,value) }) },
    SpreadsheetApp: { create: () => { state.creates++; return book; }, openById: id => { assert.equal(id,'private-sheet-id'); return book; }, flush: () => { if(state.flushError)throw new Error('private-sheet-id internal failure'); } },
    HtmlService: { createHtmlOutput: html, XFrameOptionsMode: { ALLOWALL: 'allow' } },
    LockService: { getScriptLock: () => ({ tryLock: () => { if(state.busy)return false;state.locked = true;return true; }, hasLock: () => state.locked, releaseLock: () => { state.locked = false; } }) },
    Logger: { log() {} }, console: { error() {} },
  });
  vm.runInContext(code,context);
  const submit = (values = {}) => {
    const output = context.doPost({parameter:{...valid,...values}}).text;
    let message;
    if(output.includes('<script>')) vm.runInNewContext(output.match(/<script>(.*?)<\/script>/s)[1],{window:{top:{postMessage: (data,target) => { assert.equal(target,origin); message=data; }}}});
    return message;
  };
  return {state,properties,context,submit};
}

test('setup reuses its private spreadsheet and preserves response headers', () => {
  const b = backend();b.context.setupRsvp();b.context.setupRsvp();
  assert.equal(b.state.creates,1);assert.equal(b.state.rows.length,1);
  assert.equal(b.properties.get('RSVP_ALLOWED_ORIGINS'),origin);
  assert.equal(b.state.sheetName,'RSVP');
});

test('acknowledges a saved row, counts the guest, and deduplicates a retry', () => {
  const b = backend();b.context.setupRsvp();
  assert.equal(b.submit().ok,true);
  assert.equal(b.state.rows[1][5],1);
  assert.equal(b.submit().duplicate,true);assert.equal(b.state.rows.length,2);
  assert.equal(b.state.locked,false);
  assert.equal(b.submit({requestId:'other-123456789012345',attendance:'no',guests:'3'}).ok,true);
  assert.equal(b.state.rows[2][5],0);
});

test('rejects malformed submissions and honeypot spam without writing rows', () => {
  for(const values of [{name:'   '},{name:'x'.repeat(101)},{side:'unknown'},{attendance:'maybe'},{guests:''},{guests:'-1'},{guests:'21'},{guests:'1.5'},{message:'x'.repeat(1001)},{website:'spam.example'}]){
    const b=backend();b.context.setupRsvp();assert.equal(b.submit(values).ok,false);assert.equal(b.state.rows.length,1);
  }
});

test('refuses unexpected origins and malformed response IDs', () => {
  const b=backend();b.context.setupRsvp();
  assert.equal(b.submit({parentOrigin:'https://elsewhere.example'}),undefined);
  assert.equal(b.submit({nonce:'</script>'}),undefined);
  assert.equal(b.state.rows.length,1);
});

test('stores guest text as literal text rather than executable sheet formulas', () => {
  const b=backend();b.context.setupRsvp();
  assert.equal(b.submit({name:'=1+1',message:'  @test'}).ok,true);
  assert.equal(b.state.rows[1][1],"'=1+1");assert.equal(b.state.rows[1][6],"'@test");
});

test('does not report success if storage fails, and a retry avoids a second row', () => {
  const b=backend();b.context.setupRsvp();b.state.flushError=true;
  const failed=b.submit();assert.equal(failed.ok,false);assert.ok(!failed.message.includes('private-sheet-id'));
  b.state.flushError=false;assert.equal(b.submit().ok,true);assert.equal(b.state.rows.length,2);
  assert.equal(b.state.locked,false);
});

test('busy lock does not append and public GET never returns guest data', () => {
  const b=backend();b.context.setupRsvp();b.state.busy=true;
  assert.equal(b.submit().ok,false);assert.equal(b.state.rows.length,1);
  b.state.busy=false;b.submit();
  assert.ok(!b.context.doGet().text.includes(valid.name));
  assert.ok(!b.context.doGet().text.includes('private-sheet-id'));
});

test('accepts only deployed Google Apps Script HTTPS endpoints', () => {
  assert.equal(rsvpEndpoint('https://script.google.com/macros/s/deployment_123/exec'),'https://script.google.com/macros/s/deployment_123/exec');
  for(const url of ['', 'https://script.google.com/macros/s/id/dev','http://script.google.com/macros/s/id/exec','https://script.google.com.attacker.example/macros/s/id/exec','javascript:alert(1)'])assert.equal(rsvpEndpoint(url),'');
});

function transportEnvironment() {
  const previous = new Map(['document','window','location'].map(key=>[key,Object.getOwnPropertyDescriptor(globalThis,key)]));
  const children = [];
  const handlers = new Map();
  const element = tag => ({tag,inputs:[],appendChild(item){this.inputs.push(item);},submit(){},remove(){const at=children.indexOf(this);if(at>=0)children.splice(at,1);}});
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:element,body:{append(...items){children.push(...items);}}}});
  Object.defineProperty(globalThis,'window',{configurable:true,value:{addEventListener:(type,fn)=>handlers.set(type,fn),removeEventListener:type=>handlers.delete(type)}});
  Object.defineProperty(globalThis,'location',{configurable:true,value:{origin}});
  const reply=(updates={},from='https://test-script.googleusercontent.com')=>{
    const fields=Object.fromEntries(children.find(item=>item.tag==='form').inputs.map(item=>[item.name,item.value]));
    handlers.get('message')({origin:from,source:{},data:{channel:RSVP_CHANNEL,nonce:fields.nonce,requestId:fields.requestId,ok:true,...updates}});
  };
  return {children,handlers,reply,restore:()=>{for(const [key,descriptor]of previous){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}}};
}

test('waits for a matching Google receipt and ignores forged or unrelated messages', async () => {
  const env=transportEnvironment();
  try{
    let saved=false;
    const promise=sendRsvp('https://script.google.com/macros/s/deployment_123/exec',{name:'Guest'},valid.requestId).then(()=>{saved=true;});
    env.reply({nonce:'different-nonce'});env.reply({},'https://attacker.example');
    await Promise.resolve();assert.equal(saved,false);
    env.reply();await promise;assert.equal(saved,true);assert.equal(env.children.length,0);assert.equal(env.handlers.size,0);
  }finally{env.restore();}
});

test('failure receipts, timeouts, and aborts preserve failure instead of claiming a save', async () => {
  const env=transportEnvironment();
  try{
    const rejected=sendRsvp('https://script.google.com/macros/s/deployment_123/exec',{},valid.requestId);
    env.reply({ok:false,message:'Chưa thể lưu'});await assert.rejects(rejected,/Chưa thể lưu/);
    await assert.rejects(sendRsvp('https://script.google.com/macros/s/deployment_123/exec',{},valid.requestId,{timeoutMs:5}),/Chưa nhận được/);
    const controller=new AbortController();
    const aborted=sendRsvp('https://script.google.com/macros/s/deployment_123/exec',{},valid.requestId,{signal:controller.signal});
    controller.abort();await assert.rejects(aborted,{name:'AbortError'});
    assert.equal(env.children.length,0);assert.equal(env.handlers.size,0);
  }finally{env.restore();}
});
