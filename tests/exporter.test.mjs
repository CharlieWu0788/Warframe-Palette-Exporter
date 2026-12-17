// Run with Node.js 20+ using node --test. No actual player files are used.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createCipheriv, webcrypto } from 'node:crypto';
import { runInNewContext } from 'node:vm';

const html = readFileSync(new URL('../Warframe-Palette-Exporter.html', import.meta.url), 'utf8');
const core = html.match(/<script id="palette-core">([\s\S]*?)<\/script>/)[1];
const {catalog, hud, readInventory, extract, exportNames, swatch} =
  runInNewContext(core + '\n;({catalog, hud, readInventory, extract, exportNames, swatch})',
                  { crypto:webcrypto, TextEncoder, TextDecoder });
const prefix = '/Lotus/Types/StoreItems/SuitCustomizations/';
const classic = prefix + 'ColourPickerItem';
const smoke = prefix + 'NinjaColourPickerItem';
const item = ItemType => ({ItemType});
const sample = {
  FlavourItems: [item(smoke),item(classic),item(smoke),item(prefix+'ColourPickerAccessibilityItemA')],
  WishList: [item(prefix+'ColourPickerItemB')], AccountId: 'omitted-example',
  MiscItems: [item('/Lotus/Types/Items/Example')]
};
const field = obj => exportNames(extract(obj).owned);
const expected = '经典 / Classic\n烟灰 / Smoke';
function encrypted(data) {
  const k = Buffer.from([76,69,79,45,65,76,69,67,9,69,79,45,65,76,69,67]);
  const iv = Buffer.from([49,50,70,71,66,51,54,45,76,69,51,45,113,61,57,0]);
  const cipher = createCipheriv('aes-128-cbc', k, iv);
  return Buffer.concat([cipher.update(JSON.stringify(data)),cipher.final()]);
}

test('flat AlecaFrame cache keeps only deduplicated known names', async () => {
  assert.equal(field(await readInventory(encrypted(sample))),expected);
});
test('earlier snapshots can wrap inventory JSON as a string', async () => {
  assert.equal(field(await readInventory(encrypted({InventoryJson: JSON.stringify(sample)}))),expected);
});
test('plain inventory JSON, BOM and nested object', async () => {
  const bytes = new TextEncoder().encode('\uFEFF'+JSON.stringify({inventoryJson:sample}));
  assert.equal(field(await readInventory(bytes)),expected);
});
test('alternate spelling, Nemesis paths, store prefixes and quantity', () => {
  const inv = {FlavorItems:[{ItemType:classic,ItemCount:0},prefix+'Nemesis/ColourPickerKuvaLichElectric',
    item('/Lotus/StoreItems/Types/StoreItems/SuitCustomizations/ColorPickerItemB')]};
  assert.equal(field(inv),'痛苦 / Agony\n鲜艳经典 / Classic Saturated');
});
test('unknown IDs are counted once, never copied into shared text', () => {
  const result = extract({FlavourItems:[item(prefix+'ColourPickerFuture'), item(prefix+'ColourPickerFuture'),item(smoke)]});
  assert.equal(result.unknownCount,1);
  assert.equal(exportNames(result.owned),'烟灰 / Smoke');
});
test('HUD-only, operator skin tones, unrelated offers and notes are excluded', () => {
  assert.equal(field({FlavourItems:[item(prefix+hud.id),item(prefix+'OperatorSkinTones/BaseTonesItem')],
    Offers:[item(classic)], Name:smoke, Notes:JSON.stringify(sample)}),'');
});
test('wrong exports and corrupt snapshots fail without exposing contents',async () => {
  assert.throws(()=>extract({Trades:[item(smoke)]}),/^Error: missing$/);
  for(const bytes of [Buffer.from('broken'), Buffer.alloc(16), encrypted({InventoryJson:'{'})]){
    await assert.rejects(readInventory(bytes),/^Error: format$/);
  }
});
test('each catalog entry has 90 RGB values and a unique identifier', () => {
  assert.equal(new Set(catalog.map(p=>p.id)).size,catalog.length);
  for (const p of catalog) {
    assert.ok(p.cn && p.en);
    assert.match(p.hex,/^[0-9a-f]{540}$/i);
    assert.equal(field({FlavourItems:[item(prefix+p.id)]}),p === hud ? '' : (p.cn===p.en ? p.en : p.cn+' / '+p.en));
  }
});
test('grid coordinates are row-major with the origin at A1', () => {
  const c = catalog.find(p=>p.id==='ColourPickerItem');
  for (const [p,i,coord,hex] of [[c,0,'A1','#461011'],[c,89,'E18','#E7EBF7'],[hud,50,'A11','#CA8CFF'],[hud,9,'E2','#000000']]){
    const cell = swatch(p,i);
    assert.equal(cell.coord,coord);
    assert.equal(cell.hex,hex);
  }
});
test('standalone file denies connections and uses no external resources or web storage', () => {
  assert.match(html,/default-src 'none'/);
  assert.match(html,/connect-src 'none'/);
  assert.doesNotMatch(html,/\b(?:fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB|eval)\b|\bsrc\s*=/i);
  assert.equal((html.match(/<script\b/g) || []).length,2);
});
