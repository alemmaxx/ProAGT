/* Ciri telefon untuk ProAGT: kamera, kongsi fail, butang balik, auto update.
   Data kerja tidak dihantar ke mana-mana. Internet hanya untuk semak versi app. */
window.Telefon=(()=>{
  const VER=0; // diisi masa bina APK sebenar; 0 = ujian
  const Cap=window.Capacitor,asli=!!(Cap&&Cap.isNativePlatform&&Cap.isNativePlatform());
  const plug=n=>asli?(Cap.Plugins&&Cap.Plugins[n])||Cap.registerPlugin(n):null;
  const b64=b=>new Promise((r,x)=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]||'');f.onerror=x;f.readAsDataURL(b)});
  // fail sementara sahaja, kemudian buka senarai kongsi telefon (WhatsApp dan lain-lain)
  async function sementara(nama,blob){
    const F=plug('Filesystem'),K=1572864,path='kongsi/'+nama;
    try{await F.rmdir({path:'kongsi',directory:'CACHE',recursive:true})}catch(e){}
    for(let i=0;i===0||i<blob.size;i+=K){const data=await b64(blob.slice(i,i+K));if(i===0)await F.writeFile({path,data,directory:'CACHE',recursive:true});else await F.appendFile({path,data,directory:'CACHE'})}
    return (await F.getUri({path,directory:'CACHE'})).uri;
  }
  async function kongsi(nama,blob){const uri=await sementara(nama,blob);(benar(12e4),plug('Share')).share({files:[uri],dialogTitle:_('Kongsi')}).catch(()=>{})}
  const teks=text=>(benar(12e4),plug('Share')).share({text,dialogTitle:_('Kongsi')}).catch(()=>{});
  // simpan ke Download/ProAGT; kalau tak boleh, buka senarai kongsi. Pulangkan true jika disimpan
  async function unduh(nama,blob){const uri=await sementara(nama,blob);try{await plug('BukaFail').simpan({nama});return true}catch(e){(benar(12e4),plug('Share')).share({files:[uri],dialogTitle:_('Kongsi')}).catch(()=>{});return false}}
  // buka PDF; kalau tiada app PDF, buka senarai kongsi
  async function bukaPdf(nama,blob){const uri=await sementara(nama,blob);benar(3e5);try{await plug('BukaFail').pdf({nama})}catch(e){(benar(12e4),plug('Share')).share({files:[uri],dialogTitle:_('Kongsi')}).catch(()=>{})}}
  async function kamera(){benar(6e5);const r=await plug('Galeri').kamera();if(!r||!r.data)return null;const b=atob(r.data),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Blob([u],{type:r.jenis})}
  function mula({balik,lapang,sebelum}){
    if(asli){try{const B=plug('StatusBar');B.setBackgroundColor({color:'#12414d'});B.setStyle({style:'DARK'})}catch(e){}
      const X=plug('App');X.addListener('backButton',()=>{if(window.Kunci&&Kunci.terkunci())return X.minimizeApp();const d=[...document.querySelectorAll('dialog[open]')].pop();if(d)return d.close();if(!balik())X.minimizeApp()})}
    return Kemaskini({tag:'app',fail:'ProAGT.apk',ver:VER,lapang,sebelum});
  }
  /* App lain yang dibuka oleh ProAGT sendiri (kamera, pilih fail, kongsi): tak dikira minimize. Batal bila skrin ditekan semula. */
  const benar=had=>T.izin={t:Date.now(),had};document.addEventListener('pointerdown',()=>T.izin=null,true);
  const T={izin:null,benar,plug,asli,kongsi,unduh,teks,bukaPdf,kamera,mula,get versi(){return 'ProAGT '+(VER?'1.0.'+VER:_('ujian'))}};
  return T;
})();
