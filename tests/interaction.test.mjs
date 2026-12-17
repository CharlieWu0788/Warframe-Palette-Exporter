// A small DOM double tests the shipped event handlers without a browser or player data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../Warframe-Palette-Exporter.html',import.meta.url),'utf8');
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(x=>x[1]).join('\n');
const demo = { FlavourItems:[{ ItemType:'/Lotus/Types/StoreItems/SuitCustomizations/ColourPickerItemB' }],
               Email:'never-export@example.invalid', Credits:1001, WishList:['ColourPickerItem'] };

function start() {
  const output = {};
  function make(tag) {
    return {tag,style:{},dataset:{},children:[],textContent:'',classList:{add(){},remove(){},toggle(){}},
      setAttribute(k,v){ this[k]=v; },
      replaceChildren(...nodes){ this.children=nodes; },
      append(child){ this.children.push(child); },
      querySelectorAll(type){ return this.children.filter(e=>e.tag===type); },
      click(){ if(tag==='a') output.name=this.download; else return this.onclick?.(); },
      remove(){}, focus(){}, select(){output.selected=true;}
    };
  }
  const nodes = Object.fromEntries([...html.matchAll(/<(\w+)[^>]* id="([^"]+)"/g)].map(m=>[m[2],make(m[1])]));
  const document = { documentElement:{},body:make('body'),getElementById:id=>nodes[id],createElement:make,
                     querySelectorAll(){return [];} };
  const clipboard = {async writeText(text){ output.text=text; }};
  const URL = {createObjectURL(blob){output.blob=blob;return 'blob:test';},revokeObjectURL(){}};
  runInNewContext(scripts,{document,crypto:webcrypto,TextEncoder,TextDecoder,navigator:{language:'zh-CN',clipboard},
    window:{addEventListener(){}},Blob,URL,setTimeout:fn=>fn()});
  const load = value=>nodes.file.onchange({target:{files:[new Blob([JSON.stringify(value)])]}});
  return {nodes,output,load,clipboard,document};
}
test('copy and TXT save output just the bilingual names, clearing removes them',async ()=>{
  const {nodes,load,output,document}=start();
  assert.equal(nodes.copy.disabled,true);
  assert.equal(nodes.grid.querySelectorAll('button').length,90);
  assert.equal(nodes.position.textContent,'A11');
  await load(demo);
  const names='鲜艳经典 / Classic Saturated';
  assert.equal(nodes.result.value,names);
  await nodes.copy.click();
  nodes.save.click();
  assert.equal(output.text,names);
  assert.equal(output.name,'Warframe-Palettes.txt');
  assert.equal(await output.blob.text(),names+'\r\n');
  nodes.lang.click();
  assert.equal(document.documentElement.lang,'en');
  assert.equal(nodes.result.value,names);
  nodes.grid.querySelectorAll('button')[89].click();
  assert.equal(nodes.position.textContent,'E18');
  assert.equal(nodes.value.textContent,'#E4EAFB');
  nodes.clear.click();
  assert.equal(nodes.result.value,'');
  assert.equal(nodes.save.disabled,true);
});
test('a new failed import clears stale names and clipboard failure selects text',async ()=>{
  const {nodes,load,clipboard,output}=start();
  await load(demo);
  clipboard.writeText=async()=>{throw new Error('disabled');};
  await nodes.copy.click();
  assert.ok(output.selected);
  await load({Trades:[]});
  assert.equal(nodes.state.dataset.kind,'warn');
  assert.equal(nodes.result.value,'');
  assert.equal(nodes.copy.disabled,true);
});
test('a pending read cannot restore a cleared snapshot',async ()=>{
  const {nodes,load}=start();
  const pending=load(demo);
  nodes.clear.click();
  await pending;
  assert.equal(nodes.result.value,'');
  assert.equal(nodes.copy.disabled,true);
});
