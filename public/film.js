function draw(g,t,captions=lines){
 const shade=g.createLinearGradient(0,0,0,1280)
 shade.addColorStop(0,'#021221bc');shade.addColorStop(.33,'#04172c55');shade.addColorStop(.57,'#04172c08');shade.addColorStop(1,'#00111f40')
 g.drawImage(art,0,0,720,1280);g.fillStyle=shade;g.fillRect(0,0,720,1280)
 for(let i=1;i<130;i++){g.globalAlpha=.16+i%7*.065;g.beginPath();g.arc((i*139+16*Math.sin(i+t*.6))%720,(i*213+t*(23+i%6*10))%1290,1+i%4*.48,0,7);g.fillStyle='#fff';g.fill()}
 let b=Math.min(6,Math.floor(t/3)),p=t%3
 g.globalAlpha=Math.min(1,(p+.08)*4,(3-p)*4);g.fillStyle='#fff2d9';g.textAlign='center';g.font='32px serif';g.fillText('✧',360,95)
 let rows=captions[b].split('\n').flatMap(s=>{if(!s)return [''];let chars=Array.from(s),w=Math.ceil(chars.length/Math.ceil(chars.length/12));return Array.from({length:Math.ceil(chars.length/w)},(_,i)=>chars.slice(i*w,i*w+w).join(''))})
 g.font='46px "Songti SC",serif';rows.forEach((l,i)=>g.fillText(l,360,209+(i-(rows.length-1)/2)*65,630));g.globalAlpha=1
}

function themeForStory(){
 const pick=$('theme').value, text=$('story').value
 if(pick!=='auto')return pick
 if(/小狗|小猫|毛毯|动物|小鸟|流浪/.test(text))return 'snow'
 if(/分享|送给|留给|妹妹|弟弟|陪伴|朋友/.test(text))return 'light'
 return 'star'
}
function compose(d){return d.scenes.slice(1).join('\n')}
