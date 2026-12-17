const fs=require('node:fs'),{chromium}=require('playwright')
const data=(path,type)=>'data:'+type+';base64,'+fs.readFileSync(path).toString('base64')
const font=data('public/fonts/urbanist-latin-wght-normal.woff2','font/woff2')
const photo=data(__dirname+'/speaker.png','image/png')
const icon=fs.readFileSync('public/logo-icon-dark.svg','utf8')
;(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']})
 const page=await b.newPage()
 for(const fb of [true,false]){
 const platform=fb?'facebook':'twitter'
 async function save(type,width,height,html){
 await page.setViewportSize({width,height})
 await page.setContent('<style>*{margin:0}body{background:#111827;display:grid;place-items:center;height:100vh}svg{width:85%;height:auto;transform:translateY(-1%)}</style>'+html)
 await page.evaluate(()=>document.fonts.ready)
 await page.screenshot({path:__dirname+'/../'+platform+'-'+type+'.png'})
 }
 const size=fb?1080:400
 await save('profile',size,size,icon)
 await save('cover',fb?1640:1500,fb?720:500,`<style>
 @font-face{font-family:Urbanist;src:url(${font});font-weight:100 900}
 body{background:linear-gradient(90deg,transparent 5%,rgba(11,17,31,.94) 41%,rgba(11,17,31,.82) 52%,transparent 66%),url(${photo}) right ${fb?50:77}%/cover}
 main{position:absolute;left:${fb?15.5:7}%;top:${fb?44:42}%;transform:translateY(-50%);font:700 ${fb?91:94}px/1 Urbanist;color:white;letter-spacing:-.03em}
 span{color:#9895ff}
 div{margin:22px 0 0 4px;font-size: .396em;letter-spacing:.111em;color:#d4deef}
 </style><main><span>NXT</span> Smart Home<div>AUSTRALIA’S SMART HOME GUIDE</div></main>`)
 }
 await b.close()
})()
