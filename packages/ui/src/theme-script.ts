export const THEME_STORAGE_KEY = 'xf:v1:theme';
export const LANG_STORAGE_KEY = 'xf:v1:lang';

export const BOOT_SCRIPT = `(function(){try{var d=document.documentElement;var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='dark'){d.setAttribute('data-theme','dark');}else{d.removeAttribute('data-theme');}var p=location.pathname;var routeEn=p==='/en'||p==='/en/'||p.indexOf('/en/')===0;var l=routeEn?'en':localStorage.getItem('${LANG_STORAGE_KEY}');if(l==='en'){d.setAttribute('lang','en');d.setAttribute('data-lang','en');if(!routeEn){d.classList.add('xf-lang-pending');}}else{d.setAttribute('lang','zh-CN');d.setAttribute('data-lang','zh');}}catch(e){}})();`;
