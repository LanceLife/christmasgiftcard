const occasions=[
 {key:'auto',label:'圣诞',head:'那件小事，\n圣诞老人也记得。',lead:'孩子悄悄做的那件好事，\n今年，让圣诞老人写进信里。',name:'露在外面的小爪子',ask:'孩子做过哪件让你心软的小事？',sample:['亲爱的米娅：','昨晚，我正要关掉北极的灯。','忽然看见一只小爪子，\n露在毯子外面。','你明明已经钻进了被窝，','又爬起来，给小狗掖了掖毯角。','今晚，换我给你掖好星光。','圣诞快乐，米娅！\n爱你的圣诞老人'],tips:['愿你也总被这样温柔地照顾。','愿你的小小心愿，今晚有回音。'],hint:['你给睡着的小狗盖好了毯子','还轻轻把它的小爪子放了回去','圣诞老人']},
 {key:'birthday',label:'生日',head:'第一块蛋糕，\n这次留给你。',lead:'写下对方曾经让给你的那一点甜。\n今年，把它放回寿星的盘子里。',name:'唯一的草莓',ask:'寿星曾经为你做过什么？',sample:['亲爱的小满：','去年，蛋糕上只有一颗草莓。','你把它拨到我盘子里。','“我今天刚好不想吃。”','可我知道，你最爱草莓。','今年我买了满满一盒。\n全是你的。','生日快乐，小满！\n姐姐'],tips:['今天，轮到你先许愿。','愿你喜欢的事，不必留到明年。'],hint:['你把蛋糕上唯一的草莓留给了我','明明那也是你最喜欢的','姐姐']},
 {key:'anniversary',label:'纪念日',head:'那场雨停了，\n我还记得你的左肩。',lead:'有些日子，记住它的方式很简单。\n一把悄悄偏过来的伞，一句迟到很久的谢谢。',name:'半边肩膀',ask:'哪一个瞬间，让你想和对方再走一程？',sample:['亲爱的阿宁：','第一次见面，雨下得很大。','一路上，你都说伞够大。','到家我才看见，','你的左肩，湿了一大片。','下次下雨，换我来撑伞。','相识纪念日快乐！\n小梁'],tips:['下一段路，也想和你慢慢走。','往后每一年，都想再听你讲一遍。'],hint:['你第一次来接我时下着雨','后来才发现你的左肩全湿了','小梁']}
]
function occasion(t){return occasions.find(o=>o.key===t)||occasions[0]}
function sentence(t){return /[。！？!?….”」]$/.test(t)?t:t+'。'}
function writeScenes(n,s,t,d,w,a){
 const o=occasion(t),holiday=o===occasions[0],birth=t==='birthday'
 s=s.replace(/[。！.!]+$/,'');let story=sentence(s.replace(/\s+/g,' ').trim()),chars=Array.from(story)
 let chunks=[story]
 if(chars.length>20){
 let mid=Math.ceil(chars.length/2),cut=mid
 for(let j=0;j<=5;j++){let i=[mid-j,mid+j].find(i=>/[，。；、！ ]/.test(chars[i]));if(i!==undefined){cut=i+1;break}}
 chunks=[chars.slice(0,cut).join(''),chars.slice(cut).join('')]
 }
 const start=holiday?({snow:'小鹿睡着了，鼻尖还沾着雪。',light:'北极的小屋还亮着一盏灯。',star:'今晚，北极的星星里多了一颗。'})[t]||'今晚，北极的星星里多了一颗。':birth?'吹蜡烛前，想先谢谢你。':'今天，又到了我们相识的日子。'
 const lead=holiday?'我想起了你。':birth?'有一件事，我一直记在心里。':'一闭上眼，我又回到了那天。'
 const echo=holiday?'这份温柔，连北极都收到了。':birth?'你也许早就忘了，我可没有。':'原来，一瞬间也能记这么久。'
 const tail=holiday?'圣诞快乐':birth?'生日快乐':'纪念日快乐'
 const who=a||(holiday?'爱你的圣诞老人':'')
 return ['亲爱的'+n+'：',start,...(chunks.length===1?[lead]:[]),...chunks,d?sentence(d):echo,w?sentence(w):o.tips[0],tail+'，'+n+'！'+(who?'\n'+who:'')]
}
let chosen=occasions[0],playing=false,raf=0,token=0,current=0,offset=0
const music=new Audio('/score.wav');music.preload='none';music.volume=.36
const group=[...$('occasions').children]
function choose(o){
 chosen=o;group.forEach((b,i)=>b.setAttribute('aria-pressed',o===occasions[i]))
 $('headline').textContent=o.head;$('lead').textContent=o.lead;$('demo').textContent='看样片 · '+o.label
}
group.forEach((b,i)=>b.onclick=()=>choose(occasions[i]))
choose(chosen)
function paper(){
 const o=occasion($('theme').value),n=$('kid').value.trim(),s=$('story').value.trim(),d=$('detail').value.trim(),w=$('wish').value.trim(),a=$('author').value.trim()
 $('ask').textContent=o.ask;$('story').placeholder=o.hint[0];$('detail').placeholder=o.hint[1];$('author').placeholder=o.hint[2];$('wish').placeholder=o.tips[0]
 $('recipient').textContent=n?'亲爱的'+n+'：':'亲爱的……'
 $('ink').textContent=s?writeScenes(n,s,themeForStory(),squash(d),w,a).slice(1,6).join('\n'):'先写一件小事。\n想想那天，你看见了什么？\n\n这里会慢慢出现你的信。'
 $('sign').textContent=a||(o===occasions[0]?'圣诞老人':'')
 $('paperHint').textContent='已写 '+$('story').value.length+' / 42 字　·　只在本机预览'
}
function squash(t){return t.replace(/\s+/g,' ')}
function prompts(){
 const o=occasion($('theme').value);$('help').replaceChildren()
 for(const tip of o.tips){const b=document.createElement('button');b.type='button';b.textContent=tip;b.onclick=()=>{$('wish').value=tip;paper();$('wish').focus()};$('help').append(b)}
 paper()
}
document.querySelector('form').addEventListener('input',paper)
$('theme').onchange=prompts
function start(){
 if(occasion($('theme').value)!==chosen){
 if(($('kid').value||$('story').value)&&!confirm('切换主题将清空本页未制作的内容，继续吗？'))return
 document.querySelector('form').reset();draft=null;$('theme').value=chosen.key
 }
 prompts();show('editor')
}
$('start').onclick=start
$('edit').onclick=()=>{prompts();show('editor')}
$('another').onclick=()=>{draft=null;releaseFiles();document.querySelector('form').reset();$('theme').value=chosen.key;start()}
$('back').onclick=()=>{choose(occasion($('theme').value));show('intro')}
function stopPreview(){token++;cancelAnimationFrame(raf);music.pause();playing=false;$('watch').textContent='从这幕试播';$('replay').textContent='继续'}
function highlight(i){current=i;$('previewBar').value=i+1;$('clock').textContent='第 '+(i+1)+' 幕　·　'+i*3+' 至 '+(i+1)*3+' 秒';Array.from($('scenes').children).forEach((l,k)=>l.classList.toggle('selected',k===i))}
function still(i){
 stopPreview();highlight(i);const run=token
 art.decode().then(()=>{if(run===token)draw($('screen').getContext('2d'),i*3+1.4,lines)}).catch(()=>{if(run===token)$('error').textContent='雪景未载入，请检查网络后再试。'})
}
function playMovie(sample,from){
 stopPreview();const run=token;playing=true
 const c=$(sample?'example':'screen').getContext('2d'),words=sample?chosen.sample:lines
 $(sample?'replay':'watch').textContent='暂停'
 music.currentTime=from;music.play().catch(()=>{})
 art.decode().then(()=>{
 let start=performance.now()
 function frame(){
 if(run!==token)return
 const t=from+(performance.now()-start)/1000
 if(t>=21){stopPreview();offset=0;if(!sample)still(0);else{$('replay').textContent='重播';draw(c,19.5,words)}return}
 const i=Math.floor(t/3)
 if(sample){offset=t;$('exampleText').textContent='第 '+(i+1)+' 幕　／　21 秒'}else if(i!==current)highlight(i)
 draw(c,t,words);raf=requestAnimationFrame(frame)
 }
 frame()
 }).catch(()=>{if(token===run){stopPreview();$(sample?'exampleText':'clock').textContent='雪景载入失败，请稍后重试。'}})
}
$('watch').onclick=()=>{if(playing)stopPreview();else if(check())playMovie(false,current*3)}
$('previewBar').oninput=e=>still(+e.target.value-1)
$('demo').onclick=()=>{$('exampleTitle').textContent=chosen.name;$('sample').showModal();playMovie(true,0)}
$('replay').onclick=()=>playing?stopPreview():playMovie(true,offset)
$('sample').onclose=()=>{stopPreview()}
$('closeExample').onclick=()=>$('sample').close()
$('write').onclick=()=>{stopPreview();$('sample').close();start()}

function dataURL(blob){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(Error('未能读取信件素材。'))
  reader.readAsDataURL(blob)
 })
}
let resources
async function letterFile(){
 if(!resources)resources=Promise.all(['/card.html','/arctic.png','/score.wav'].map(async (path,i)=>{
  const r=await fetch(path)
  if(!r.ok)throw Error('信纸或配乐暂时不可用，请重试。')
  return i?dataURL(await r.blob()):r.text()
 })).catch(e=>{resources=null;throw e})
 const [tpl,image,sound]=await resources
 const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const vars={ARCTIC_IMAGE:image,WINTER_AUDIO:sound,DEAR_NAME:esc('亲爱的'+draft.kid),LETTER_BODY:esc(lines.slice(1).join('\n'))}
 return tpl.replace(/ARCTIC_IMAGE|WINTER_AUDIO|DEAR_NAME|LETTER_BODY/g,k=>vars[k])
}
function offlineLink(content){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([content],{type:'text/html;charset=utf-8'}))
 link.download='北极来信.html'
 return link
}
for(const action of ['rehearse','downloadLetter']){
 $(action).onclick=async()=>{
  if(!check())return
  stopPreview();const b=$(action);b.disabled=true
  try{
   const content=await letterFile()
   if(active!=='review')return
   if(action==='rehearse'){
    document.querySelector('iframe').srcdoc=content
    $('envelope').showModal()
   }else{
    const link=offlineLink(content)
    document.body.append(link);link.click();link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
   }
  }catch{$('error').textContent='暂时无法打包信件，请稍后重试。'}finally{b.disabled=false}
 }
}
$('closeLetter').onclick=()=>$('envelope').close()
$('envelope').onclose=()=>document.querySelector('iframe').removeAttribute('srcdoc')

