import {readFileSync} from 'node:fs';
import {loadCatalog} from '../src/catalog.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {products,findProducts,changeCart,safeCart,cartSubtotal,money} from '../src/catalog.js';

const demo=JSON.parse(readFileSync(new URL('../public/data/catalog.json',import.meta.url),'utf8'));
loadCatalog(demo);

test('category filters and full-phrase search match expected products', () => {
 assert.equal(findProducts().length,6);
 assert.deepEqual(findProducts('Shoes').map(p=>p.id),['point-slingback','court-sneaker']);
 assert.deepEqual(findProducts('All','The Point Slingback').map(p=>p.id),['point-slingback']);
 assert.equal(findProducts('Clothing','sneakers').length,0);
 assert.equal(findProducts('All','no-result-789').length,0);
});
test('sorts sample prices and formats in kwacha',()=>{
 const asc=findProducts('All','','price-up'),desc=findProducts('All','','price-down');
 assert.equal(asc[0].price,640);assert.equal(desc[0].price,1190);assert.equal(money(1190),'K1,190');
 assert.equal(products[0].id,'column-blazer');
});
test('adds, joins and removes size variants with exact subtotal',()=>{
 let bag=changeCart([],'column-blazer','M',1);
 bag=changeCart(bag,'column-blazer','M',1);
 bag=changeCart(bag,'point-slingback','39',1);
 assert.equal(cartSubtotal(bag),3170);
 bag=changeCart(bag,'column-blazer','M',-2);
 assert.deepEqual(bag,[{id:'point-slingback',size:'39',qty:1}]);
 assert.equal(cartSubtotal(bag),790);
});
test('rejects invalid sizes and repairs malformed stored quantities',()=>{
 assert.deepEqual(changeCart([],'column-blazer','39',1),[]);
 assert.deepEqual(safeCart([{id:'point-slingback',size:'39',qty:99},{id:'fake',size:'S',qty:2},{id:'column-blazer',size:'S',qty:-1}]),[{id:'point-slingback',size:'39',qty:9}]);
 assert.deepEqual(safeCart(null),[]);
});

test('bad catalogue records fail before replacing the existing collection',()=>{
 assert.throws(()=>loadCatalog({...demo,products:[...demo.products,demo.products[0]]}),/Invalid product/);
 assert.throws(()=>loadCatalog({...demo,products:[{...demo.products[0],image:'../private.png'}]}),/Invalid product/);
 assert.equal(findProducts().length,demo.products.length);
});
