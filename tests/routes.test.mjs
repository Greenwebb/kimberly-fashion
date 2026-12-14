import {readFileSync} from 'node:fs';
import {loadCatalog} from '../src/catalog.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {allPages,resolveRoute,productPath,itemFromLegacyHash} from '../src/routes.js';
import {products} from '../src/catalog.js';

const demo=JSON.parse(readFileSync(new URL('../public/data/catalog.json',import.meta.url),'utf8'));
loadCatalog(demo);


test('all storefront destinations have a stable URL and distinct metadata',()=>{
 const paths=['/','/store/','/new-in/','/clothing/','/shoes/','/search/','/saved/','/bag/','/checkout/','/checkout/review/','/checkout/payment/','/track-order/','/order-confirmation/','/orders/','/about/','/help/','/size-guide/','/delivery/','/returns/','/contact/'];
 assert.equal(Object.keys(allPages).length, paths.length + 2);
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
  assert.equal(resolveRoute(path+'/').product.id,p.id);
  assert.equal(resolveRoute('/product/'+p.id+'/').product.id,p.id);
  assert.equal(resolveRoute(path).title,p.name);
  assert.equal(itemFromLegacyHash('#product/'+p.id),path);
 }
 assert.equal(itemFromLegacyHash('#product/not-stocked'),null);
 assert.equal(itemFromLegacyHash('#help'),null);
});

test('unknown product and support paths show a useful 404',()=>{
 for(const path of ['/out-of-stock/','/product/missing/','/help/nope/','/constructor/','/help//'])assert.equal(resolveRoute(path).path,'/404/');
});

test('new products have dynamic routes without adding route files',()=>{
 const newStyle={...demo.products[0],id:'test-capsule-jacket',name:'Test Capsule Jacket'};
 loadCatalog({...demo,products:[...demo.products,newStyle]});
 try{
  assert.equal(resolveRoute('/store/test-capsule-jacket').product.name,'Test Capsule Jacket');
  assert.equal(resolveRoute('/store/',new URLSearchParams('item=test-capsule-jacket')).product.id,newStyle.id);
  assert.equal(resolveRoute('/store',new URLSearchParams('collection=shoes')).category,'Shoes');
  assert.equal(resolveRoute('/store/',new URLSearchParams('collection=__proto__')).category,'All');
  assert.equal(Object.hasOwn(allPages,'/store/test-capsule-jacket/'),false);
 }finally{loadCatalog(demo);}
 assert.equal(resolveRoute('/store/test-capsule-jacket').path,'/404/');
});
