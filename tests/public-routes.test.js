import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPath,matchPublicPath,publicHref,publicUrl} from '../frontend/src/publicRoutes.js'
const slides=['welcome','genzes','webmok','multiclout-jobs','test-abc123'].map(id=>({id}))
test('stable canonical public URLs and legacy aliases',()=>{
 assert.equal(publicPath('multiclout-jobs'),'/multiclout')
 assert.equal(publicPath('multiclout-jobs',true),'/multiclout-detail')
 assert.deepEqual(matchPublicPath('/multiclout-jobs-detail/',slides),{id:'multiclout-jobs',detail:true})
 assert.deepEqual(matchPublicPath('/webmok',slides),{id:'webmok',detail:false})
 assert.deepEqual(matchPublicPath('/test-abc123-detail',slides),{id:'test-abc123',detail:true})
 assert.deepEqual(matchPublicPath('/unpublished-detail',slides),{id:'welcome',detail:false})
})
test('offline HTML uses hash navigation without changing its file path',()=>{
 const loc=new URL('file:///C:/Arc/index.html')
 assert.equal(publicHref('genzes',true,loc),'/C:/Arc/index.html#/genzes-detail')
 assert.equal(publicUrl('genzes',true,new URL('https://arc.example/webmok')),'https://arc.example/genzes-detail')
})
