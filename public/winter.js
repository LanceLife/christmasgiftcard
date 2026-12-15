const $=id=>document.getElementById(id),bar=document.querySelector('progress'),art=new Image(),v=document.querySelector('video')
art.src='/arctic.png'
let draft,lines=[],active='intro',busy=false
function show(which){
 stopPreview();active=which;v.pause();$('error').textContent=''
 for(const s of document.querySelectorAll('section'))s.hidden=s.id!==which

 scrollTo(0,0)
}
function err(e){$('error').textContent=/^[一-龥]/.test(e.message)?e.message:'暂时无法完成，请稍后再试。'}

function releaseFiles(){
 v.pause()
 if(v.src.startsWith('blob:'))URL.revokeObjectURL(v.src)
 v.removeAttribute('src');v.load()
 for(const a of [$('save'),$('portable')]){
  if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href)
  a.removeAttribute('href');a.hidden=true
 }
 $('offlineHint').hidden=true
}
async function view(blob,ext){
 releaseFiles()
 $('title').textContent='致 '+draft.kid
 $('save').href=v.src=URL.createObjectURL(blob)
 $('save').download='北极来信.'+ext
 $('save').hidden=false
 try{
  const link=offlineLink(await letterFile())
  $('portable').href=link.href;$('portable').download=link.download
  $('portable').hidden=$('offlineHint').hidden=false
 }catch{}
 show('viewer')
 v.onerror=()=>active==='viewer'&&($('error').textContent='此处无法预览视频，请下载后播放。')
 v.play().catch(()=>{})
}
const type=window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream&&window.AudioContext&&['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
if(!type){$('normal').hidden=true;$('exportHint').textContent='当前浏览器仅支持试播和下载离线信。如需导出视频，请使用新版浏览器。'}
$('home').onclick=()=>{releaseFiles();show('intro')}
document.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const n=$('kid').value.trim(),s=$('story').value.trim().replace(/[。！.!]+$/,'')
 if(!n||!s||s==='你'){$('error').textContent='请填写昵称和故事。';return}
 const theme=themeForStory(),detail=$('detail').value.trim(),wish=$('wish').value.trim(),author=$('author').value.trim()
 const signature=JSON.stringify([n,s,theme,detail,wish,author])
 if(draft?.scenes&&last===signature){show('review');still(0);return}
 const generated=writeScenes(n,s,theme,detail,wish,author)
 if(draft?.scenes&&last){
 const [oldName,oldStory,oldTheme,oldDetail,oldWish,oldAuthor]=JSON.parse(last)
 const before=writeScenes(oldName,oldStory,oldTheme,oldDetail,oldWish,oldAuthor)
 const edits=draft.scenes.map((x,i)=>i>0&&x!==before[i]?i:0).filter(Boolean)
 if(edits.some(i=>generated[i]!==before[i])&&!confirm('新内容会改动你校对过的句子。选择确定替换冲突句，取消则保留原稿。'))return
 for(const i of edits)if(generated[i]===before[i])generated[i]=draft.scenes[i]
 }
 lines=generated
 present({kid:n,story:s,theme,scenes:[...lines]},signature)
}
let last
function present(d,sig){
 draft=d;last=sig;lines=[...d.scenes]
 $('dear').textContent='亲爱的'+d.kid+'：';$('letter').textContent=compose(d);$('scenes').replaceChildren()
 lines.forEach((line,i)=>{
 const l=document.createElement('label'),x=document.createElement('textarea')
 l.textContent='第 '+(i+1)+' 幕';x.value=line;x.rows=2;x.readOnly=!i;x.spellcheck=false
 x.maxLength=36;x.onfocus=()=>still(i);x.oninput=()=>{lines[i]=draft.scenes[i]=x.value;$('letter').textContent=compose(draft);check(false);still(i)}
 l.append(x);$('scenes').append(l)
 })
 show('review');still(0)
}
function check(focus=true){
 const bad=lines.findIndex(x=>!x.trim()||x.length>36||x.split('\n').reduce((a,l)=>a+Math.max(1,Math.ceil(l.length/12)),0)>3)
 $('error').textContent=bad<0?'':'请检查第 '+(bad+1)+' 幕，不能为空或超过三行。'
 if(bad>=0&&focus){$('scenes').parentElement.open=true;const x=$('scenes').querySelectorAll('textarea')[bad];x.focus();x.setCustomValidity($('error').textContent);x.reportValidity();x.setCustomValidity('')}
 return bad<0
}
$('normal').onclick=async()=>{
 if(!type||busy||!check())return
 busy=true
 show('making');bar.value=0;$('status').textContent='正在准备配乐';$('hint').textContent='请保持页面在前台，约需 21 秒。切换页面将中止制作。'
 let stream,ctx,rec,frame,cancel
 try{
 ctx=new AudioContext();await ctx.resume()
 const sound=await ctx.decodeAudioData(await (await fetch('/score.wav')).arrayBuffer())
 await art.decode()
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280
 const g=canvas.getContext('2d');draw(g,0)
 const src=ctx.createBufferSource(),dest=ctx.createMediaStreamDestination()
 src.buffer=sound;src.connect(dest)
 stream=canvas.captureStream(25);stream.addTrack(dest.stream.getAudioTracks()[0])
 if(!type)throw Error('当前设备不支持视频制作，请更换浏览器。')
 rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:2600000})
 const parts=[]
 await new Promise((ok,no)=>{
 cancel=()=>{if(document.hidden)no(Error('制作中断，请重新制作。'))}
 document.addEventListener('visibilitychange',cancel);cancel()
 rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
 rec.onstop=ok;rec.onerror=no;rec.start()
 const start=ctx.currentTime;src.start()
 function tick(){const t=ctx.currentTime-start
 if(t>=21){rec.stop();return}
 draw(g,t);bar.value=90*t/21;$('status').textContent='已制作 '+Math.floor(t)+' 秒，共 21 秒';frame=requestAnimationFrame(tick)}
 tick()
 })
 const blob=new Blob(parts,{type:rec.mimeType})
 if(blob.size<10000)throw Error('未生成有效短片。')
 $('status').textContent='正在准备下载…'
 await view(blob,type.includes('mp4')?'mp4':'webm')
 }catch(e){show('review');err(e)}
 finally{busy=false;document.removeEventListener('visibilitychange',cancel);cancelAnimationFrame(frame);if(rec?.state==='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());ctx?.close()}
}

