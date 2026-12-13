import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
const {outputFiles}=await build({entryPoints:['main.js'],bundle:true,write:false,minify:true,target:'es2020',legalComments:'inline'})
const data=(p,m)=>'data:'+m+';base64,'+read(p).toString('base64')
let html=read('page.html','utf8').replace('FONT_FILE',data('node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2','font/woff2'))
const assets={music:data('music.wav','audio/wav'),lake:data('lake.png','image/png'),photos:Array.from({length:12},(_,i)=>data('photo'+i+'.jpg','image/jpeg'))}
const legal=['three','@fontsource/great-vibes'].map(p=>read('node_modules/'+p+'/LICENSE','utf8')).join('\n')
write('index.html',html.replace('ASSET_DATA',()=>JSON.stringify(assets)).replace('BUNDLE_CODE',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script')).replace('LICENSES',()=>legal))


