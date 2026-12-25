var r=e=>`https://wa.me/917448474828?text=${encodeURIComponent(e).replace(/'/g,"%27")}`,m=r(`Hi Fitlytix! I'd like to know more about Fitlytix for my gym.

Gym name: 
City: 
Number of trainers: `),l=r(`Hi Fitlytix! I need help with my account.

Gym name: 
Email on my account: `),p=`https://wa.me/?text=${encodeURIComponent("Our gym could use this. It keeps every session, plan and member record in one app, and the first 3 months are free: https://fitlytix.in/")}`;var a="https://fsbnfvjqndcevygqhxkt.supabase.co";var c=(e,t=document)=>t.querySelector(e);var n=(e,t=document)=>{let o=c(e,t);if(!o)throw new Error(`This page has no ${e}`);return o};var s=new URLSearchParams(location.search),i=s.get("token")??"";if(!/^[0-9a-f-]{36}$/i.test(i))location.replace("/account-deleted/?status=invalid");else{let e=n("#confirm"),t=n("#send");e.action=`${a}/functions/v1/confirm-deletion`,n("#token").value=i,n("#pick").value=s.get("pick")??"",e.hidden=!1,e.addEventListener("submit",()=>{t.disabled=!0,t.textContent="Working on it"}),addEventListener("pageshow",()=>{t.disabled=!1,t.textContent="Yes, go ahead"})}
