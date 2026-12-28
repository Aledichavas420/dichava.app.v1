window.TOT=FIM;const guia=document.createElement('canvas');guia.width=W;guia.height=H;
window.foto=async(t,q=.93)=>{await veste(t);quadro(t,30);const x=guia.getContext('2d');x.drawImage(rd.domElement,0,0,W,H);return guia.toDataURL('image/jpeg',q)};window.pronto=1;
