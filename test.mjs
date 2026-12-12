// Run: node --test test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import {readFileSync,existsSync} from 'node:fs';
const D=new Function(readFileSync(new URL('data.js',import.meta.url),'utf8')+';return {GRID,IEMS,KIT,BANDS,pick,total}')();
test('every product has a photo, a price and a valid, unique Amazon id',()=>{
  const x=[...D.IEMS,...D.KIT]; assert.equal(new Set(x.map(p=>p.asin)).size,x.length); assert.equal(new Set(x.map(p=>p.id)).size,x.length);
  for(const p of x){assert.match(p.asin,/^B0[A-Z0-9]{8}$/);assert.ok(p.price>0);assert.ok(existsSync(new URL(`img/${p.id}.jpg`,import.meta.url)),p.id)}
});
test('every curve matches the frequency grid',()=>{for(const p of D.IEMS){assert.equal(p.v.length,D.GRID.length,p.id);assert.ok(p.v.every(Number.isFinite),p.id)}});
test('each pair falls in exactly one price band',()=>{
  const n=['u30','mid','up','top'].flatMap(b=>D.pick(b,'any','price').map(p=>p.id)); assert.equal(n.length,D.IEMS.length); assert.equal(new Set(n).size,n.length);
  assert.ok(D.pick('mid','any','score').some(p=>p.id==='nimbus'));
});
test('headline holds: the Nimbus is level with the pairs at twice its price',()=>{
  const g=i=>D.IEMS.find(p=>p.id===i), n=g('nimbus');
  for(const i of ['hexa','pure','defiant']){assert.ok(g(i).price>=2*n.price,i);assert.ok(n.score>=g(i).score,i)}
  assert.equal(D.IEMS.filter(p=>p.price<100).sort((a,b)=>b.score-a.score)[0].id,'nimbus');
});
test('kit total adds up in cents',()=>assert.equal(D.total('nimbus',['d-jm6','c-zc02','x-clean']),81.03));
