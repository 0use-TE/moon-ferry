const fs=require('fs'),path=require('path'),build=require('esbuild')
process.chdir(__dirname)
fs.mkdirSync('../docs',{recursive:true})
fs.writeFileSync('../docs/.nojekyll','')
let test=process.argv.includes('--test')
let code=build.buildSync({absWorkingDir:__dirname,entryPoints:['game.js'],bundle:true,minify:true,define:{__TEST__:test?'true':'false'},write:false,legalComments:'inline',target:'chrome105'}).outputFiles[0].text
let css=build.transformSync(['theme.css','interface.css'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),{loader:'css',minify:true}).code
const postcards=Object.fromEntries(fs.readdirSync('postcards').filter(f=>/^\d+(-\d+)?\.webp$/.test(f)).sort()
 .map(f=>[f.slice(0,-5),'data:image/webp;base64,'+fs.readFileSync('postcards/'+f).toString('base64')]))
let html=fs.readFileSync('template.html','utf8').replace('GAME_STYLE',()=>css).replace('POSTCARDS',()=>JSON.stringify(postcards)).replace('ACTOR_BIN',()=>fs.readFileSync('actors.pak').toString('base64')).replace('MATTE_SRC',()=>'data:image/png;base64,'+fs.readFileSync('river.png').toString('base64')).replace('PINNACLE_SRC',()=>'data:image/png;base64,'+fs.readFileSync('sky.png').toString('base64')).replace('GAME_CODE',()=>code.replace(/<\/script/gi,'<\\/script'))
let libs=['three','meshoptimizer'].map(n=>n+'\n'+fs.readFileSync(path.join(path.dirname(require.resolve(n)),n==='three'?'../LICENSE':'LICENSE.md'),'utf8'))
html+='\n<!--\n'+libs.join('\n')+'\n-->'
fs.writeFileSync(test?'test.html':'../docs/index.html',html)
console.log('Built '+(html.length/1048576).toFixed(2)+' MB')
