import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const release=JSON.parse(readFileSync('public/release.json','utf8'));
assert.equal(release.project,'christmasgiftcard');
assert.match(release.release,/^\d{4}\.\d{2}\.\d{2}\.\d+$/);
const read=p=>readFileSync('public/'+p,'utf8');
const clock=x=>x.split(':').reduce((a,n)=>a*60+Number(n),0);
const routes = new Set(['/login','/register','/forgot-password','/auth/confirm']);
for(const page of ['index.html','winter.html','account.html']){
 for(const [,url] of read(page).matchAll(/(?:src|href)="([^"]+)"/g)){
  assert(routes.has(url)||existsSync('public/'+url.split('?')[0]),url);
 }
}
for(const name of ['mia','noah']){
 const p='films/'+name;
 const media=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json','public/'+p+'.mp4']));
 const [v,a]=media.streams;
 assert.equal(v.r_frame_rate,'25/1');assert.equal(a.codec_name,'aac');
 assert.equal(v.nb_frames,name==='mia'?'1168':'1192');
 assert(existsSync('public/'+p+'.jpg'));
 const cues=[...read(p+'.vtt').matchAll(/^([0-9:.]+) --> ([0-9:.]+)$/gm)];
 assert(cues.length===14);
 let last=0;
 for(const [,x,y] of cues){assert(clock(x)>=last&&clock(y)>clock(x)&&clock(y)<=Number(v.duration));last=clock(y)}
 console.log(name,v.nb_frames,v.duration,cues.length);
}
