// Checks that a world outlives a restart of everything, and that newcomers are told of what has been built. Starts its own relay and keeper, and takes about a minute: npm run test-save
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('.',import.meta.url)),SAVE=mkdtempSync(join(tmpdir(),'pangaea-')),PORT=20000+Math.floor(Math.random()*20000),ROOM='saved-aaaaaaaaaa',env={...process.env,PORT,TRIAL:1,KEEP:'only-for-this-test-0123456789',ROOM,RELAY:'ws://localhost:'+PORT,SAVE},FILE=join(SAVE,ROOM+'.json');
const live=new Set,run=(f,more={})=>{const c=spawn(process.execPath,[f],{cwd,env:{...env,...more}}),p={c,said:'',end:new Promise(y=>c.on('exit',(k,s)=>{live.delete(c);y(k)}))};live.add(c);for(const s of[c.stdout,c.stderr])s.on('data',d=>p.said+=d);return p};
const until=async(p,t,ms=30000)=>{const a=Date.now();while(!p.said.includes(t)){if(Date.now()-a>ms)throw new Error('Waited too long for '+t+' in: '+p.said);await new Promise(f=>setTimeout(f,50))}},stop=p=>{p.c.kill('SIGTERM');return p.end};
const start=async()=>{const r=run('local.mjs');await until(r,'http://');const k=run('keeper/keeper.mjs');await until(k,'Keeping');return[r,k]},camp=p=>/CAMP (.*)/.exec(p.said)?.[1];
try{
  let[r,k]=await start();const a=run('keeper/player.mjs',{AT:'0.8,-0.8',SECS:12,BUILD:1,CAMP:1,EXACT:1});assert.equal(await a.end,0,a.said);assert.equal(camp(a),'1,1,1');await stop(k);await stop(r);assert.ok(existsSync(FILE)&&existsSync(join(SAVE,ROOM+'.camps.json')));
  // everything has stopped. Somebody new comes after it has all been started again
  [r,k]=await start();assert.match(k.said,/Opened the world/);const b=run('keeper/player.mjs',{AT:'0.8,-0.8',SECS:8,CAMP:1,EXACT:1}),far=run('keeper/player.mjs',{AT:'30,20',SECS:8,CAMP:1,EXACT:1,NAME:'Bob'});assert.equal(await far.end,0,far.said);assert.equal(camp(far),'0,0,0','what somebody far away is given');assert.equal(await b.end,0,b.said);assert.equal(camp(b),'1,1,1','what a newcomer finds after the restart');await stop(k);await stop(r);
  // a broken save is left as it is
  writeFileSync(FILE,'{"v":1,"camp1":"{bro');const c=run('keeper/keeper.mjs');assert.equal(await c.end,3);assert.equal(readFileSync(FILE,'utf8'),'{"v":1,"camp1":"{bro');
  console.log('The world is still there after a restart');
}finally{for(const c of live)c.kill('SIGKILL');rmSync(SAVE,{recursive:true,force:true})}
