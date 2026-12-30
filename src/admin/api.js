export async function api(path,body){
 const res=await fetch('/api/'+path,body===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','x-arc':'1'},body:JSON.stringify(body)})
 const data=await res.json().catch(()=>({}))
 if(!res.ok)throw Object.assign(new Error(data.error||'The server did not respond.'),{status:res.status})
 return data
}
// XMLHttpRequest, because fetch cannot report upload progress.
export const upload=(file,progress)=>new Promise((done,fail)=>{
 const x=new XMLHttpRequest(),body=new FormData()
 body.append('file',file)
 x.open('POST','/api/admin/uploads');x.setRequestHeader('x-arc','1')
 x.upload.onprogress=e=>e.lengthComputable&&progress(Math.round(e.loaded/e.total*100))
 x.onload=()=>{let d={};try{d=JSON.parse(x.responseText)}catch{}x.status===200?done(d.url):fail(Object.assign(new Error(d.error||'Upload failed.'),{status:x.status}))}
 x.onerror=()=>fail(new Error('Upload failed. Check your connection.'))
 x.send(body)
})
