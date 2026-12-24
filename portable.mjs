// Pack the Vite production output into a single local presentation.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
const load=path=>readFileSync(join('dist',path))
const data=(path,type)=>'data:'+type+';base64,'+load(path).toString('base64')
let html=load('index.html').toString()
const styles=html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/)
const script=html.match(/<script [^>]+src="([^"]+)"[^>]*><\/script>/)
const css=load(styles[1]).toString().replace(/url\(([^()]+?\.woff2?)\)/g,(_,path)=>'url('+data(path,'font/'+path.split('.').pop())+')')
const js=load(script[1]).toString().replace(/\/(heart|torso|ward)\.png/g,path=>data(path,'image/png')).replace(/<\/script/gi,'<\\/script')
html=html.replace(styles[0],()=>'<style>'+css+'</style>').replace(script[0],()=>'<script type="module">'+js+'</script>')
writeFileSync('Lecture 22.html',html)
console.log('Created Lecture 22.html for offline presentation.')
