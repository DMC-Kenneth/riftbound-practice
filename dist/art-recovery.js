// Images can be interrupted by mobile network or WebKit memory pressure. Retry
// the same supplied art once; never silently substitute an unrelated card.
document.addEventListener('error',event=>{
 const img=event.target;
 if(!(img instanceof HTMLImageElement))return;
 const src=img.getAttribute('src')||'';
 if(!/(?:^|\/)art\/[^/?#]+\.(?:webp|jpg|png)(?:[?#]|$)/i.test(src))return;
 if(!img.dataset.artRetry){
  img.dataset.artRetry='1';
  const url=new URL(src,location.href);url.searchParams.set('retry','1');
  img.src=url.href;return;
 }
 const file=src.split('?')[0].split('/').pop(),name=img.dataset.artLabel||img.alt||file;
 img.alt=name+' · '+(document.documentElement.lang==='en'?'image unavailable':'卡圖暫未載入');
 img.classList.add('art-unavailable');img.title=img.alt;
 console.warn('Card image failed after retry:',file);
},true);

// Resolve alternate prints by their catalog owner, including art shown outside the
// builder. Never change artSel, the deck or a card's game ID on a network error.
let royalPrints;
window.royalBaseArt=src=>{
 if(typeof src!=='string'||!src.startsWith('https://riftbound.chroniclecore.com/unified/'))return '';
 if(!royalPrints){
  royalPrints=new Map();
  for(const [id,prints] of Object.entries(ART_VARIANTS))
   for(const print of prints)royalPrints.set(variantUrl(print.code),id);
  for(const [id,url] of Object.entries(ART_OVERRIDE))royalPrints.set(url,id)
 }
 const id=royalPrints.get(src.split('#')[0]);
 return id?new URL('art/'+id+'.webp',document.baseURI).href:''
};
document.addEventListener('error',e=>{
 const im=e.target;
 if(!(im instanceof HTMLImageElement))return;
 const backup=window.royalBaseArt(im.src);
 if(backup){
  im.dataset.originalPrint=im.src;
  im.src=backup;
 }
},true);
