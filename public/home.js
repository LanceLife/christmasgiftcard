const movie = document.querySelector('#movie');
const play = document.querySelector('#play');
const captions = document.querySelector('#subtitle');
const words = document.querySelector('#words');
const choices = document.querySelectorAll('[data-name]');
const story = document.querySelector('#story');
const direct = document.querySelector('#direct');
const films = {
 mia:['米娅','六岁的米娅在睡前给小狗盖好了毯子。','这件事，怎么传到了遥远的北极？'],
 noah:['诺亚','七岁的诺亚陪着妹妹，一圈圈地练习骑车。','圣诞老人想把一句话悄悄告诉他。']
};
let subtitles=false;
function setSubtitles(){
 words.track.mode = subtitles?'showing':'disabled';
 captions.textContent='中文字幕　'+(subtitles?'开':'关');
 captions.setAttribute('aria-pressed',String(subtitles));
}
function showCover(){movie.controls=false;play.hidden=false}
function choose(id){
 const [name,a,b]=films[id];
 movie.pause();
 movie.poster='/films/'+id+'.jpg';
 movie.src=direct.href='/films/'+id+'.mp4';
 words.src='/films/'+id+'.vtt';
 movie.setAttribute('aria-label','给'+name+'的来信');
 play.setAttribute('aria-label','播放'+name+'的来信');
 story.replaceChildren(a,document.createElement('br'),b);
 choices.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.name===id)));
 showCover();setSubtitles();
}
choices.forEach(btn=>btn.onclick=()=>{if(btn.getAttribute('aria-pressed')!=='true')choose(btn.dataset.name)});
captions.onclick=()=>{subtitles=words.track.mode!=='showing';setSubtitles()};
movie.textTracks.onchange=()=>{subtitles=words.track.mode==='showing';captions.textContent='中文字幕　'+(subtitles?'开':'关');captions.setAttribute('aria-pressed',String(subtitles))};
play.onclick=()=>{play.hidden=true;movie.controls=true;movie.play().catch(()=>{movie.controls=true})};
movie.onended=()=>{movie.load();showCover()};
movie.onplay=()=>{play.hidden=true;movie.controls=true};
showCover();
