import {SUPPORT_ENABLED,SUPPORT_URL} from './config.js';
import {supportActive} from './core.js';
try{if(localStorage.getItem('theme')==='dark'||(!localStorage.getItem('theme')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch{}

// This disclosure is rendered only when the future support link is enabled.
if(supportActive(SUPPORT_ENABLED,SUPPORT_URL)){
  const paragraph=document.createElement('p');
  paragraph.textContent=document.documentElement.lang==='en'
    ?'The optional developer support link opens an external service governed by its own terms.'
    :'İsteğe bağlı geliştiriciye destek bağlantısı, kendi koşulları olan harici bir hizmeti açar.';
  document.querySelector('.privacy-doc article')?.append(paragraph);
}
