import {readFileSync} from 'node:fs';
import {loadCatalog} from '../src/catalog.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { findProducts } from '../src/catalog.js';
import { makeDemoOrder, safeOrders, safeSaved, productFromHash, productHash, relatedProducts, readLocal, writeLocal } from '../src/store.js';

const demo=JSON.parse(readFileSync(new URL('../public/data/catalog.json',import.meta.url),'utf8'));
loadCatalog(demo);


const bag=[{id:'point-slingback',size:'39',qty:2},{id:'column-blazer',size:'M',qty:1}];
const id='DEMO-ABC01234';
const now=Date.UTC(2026,11,14,14);

test('New In, clothing and shoes are distinct collection views',()=>{
 assert.equal(findProducts('New In').length,3);
 assert.equal(findProducts('Clothing').length,4);
 assert.equal(findProducts('Shoes').length,2);
 assert.equal(findProducts('All','grey trouser')[0].id,'wide-leg-trouser');
 assert.equal(findProducts('All','black slingbacks')[0].id,'point-slingback');
});

test('product links and pairings resolve to actual catalogue ids',()=>{
 assert.equal(productFromHash(productHash('poplin-shirt')),'poplin-shirt');
 for(const hash of ['#help','#product/nonexistent','#product/poplin-shirt?extra','#product/%xx'])assert.equal(productFromHash(hash),null);
 assert.deepEqual(relatedProducts('point-slingback').map(p=>p.id),['after-dark-midi','wide-leg-trouser']);
 assert.deepEqual(relatedProducts('fake'),[]);
});

test('browser-local saved items discard duplicates and unknown items',()=>{
 assert.deepEqual(safeSaved(['poplin-shirt',null,'fake','court-sneaker','poplin-shirt']),['poplin-shirt','court-sneaker']);
 assert.deepEqual(safeSaved({foo:'bar'}),[]);
});

test('test receipt is calculated and does not contain customer details',()=>{
 const order=makeDemoOrder(bag,'pickup',id,now);
 assert.deepEqual(order,{id,time:now,method:'pickup',lines:bag,subtotal:2770,count:3});
 assert.equal(makeDemoOrder(bag,'delivery',id,now).method,'delivery');
 assert.equal(makeDemoOrder([{}],'delivery',id,now),null);
 assert.equal(makeDemoOrder(bag,'__proto__',id,now),null);
 assert.equal(makeDemoOrder(bag,'pickup','REAL-12345',now),null);
 assert.equal(makeDemoOrder(bag,'pickup',id,Number.MAX_VALUE),null);
});

test('restored demo history is bounded, sanitised and re-priced',()=>{
 const orders=Array.from({length:8},(_,n)=>({id:'DEMO-ABC0123'+n,time:now,method:'pickup',lines:bag,subtotal:1,phone:'untrusted'}));
 const safe=safeOrders([null,orders[0],orders[0],...orders]);
 assert.equal(safe.length,5);
 assert.equal(safe[0].subtotal,2770);
 assert.equal('phone' in safe[0],false);
 assert.deepEqual(safeOrders({}),[]);
});

test('storage helpers tolerate unavailable browser-local storage',()=>{
 assert.deepEqual(readLocal('test',safeSaved),[]);
 assert.doesNotThrow(()=>writeLocal('test',['poplin-shirt']));
});
