import {config} from './firebase-config.js';
let db,uid,api,room='',color='',stop=null,busy=false,live=false;
const status=t=>$('onlineStatus').textContent=t;
async function connect(){if(db)return;if(!config.apiKey||!config.databaseURL)throw Error('Configure firebase-config.js conforme o README.');const base='https://www.gstatic.com/firebasejs/10.14.1/';const [a,b,c]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-database.js')]);const app=a.initializeApp(config);uid=(await b.signInAnonymously(b.getAuth(app))).user.uid;db=c.getDatabase(app);api=c}
function leave(){stop?.();stop=null;room='';color='';live=false;busy=false;status('Fora da sala.');$('onlinePanel').hidden=true;}window.onlineLeave=leave;
window.onlineCanPlay=t=>live&&!busy&&color===t;
function listen(code){stop?.();room=code;$('mode').value='online';$('onlinePanel').hidden=false;tok++;stop=api.onValue(api.ref(db,'rooms/'+code),snap=>{const r=snap.val();if(!r){live=false;status('Sala não encontrada.');return}color=r.white===uid?'w':r.black===uid?'b':'';live=!!r.black&&!!color;let s=init(),h=[],l=null;for(const u of (r.moves||'').split(' ').filter(Boolean)){const m=mv(s,u);if(!m){live=false;status('Histórico inválido.');return}h.push({s,l});s=ap(s,m);l=m}S=s;H=h;last=l;flip=color==='b';sel=-1;tg=[];draw();status('Sala '+code+' · '+(color==='w'?'Brancas':'Pretas')+' · '+(live?'Partida conectada':'Aguardando amigo'));},e=>{live=false;status(e.message)})}
let entering=false;
async function enter(create){
 if(entering)return;
 entering=true;
 try{
  await connect();leave();$('onlinePanel').hidden=false;status('Conectando…');
  let code=create?Array.from(crypto.getRandomValues(new Uint8Array(9)),x=>x.toString(16).padStart(2,'0')).join(''):$('roomCode').value.trim().toLowerCase();
  if(!/^[a-f0-9]{18}$/.test(code))throw Error('Código inválido.');
  const ref=api.ref(db,'rooms/'+code);
  if(create){
   const result=await api.runTransaction(ref,r=>r?undefined:{white:uid,black:'',moves:'',count:0},{applyLocally:false});
   if(!result.committed)throw Error('Não foi possível criar a sala. Tente novamente.');
  }else{
   let r=(await api.get(ref)).val();
   if(!r)throw Error('Sala não encontrada. Confira o código do convite.');
   if(r.white===uid||r.black===uid){$('roomCode').value=code;listen(code);return;}
   if(r.black)throw Error('Sala ocupada: já existem dois jogadores.');
   try{await api.update(ref,{black:uid});}catch(e){
    r=(await api.get(ref)).val();
    if(!r)throw Error('Sala não encontrada.');
    if(r.black&&r.black!==uid)throw Error('Sala ocupada: outro jogador entrou primeiro.');
    if(r.black!==uid)throw e;
   }
  }
  $('roomCode').value=code;listen(code);
 }catch(e){status(e.message)}finally{entering=false}
}
window.onlineMove=async m=>{if(!window.onlineCanPlay(S.t))return;busy=true;const count=H.length,u=SQ(m.f)+SQ(m.t)+(m.p||'');try{const result=await api.runTransaction(api.ref(db,'rooms/'+room),r=>{if(!r||r.count!==count||!r.black||(count%2?r.black:r.white)!==uid)return;return {...r,count:count+1,moves:(r.moves?r.moves+' ':'')+u}},{applyLocally:false});if(!result.committed)status('Lance não enviado; tente novamente.')}catch(e){status(e.message)}finally{busy=false}};
$('onlineOpen').onclick=()=>{$('mode').value='online';$('mode').onchange()};$('createRoom').onclick=()=>enter(true);$('joinRoom').onclick=()=>enter(false);$('leaveRoom').onclick=()=>{leave();$('mode').value='w';$('onlinePanel').hidden=true;reset()};$('copyRoom').onclick=async()=>{if(!room)return;const u=new URL(location.href);u.searchParams.set('sala',room);try{await navigator.clipboard.writeText(u.href);status('Convite copiado.')}catch{status('Compartilhe o código '+room)}};const invite=new URL(location.href).searchParams.get('sala');if(invite){$('onlineOpen').click();$('roomCode').value=invite}
