import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mkdir, rename, stat, readdir, copyFile, readFile, writeFile } from 'node:fs/promises'
import { constants } from 'node:fs'
import { createHash } from 'node:crypto'

const backendRoot = dirname(dirname(fileURLToPath(import.meta.url)))
export function storagePaths(root=backendRoot, env=process.env) {
  const override=env.UPLOAD_DIR||env.DATA_DIR
  const uploads=resolve(root,override||'uploads')
  return {uploads,media:resolve(uploads,'media'),thumbs:resolve(uploads,'thumbs'),legacy:resolve(root,'data'),defaultStorage:!override}
}
export const {uploads,media,thumbs}=storagePaths()
const exists=async p=>stat(p).then(()=>true,e=>{if(e.code==='ENOENT')return false;throw e})
const fingerprint=async p=>createHash('sha256').update(await readFile(p)).digest('hex')

// Run before the server accepts requests. Rename the default old directory
// atomically when possible. If both exist, preserve the old folder as a backup
// and copy only identical/missing files; conflicts stop startup without deletion.
export async function prepareUploads(paths=storagePaths(), log=console.log) {
  const {uploads,legacy,defaultStorage}=paths
  if(defaultStorage&&uploads!==legacy&&await exists(legacy)) {
    const marker=resolve(uploads,'.legacy-imported-v1')
    if(!await exists(uploads)){
      await rename(legacy,uploads)
      log('Migrated backend/data to backend/uploads')
    } else if(!await exists(marker)){
      async function merge(from,to){
        await mkdir(to,{recursive:true})
        for(const entry of await readdir(from,{withFileTypes:true})){
          const src=resolve(from,entry.name),dst=resolve(to,entry.name)
          if(entry.isDirectory())await merge(src,dst)
          else if(entry.isFile()){
            try{await copyFile(src,dst,constants.COPYFILE_EXCL)}
            catch(e){
              if(e.code!=='EEXIST')throw e
              if(await fingerprint(src)!==await fingerprint(dst))throw new Error('Upload migration conflict: '+entry.name+'. Back up both folders and resolve the duplicate before restarting.')
            }
          }else throw new Error('Unexpected entry in legacy uploads: '+entry.name)
        }
      }
      await merge(legacy,uploads)
      await writeFile(marker,'Legacy data imported; original directory retained as backup.\n')
      log('Imported backend/data into backend/uploads; original retained as a backup')
    }
  }
  await mkdir(paths.media,{recursive:true})
  await mkdir(paths.thumbs,{recursive:true})
  return paths
}
