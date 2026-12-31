import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,mkdir,writeFile,readFile,stat,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {storagePaths,prepareUploads} from '../backend/lib/paths.js'
const fixture=async t=>{
 const root=await mkdtemp(resolve(tmpdir(),'arc-upload-test-'))
 t.after(()=>rm(root,{recursive:true,force:true}))
 return root
}
test('default legacy storage is migrated without changing media filenames',async t=>{
 const root=await fixture(t),p=storagePaths(root,{})
 await mkdir(resolve(p.legacy,'media'),{recursive:true})
 await writeFile(resolve(p.legacy,'media','sample.png'),'original')
 await prepareUploads(p,()=>{})
 assert.equal(await readFile(resolve(p.media,'sample.png'),'utf8'),'original')
 await assert.rejects(stat(p.legacy),{code:'ENOENT'})
 await stat(p.thumbs)
})
test('existing destination merges without overwriting and retains backup',async t=>{
 const root=await fixture(t),p=storagePaths(root,{})
 await mkdir(resolve(p.legacy,'media'),{recursive:true});await mkdir(p.media,{recursive:true})
 await writeFile(resolve(p.legacy,'media','sample.png'),'old')
 await writeFile(resolve(p.media,'sample.png'),'new')
 await assert.rejects(prepareUploads(p,()=>{}),/migration conflict/)
 assert.equal(await readFile(resolve(p.media,'sample.png'),'utf8'),'new')
 assert.equal(await readFile(resolve(p.legacy,'media','sample.png'),'utf8'),'old')
 await writeFile(resolve(p.media,'sample.png'),'old')
 await prepareUploads(p,()=>{});await stat(p.legacy)
 assert.equal(await readFile(resolve(p.media,'sample.png'),'utf8'),'old')
})
test('explicit storage directory remains unchanged',async t=>{
 const root=await fixture(t),p=storagePaths(root,{DATA_DIR:'existing'})
 await prepareUploads(p,()=>{});assert.equal(p.uploads,resolve(root,'existing'))
 assert.equal(storagePaths(root,{DATA_DIR:'old',UPLOAD_DIR:'new'}).uploads,resolve(root,'new'))
})
