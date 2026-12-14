import assert from 'node:assert/strict';
import test from 'node:test';
import {allPages,resolveRoute,productPath,itemFromLegacyHash} from '../src/routes.js';
import {products} from '../src/catalog.js';

test('all storefront destinations have a stable URL and distinct metadata',()=>{
 const paths=['/','/shop/','/new-in/','/clothing/','/shoes/','/search/','/saved/','/bag/','/checkout/','/checkout/review/','/order-confirmation/','/orders/','/about/','/help/','/size-guide/','/delivery/','/returns/','/contact/'];
 assert.equal(Object.keys(allPages).length, paths.length + products.length + 1);
 const titles=new Set();
 for(const path of paths){
  const route=resolveRoute(path);
  assert.equal(route.path,path); assert.ok(route.description); titles.add(route.title);
 }
 assert.equal(titles.size,paths.length);
});

test('product paths deep-link to the correct catalogue item',()=>{
 for(const p of products) {
  const path=productPath(p.id);
  assert.equal(resolveRoute(path).product.id,p.id);
  assert.equal(resolveRoute(path.slice(0,-1)).product.id,p.id);
  assert.equal(resolveRoute(path).title,p.name);
  assert.equal(itemFromLegacyHash('#product/'+p.id),path);
 }
 assert.equal(itemFromLegacyHash('#product/not-stocked'),null);
 assert.equal(itemFromLegacyHash('#help'),null);
});

test('unknown product and support paths show a useful 404',()=>{
 for(const path of ['/out-of-stock/','/product/missing/','/help/nope/','/constructor/','/help//'])assert.equal(resolveRoute(path).path,'/404/');
});
