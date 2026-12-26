var o=e=>`https://wa.me/917448474828?text=${encodeURIComponent(e).replace(/'/g,"%27")}`,s=o(`Hi Fitlytix! I'd like to know more about Fitlytix for my gym.

Gym name: 
City: 
Number of trainers: `),d=o(`Hi Fitlytix! I need help with my account.

Gym name: 
Email on my account: `),m=`https://wa.me/?text=${encodeURIComponent("Our gym could use this. It keeps every session, plan and member record in one app, and the first 3 months are free: https://fitlytix.in/")}`;var c="https://fsbnfvjqndcevygqhxkt.supabase.co";var r=(e,t=document)=>t.querySelector(e);var n=(e,t=document)=>{let a=r(e,t);if(!a)throw new Error(`This page has no ${e}`);return a};var i=new URLSearchParams(location.search),F=i.get("token")??"";if(!/^[0-9a-f-]{36}$/i.test(F))location.replace("/account-deleted/?status=invalid");else{let e=n("#confirm"),t=n("#send");e.action=`${c}/functions/v1/confirm-deletion`,n("#token").value=F,n("#pick").value=i.get("pick")??"",e.hidden=!1,e.addEventListener("submit",()=>{t.disabled=!0,t.textContent="Working on it"}),addEventListener("pageshow",()=>{t.disabled=!1,t.textContent="Yes, delete it"})}
