const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const ts = require('typescript');
function load(file, mocks = {}) {
 const mod = new Module(file, module);
 mod.require = name => name in mocks ? mocks[name] : require(name);
 mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,experimentalDecorators:true}}).outputText,file);
 return mod.exports;
}
const core = {Injectable:()=>()=>{},Component:()=>()=>{}};
const model = load('src/app/cv/pdf.model.ts');
test('both route guard hooks await authentication and reject unauthorized users',async()=>{
 const {OwnerGuard} = load('src/app/admin/owner.guard.ts',{'@angular/core':core,'./auth.service':{}});
 let ready; const auth = {ready:new Promise(resolve=>ready=resolve),owner:{value:null}};
 const redirect = {}; const guard = new OwnerGuard(auth,{createUrlTree:paths=>{assert.deepEqual(paths,['/admin/login']);return redirect;}});
 let finished = false; const pending = guard.canMatch().then(value=>{finished=true;return value;});
 await Promise.resolve(); assert.equal(finished,false); ready();
 assert.equal(await pending,redirect); assert.equal(await guard.canActivate(),redirect);
 auth.owner.value = {uid:'owner'};
 assert.equal(await guard.canMatch(),true); assert.equal(await guard.canActivate(),true);
});
test('token changes remove owner access; stale token checks cannot restore it',async()=>{
 let listener; let result;
 const auth = {currentUser:null};
 const api = {getAuth:()=>auth,onIdTokenChanged:(_auth,callback)=>{listener=callback;return ()=>{};},getIdTokenResult:()=>result};
 const {AdminAuthService} = load('src/app/admin/auth.service.ts',{'@angular/core':core,'firebase/app':{getApps:()=>[{}],getApp:()=>({})},'firebase/auth':api,'../../environments/environment':{environment:{}},'../cv/pdf.model':model});
 const service = new AdminAuthService({run:fn=>fn()});
 const owner = {uid:'owner',email:model.OWNER_EMAIL,emailVerified:true,providerData:[{providerId:'google.com'}]};
 const claims = {email:model.OWNER_EMAIL,email_verified:true,firebase:{sign_in_provider:'google.com'}};
 auth.currentUser=owner; result=Promise.resolve({claims}); await listener(owner); await service.ready;
 assert.equal(service.owner.value,owner);
 result=Promise.resolve({claims:{...claims,firebase:{sign_in_provider:'password'}}});await listener(owner);
 assert.equal(service.owner.value,null);
 let resolve;result=new Promise(r=>resolve=r);const pending=listener(owner);
 auth.currentUser=null;await listener(null);resolve({claims});await pending;
 assert.equal(service.owner.value,null);service.ngOnDestroy();
});
test('public selection requests one slot, ignores stale responses and caches loaded slots',async()=>{
 const {CvComponent} = load('src/app/cv/cv.component.ts',{'@angular/core':core,'../../environments/environment':{environment:{firebase:{databaseURL:'https://example.test'}}},'./pdf.model':model});
 const savedFetch=global.fetch;const pending=[];
 global.fetch=(url)=>new Promise(resolve=>pending.push({url,resolve}));
 const cv=new CvComponent({bypassSecurityTrustResourceUrl:x=>x});
 try {
  cv.ngOnInit();cv.select('hebrew');
  assert.deepEqual(pending.map(x=>x.url),['https://example.test/publicCv/v1/files/english.json','https://example.test/publicCv/v1/files/hebrew.json']);
  const doc={content:Buffer.from('%PDF-1.7\n').toString('base64')};
  pending[1].resolve({ok:true,json:async()=>doc});await new Promise(setImmediate);
  const href=cv.pdfHref;assert.ok(href.startsWith('blob:'));
  pending[0].resolve({ok:true,json:async()=>null});await new Promise(setImmediate);
  assert.equal(cv.selected,'hebrew');assert.equal(cv.pdfHref,href);assert.equal(cv.loadError,false);
  cv.select('hebrew');assert.equal(pending.length,2);
  cv.select('linkedin');pending[2].resolve({ok:false});await new Promise(setImmediate);
  assert.equal(cv.loadError,true);assert.equal(cv.pdfHref,'');
  cv.select('hebrew');assert.equal(cv.loadError,false);assert.ok(cv.pdfHref.startsWith('blob:'));
  cv.select('linkedin');cv.select('hebrew');pending[3].resolve({ok:false});await new Promise(setImmediate);
  assert.equal(cv.loadError,false);assert.equal(cv.loading,false);
 }finally{cv.ngOnDestroy();global.fetch=savedFetch;}
});
