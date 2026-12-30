const thumbs=import.meta.glob('./thumbs/*.{jpg,png}',{eager:true,import:'default'})
export const thumb=id=>thumbs['./thumbs/'+id+(id[0]==='I'?'.png':'.jpg')]
