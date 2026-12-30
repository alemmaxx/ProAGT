/* Kunci app: kata laluan dan cap jari / muka. Kata laluan tidak disimpan, hanya cap semakannya (PBKDF2).
   Kunci({baca, tulis, buka}): baca() pulangkan rekod atau null, tulis(rekod) simpan, buka() dipanggil sekali selepas dibuka. */
window.Kunci=(()=>{
  const REHAT={terus:0,minit:60e3,tutup:Infinity},B=Telefon.asli?Telefon.plug('CapJari'):null;
  let R=null,O=null,D=null,sudah=false,tidur=0,bio=false,tanya=false,pas=0;
  const bila=()=>R&&R.bila in REHAT?R.bila:'terus';

  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
  async function cap(pass,garam,n){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveBits']);
    return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(garam),iterations:n},k,256))}
  async function baru(pass){const garam=hex(crypto.getRandomValues(new Uint8Array(16))),n=200000;R={garam,n,h:await cap(pass,garam,n),bio:R?R.bio:bio,bila:bila(),salah:0,tunggu:0};await O.tulis(R)}
  // pulangkan '' jika betul, atau ayat untuk dipapar
  async function semak(pass){
    const t=R.tunggu-Date.now();if(t>0&&t<=9e5)return`${_('Cuba lagi dalam')} ${Math.ceil(t/1000)} ${_('saat')}`;
    if(await cap(pass,R.garam,R.n)===R.h){R.salah=0;R.tunggu=0;await O.tulis(R);return''}
    R.salah++;if(R.salah>=5)R.tunggu=Date.now()+Math.min(9e5,3e4*2**(R.salah-5));await O.tulis(R);
    return R.salah>=5?`${_('Salah.')} ${_('Cuba lagi dalam')} ${Math.ceil((R.tunggu-Date.now())/1000)} ${_('saat')}`:_('Kata laluan salah')}
  const sah=async()=>{if(!B||tanya)return false;tanya=true;try{return (await B.sah({tajuk:_('Buka ProAGT'),kata:_('Guna kata laluan')})).ok}catch(e){return false}finally{tanya=false}};
  function skrin(isi,tajuk){if(D)D.remove();D=document.createElement('dialog');D.id='kunci';D.setAttribute('aria-label',_(tajuk));D.innerHTML=`<div class="kp"><div class="kh"><h1>ProAGT</h1>${Bahasa.butang()}</div><p>${_(tajuk)}</p>${isi}<p class="ks" role="alert"></p></div>`;
    D.addEventListener('cancel',e=>e.preventDefault());document.body.append(D);D.showModal();return D}
  const medan=(id,n,ac)=>`<label>${_(n)}<input id="${id}" type="password" autocomplete="${ac}" autocapitalize="off"></label>`;
  const kata=s=>{if(D)D.querySelector('.ks').textContent=s};
  function lepas(){if(D){D.close();D.remove();D=null}if(!sudah){sudah=true}O.buka()}
  const lihat=()=>`<label class="chk"><input type="checkbox" class="lihat">${_('Tunjuk kata laluan')}</label>`;
  const pasangLihat=d=>d.querySelector('.lihat').onchange=e=>d.querySelectorAll('input:not([type=checkbox])').forEach(i=>i.type=e.target.checked?'text':'password');
  // batal: hanya bila tukar kata laluan
  function cipta(batal){const d=skrin(`<form>${medan('k1','Kata laluan baru','new-password')}${medan('k2','Taip sekali lagi','new-password')}${lihat()}${bio&&!R?`<label class="chk"><input type="checkbox" id="kb" checked>${_('Guna cap jari / muka')}</label>`:''}<button class="main">${_('Simpan')}</button>${batal?`<button type="button" class="kx">${_('Batal')}</button>`:''}</form>`,batal?'Tukar kata laluan':'Buat kata laluan');
    ulang(d,()=>cipta(batal));pasangLihat(d);if(batal)d.querySelector('.kx').onclick=lepas;
    d.querySelector('form').onsubmit=async e=>{e.preventDefault();const a=d.querySelector('#k1').value,b=d.querySelector('#k2').value;if(a.length<6)return kata(_('Minimum 6 huruf/nombor'));if(a!==b)return kata(_('Kata laluan tak sama'));
      const g=d.querySelector('#kb');if(g)bio=g.checked;const s=d.querySelector('.main');s.disabled=true;try{await baru(a);lepas()}catch(x){s.disabled=false;kata(_('Tak dapat disimpan'))}}}
  const ulang=(d,f)=>d.querySelector('.bhs').onclick=()=>{Bahasa.tukar();f()};
  function kunci(diam){if(!R||(D&&D.open&&D.dataset.kunci))return;
    const d=skrin(`<form>${medan('k0','Kata laluan','current-password')}${lihat()}<button class="main">${_('Buka')}</button>${bio&&R.bio?`<button type="button" class="kj">${_('Cap jari / muka')}</button>`:''}</form>`,'App dikunci');d.dataset.kunci=1;ulang(d,()=>{delete d.dataset.kunci;kunci(true)});pasangLihat(d);
    d.querySelector('form').onsubmit=async e=>{e.preventDefault();const s=d.querySelector('.main'),i=d.querySelector('#k0');s.disabled=true;const m=await semak(i.value);s.disabled=false;if(!m)return lepas();i.value='';kata(m)};
    const j=d.querySelector('.kj');if(j){const f=async()=>{if(await sah()&&D===d){R.salah=0;R.tunggu=0;O.tulis(R);lepas()}};j.onclick=f;d.cuba=f;if(diam!==true)f()}}
  // keluar app: kunci terus. Balik ke app: minta cap jari
  function luar(){if(!sudah||tidur)return;tidur=Date.now();const z=Telefon.izin;pas=z&&tidur-z.t<12e4?z.had:0;if(!pas&&bila()==='terus')kunci(true)}
  function masuk(){if(!tidur)return;const t=Date.now()-tidur;tidur=0;Telefon.izin=null;if(D&&D.dataset.kunci){if(D.cuba)D.cuba();return}if(bila()!=='tutup'&&(t<0||t>Math.max(pas,REHAT[bila()])))kunci()}
  document.addEventListener('visibilitychange',()=>document.hidden?luar():masuk());
  if(Telefon.asli)Telefon.plug('App').addListener('appStateChange',e=>e.isActive?masuk():luar());
  return{
    async mula(o){O=o;R=await o.baca();if(B)try{bio=(await B.ada()).ok}catch(e){}R?kunci():cipta(false)},
    kunci,terkunci:()=>!!(D&&D.open),
    // tukar kata laluan: sahkan dulu dengan kata laluan lama atau cap jari
    async tukar(){if(bio&&R.bio&&await sah())return cipta(true);const lama=()=>{const d=skrin(`<form>${medan('k0','Kata laluan lama','current-password')}${lihat()}<button class="main">${_('Teruskan')}</button><button type="button" class="kx">${_('Batal')}</button></form>`,'Tukar kata laluan');ulang(d,lama);pasangLihat(d);
      d.querySelector('.kx').onclick=lepas;d.querySelector('form').onsubmit=async e=>{e.preventDefault();const i=d.querySelector('#k0'),m=await semak(i.value);if(!m)return cipta(true);i.value='';kata(m)}};lama()},
    bila,async tetapBila(v){R.bila=v;await O.tulis(R)},adaBio:()=>bio,guna:()=>!!(R&&R.bio),
    async tetapBio(on){if(on&&!await sah())return false;R.bio=on;await O.tulis(R);return true}
  };
})();
