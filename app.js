(()=>{function Dt(){try{let e=window.sessionStorage;return e.setItem("__jat_test","1"),e.removeItem("__jat_test"),e}catch{let e=new Map;return{getItem:t=>e.has(t)?e.get(t):null,setItem:(t,a)=>e.set(t,String(a)),removeItem:t=>e.delete(t)}}}window.__jatDemoSession=Dt();var Ge={randomBytes:e=>globalThis.crypto.getRandomValues(new Uint8Array(e))};var D=class extends Error{constructor(t,a,o){super(a),this.status=t,this.details=o}},E=(e,t)=>new D(400,e,t),O=(e="No encontramos lo que buscas.")=>new D(404,e),ue=(e="No tienes permiso para hacer esto.")=>new D(403,e);function k(e,{field:t,min:a=0,max:o=1e3,required:s=!0}){let r=typeof e=="string"?e.trim():e==null?"":String(e).trim();if(!r&&s)throw E(`${t} es obligatorio.`);if(r&&r.length<a)throw E(`${t} debe tener al menos ${a} caracteres.`);if(r.length>o)throw E(`${t} debe tener m\xE1ximo ${o} caracteres.`);return r}function U(e,t,a){if(!t.includes(e))throw E(`${a} no es v\xE1lido.`);return e}var Ot=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;function Je(e){let t=k(e,{field:"El correo",max:254}).toLowerCase();if(!Ot.test(t))throw E("Escribe un correo v\xE1lido.");return t}function Xe(e,t="El enlace"){let a=k(e,{field:t,max:500,required:!1});if(!a)return"";let o;try{o=new URL(/^https?:\/\//i.test(a)?a:`https://${a}`)}catch{throw E(`${t} no es una direcci\xF3n v\xE1lida.`)}if(!["http:","https:"].includes(o.protocol)||!o.hostname.includes("."))throw E(`${t} no es una direcci\xF3n v\xE1lida.`);return o.toString()}function q(e){let t=Number(e);if(!Number.isInteger(t)||t<=0)throw O();return t}var We="ABCDEFGHJKMNPQRSTUVWXYZ23456789";function Se(e){return String(e??"").trim().toUpperCase().replace(/\s+/g,"-")}function Qe(e="JAT"){let t=a=>Array.from(Ge.randomBytes(a),o=>We[o%We.length]).join("");return`${e}-${t(4)}-${t(4)}`}function Ye(e){if(!/^[A-Z0-9][A-Z0-9-]{3,31}$/.test(e))throw E("El c\xF3digo debe tener de 4 a 32 caracteres: letras, n\xFAmeros y guiones.");return e}function pe(e){return!e||!e.active?"Ese c\xF3digo no es v\xE1lido. Revisa que est\xE9 bien escrito o pide uno nuevo a tu coordinador.":e.expires_at&&new Date(e.expires_at)<=new Date?"Ese c\xF3digo ya venci\xF3. Pide uno nuevo a tu coordinador.":e.max_uses!=null&&e.uses>=e.max_uses?"Ese c\xF3digo ya alcanz\xF3 su l\xEDmite de registros. Pide uno nuevo a tu coordinador.":null}function me(e){return{id:e.id,code:e.code,label:e.label,maxUses:e.max_uses,uses:e.uses,expiresAt:e.expires_at,active:!!e.active,createdAt:e.created_at,usable:!pe(e)}}var Q="demo-jat-2027",fe={key:"admin",email:"equipo@demo.jat",name:"Equipo J\xF3venes Atiempo",level:"equipo",school:"J\xF3venes Atiempo",city:"Monterrey",bio:"Acompa\xF1amos a j\xF3venes que generan impacto en su comunidad."},be=[["DEMO-2027","Demostraci\xF3n",null,0,null,!0],["PREPA9-3B","Prepa 9 \xB7 Grupo 3B",30,0,60,!0],["VOLUNTARIOS-2026","Feria de voluntariado 2026",50,50,null,!1]],Y=[["valeria","valeria@demo.jat","Valeria G\xF3mez","prepa","Prepa 9 UANL","San Nicol\xE1s","Me encanta la agricultura urbana y ense\xF1ar lo que aprendo.","PREPA9-3B"],["diego","diego@demo.jat","Diego Hern\xE1ndez","universidad","UANL \xB7 FIME","Monterrey","Ingenier\xEDa civil. Ciudades m\xE1s caminables para todos.","DEMO-2027"],["sofia","sofia@demo.jat","Sof\xEDa Mart\xEDnez","prepa","CBTIS 128","Guadalupe","","PREPA9-3B"],["mateo","mateo@demo.jat","Mateo Rodr\xEDguez","universidad","Tec de Monterrey","Monterrey","Emprendedor social. Cofundador de Ra\xEDz.","DEMO-2027"],["ximena","ximena@demo.jat","Ximena L\xF3pez","prepa","Prepa 15","Apodaca","Voluntaria y fan de los fanzines.","DEMO-2027"],["emiliano","emiliano@demo.jat","Emiliano Torres","universidad","UDEM","San Pedro","Programo cosas \xFAtiles para mi colonia.","DEMO-2027"]],Ae=[["valeria","proyecto","Huerto vertical con botellas recicladas en la escuela",`Con mi grupo convertimos 300 botellas de PET en un huerto vertical para la cafeter\xEDa. Ya cosechamos cilantro, lechuga y jitomate cherry.

Aprendimos sobre riego por goteo y compostaje. Si tu escuela quiere replicarlo, les compartimos el manual que hicimos.`,"Prepa 9, San Nicol\xE1s","",3,70],["sofia","voluntariado","Jornada de lectura en la biblioteca del barrio","Cada s\xE1bado leemos cuentos con ni\xF1as y ni\xF1os de la colonia. Empezamos 4 voluntarias y ahora somos 11. \xA1Necesitamos m\xE1s libros infantiles en buen estado!","Biblioteca Col. Las Fuentes, Guadalupe","",1,60],["mateo","emprendimiento","Lanzamos Ra\xEDz: jabones artesanales con ingredientes locales","Despu\xE9s de un a\xF1o de pruebas lanzamos Ra\xEDz, jabones hechos con miel y plantas de productores de Santiago, N.L. El 10% de cada venta va a un fondo para becas de transporte.","Santiago, Nuevo Le\xF3n","instagram.com/raiz.jabones",2,48],["admin","vacante","Pr\xE1cticas profesionales en comunicaci\xF3n \u2013 J\xF3venes Atiempo","Buscamos 2 estudiantes de universidad (comunicaci\xF3n, dise\xF1o o mercadotecnia) para apoyar en redes sociales y en la cobertura de proyectos del foro. 20 h por semana, horario flexible, con apoyo econ\xF3mico y constancia.","Monterrey (h\xEDbrido)","jovenesatiempo.org",0,36],["diego","social","Mapeamos las banquetas inaccesibles de nuestra colonia","Recorrimos 42 calles y registramos rampas faltantes, postes a mitad de la banqueta y coladeras abiertas. Entregamos el mapa al municipio y ya arreglaron las primeras 6 rampas.","Col. Mitras Centro, Monterrey","",2,30],["emiliano","proyecto","App para reportar fugas de agua en la colonia","Hicimos una app web sencilla: tomas una foto de la fuga, se guarda la ubicaci\xF3n y el reporte llega a la junta de vecinos. En dos semanas recibimos 37 reportes.","San Pedro Garza Garc\xEDa","",1,22],["ximena","voluntariado","Limpieza del r\xEDo Santa Catarina: 120 kg de basura","Gracias a las 35 personas que llegaron el domingo. Separamos todo para reciclaje. La siguiente jornada es el 15 del pr\xF3ximo mes, \xA1ap\xFAntate!","R\xEDo Santa Catarina, Monterrey","",4,14],["valeria","social","Taller de finanzas personales para adultos mayores","Junto con el DIF dimos un taller para usar la banca en l\xEDnea de forma segura. Fue incre\xEDble ver a nuestras abuelitas mandando su primera transferencia.","DIF San Nicol\xE1s","",0,8],["ximena","vacante","Se buscan ilustradores para un fanzine sobre salud mental","Estamos armando un fanzine hecho por j\xF3venes para j\xF3venes sobre ansiedad y bienestar. Buscamos 3 personas que dibujen o hagan collage. Es voluntario y lo vamos a repartir en prepas.","\xC1rea metropolitana de Monterrey","",1,3]],Ze=[[0,"diego","\xA1Qu\xE9 buena idea! \xBFCu\xE1nto tiempo les tom\xF3 armar la estructura?"],[0,"valeria","Como dos semanas, trabajando en los recesos. \xA1Te paso el manual!"],[1,"ximena","Tengo como 20 libros que ya no uso, \xBFd\xF3nde los llevo?"]],et=[[2,"sofia","Creo que es publicidad de una tienda, no un proyecto de la comunidad."]],tt=(e,t)=>(t+e+2)%3!==0,at=e=>e%2?[900,1100]:[1200,800],Ke=[["#7B4CA7","#77BFE4","#F1EAFB"],["#0D2637","#77BFE4","#D7F1FE"],["#77BFE4","#7B4CA7","#EEF7FF"],["#512775","#ADE1FE","#F8F4FF"],["#10698D","#C8B4E0","#EAF8FF"]];function st(e,t=1200,a=800){let o=e*9301+49297,s=()=>(o=(o*9301+49297)%233280)/233280,[r,n,i]=Ke[e%Ke.length],l=u=>Math.round(u*10)/10,d="";for(let u=0;u<7;u++){let m=60+s()*220;d+=`<circle cx="${l(s()*t)}" cy="${l(s()*a)}" r="${l(m)}" fill="${[r,n,i][u%3]}" opacity="${l(.25+s()*.5)}"/>`}for(let u=0;u<3;u++){let m=l(s()*t*.8),b=l(s()*a*.8);d+=`<rect x="${m}" y="${b}" width="${l(120+s()*260)}" height="${l(40+s()*90)}" rx="40" fill="#FFFFFF" opacity="${l(.35+s()*.4)}" transform="rotate(${l(-20+s()*40)} ${m} ${b})"/>`}return`<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${a}" viewBox="0 0 ${t} ${a}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${i}"/><stop offset="1" stop-color="${n}" stop-opacity=".55"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/>${d}</svg>`}var he=class extends Error{constructor(t,a){super(a),this.status=t}},Ce=null,it=e=>Ce=e,qe=["proyecto","emprendimiento","voluntariado","vacante","social"],Me=["prepa","universidad"],ot=12,rt=4,nt=10,v={users:[],codes:[],posts:[],comments:[],reactions:new Set,reports:[]},It={users:0,codes:0,posts:0,comments:0,reports:0},N=e=>++It[e],ee=()=>new Date().toISOString(),se=e=>new Date(Date.now()-e*36e5).toISOString(),K=null,P=(e,t)=>v[e].find(a=>a.id===t),j=e=>P("users",e),Te=(e,t)=>`${e}:${t}`,Le=e=>[...v.reactions].filter(t=>t.startsWith(`${e}:`)).length;function Rt(){let e={},t=n=>{let i={id:N("users"),status:"active",bio:"",city:"",avatar:null,created_at:se(2160),...n};return v.users.push(i),i.id},{key:a,...o}=fe;e.admin=t({...o,password:Q,role:"admin",access_code_id:null});let s={};for(let[n,i,l,d,u,m]of be){let b=N("codes");s[n]=b,v.codes.push({id:b,code:n,label:i,max_uses:l,uses:d,expires_at:u==null?null:new Date(Date.now()+u*864e5).toISOString(),active:m?1:0,created_by:e.admin,created_at:se(2160)})}for(let[n,i,l,d,u,m,b,g]of Y)e[n]=t({email:i,name:l,level:d,school:u,city:m,bio:b,password:Q,role:"student",access_code_id:s[g]}),P("codes",s[g]).uses+=1;let r=[];Ae.forEach(([n,i,l,d,u,m,b,g],x)=>{let A=Array.from({length:b},(R,_)=>{let[L,W]=at(_),B=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(st((x+1)*7+_,L,W))}`;return{url:B,small:B,width:L,height:W}}),y=N("posts");r.push(y),v.posts.push({id:y,user_id:e[n],category:i,title:l,body:d,community:u,link:m?`https://${m}/`:"",status:"visible",images:A,created_at:se(g)}),Y.forEach(([R],_)=>tt(x,_)&&v.reactions.add(Te(y,e[R])))}),Ze.forEach(([n,i,l],d)=>{v.comments.push({id:N("comments"),post_id:r[n],user_id:e[i],body:l,status:"visible",created_at:se(Ae[n][7]-1-d)})});for(let[n,i,l]of et)v.reports.push({id:N("reports"),post_id:r[n],comment_id:null,reporter_id:e[i],reason:l,status:"open",created_at:se(5)})}Rt();function ve(e){return e?{id:e.id,name:e.name,level:e.level,school:e.school,city:e.city,bio:e.bio,avatar:e.avatar,role:e.role,createdAt:e.created_at}:null}var ne=e=>({...ve(e),email:e.email,status:e.status});function _e(e,t){let a=j(e.user_id);return{id:e.id,category:e.category,title:e.title,body:e.body,community:e.community,link:e.link,status:e.status,createdAt:e.created_at,author:{...ve(a),bio:"",createdAt:null},authorSuspended:a.status!=="active",images:e.images.map(o=>({...o})),reactions:Le(e.id),comments:v.comments.filter(o=>o.post_id===e.id&&o.status==="visible").length,reacted:v.reactions.has(Te(e.id,t.id)),canDelete:t.role==="admin"||t.id===e.user_id}}function ct(e,t){let a=j(e.user_id);return{id:e.id,body:e.body,status:e.status,createdAt:e.created_at,author:ve({id:a.id,name:a.name,level:a.level,school:a.school,avatar:a.avatar,role:a.role}),canDelete:t.role==="admin"||t.id===e.user_id}}var Pe=e=>e.status==="visible"&&j(e.user_id).status==="active";function lt(e,{category:t,q:a,authorId:o,before:s,includeHidden:r=!1}){let n=a?a.toLocaleLowerCase("es"):"",i=u=>String(u||"").toLocaleLowerCase("es").includes(n),l=v.posts.filter(u=>r||Pe(u)).filter(u=>!t||u.category===t).filter(u=>!o||u.user_id===o).filter(u=>!s||u.id<s).filter(u=>{if(!n)return!0;let m=j(u.user_id);return i(u.title)||i(u.body)||i(u.community)||i(m.name)||i(m.school)}).sort((u,m)=>m.id-u.id),d=l.slice(0,ot);return{posts:d.map(u=>_e(u,e)),nextCursor:l.length>ot?d[d.length-1].id:null}}function jt(){let e=Object.fromEntries(qe.map(t=>[t,0]));for(let t of v.posts)Pe(t)&&(e[t.category]+=1);return e}function Z(e,t){let a=P("posts",t);if(!a)throw O("Esta publicaci\xF3n no existe o fue eliminada.");if(!Pe(a)&&e.role!=="admin"&&e.id!==a.user_id)throw O("Esta publicaci\xF3n no existe o fue eliminada.");return a}function dt(e,t="La contrase\xF1a"){let a=typeof e=="string"?e:"";if(a.length<8)throw E(`${t} debe tener al menos 8 caracteres.`);if(a.length>200)throw E(`${t} es demasiado larga.`);return a}function ut(e,t){if(e==null||e==="")return null;let a=Number(e);if(!Number.isInteger(a)||a<1||a>1e5)throw E(`${t} debe ser un n\xFAmero entero mayor a 0.`);return a}function pt(e){if(e==null||e==="")return null;let t=/^\d{4}-\d{2}-\d{2}$/.test(e)?new Date(`${e}T23:59:59-06:00`):new Date(e);if(Number.isNaN(t.getTime()))throw E("La fecha de vencimiento no es v\xE1lida.");return t.toISOString()}function mt(e){let t=Se(e),a=t?v.codes.find(s=>s.code===t):null,o=pe(a);if(o)throw E(o);return a}var oe=(e,t)=>{let a=e?.get(t);return typeof a=="string"?a:void 0};async function ft(e){if(!(e instanceof Blob)||!/^image\//.test(e.type)||e.type==="image/svg+xml")throw E("Solo se permiten im\xE1genes (JPG, PNG, WebP, GIF o HEIC).");if(e.size>nt*1024*1024)throw E(`Cada imagen debe pesar menos de ${nt} MB.`);try{return await createImageBitmap(e)}catch{throw E("Uno de los archivos no es una imagen v\xE1lida.")}}async function ke(e,{max:t,cover:a=0,quality:o=.82}){let s=0,r=0,n=e.width,i=e.height,l,d;if(a){let b=Math.min(n,i);s=(n-b)/2,r=(i-b)/2,n=i=b,l=d=Math.min(a,b)}else{let b=Math.min(1,t/Math.max(n,i));l=Math.max(1,Math.round(n*b)),d=Math.max(1,Math.round(i*b))}let u=document.createElement("canvas");u.width=l,u.height=d,u.getContext("2d").drawImage(e,s,r,n,i,0,0,l,d);let m=await new Promise(b=>u.toBlob(b,"image/webp",o));if(!m)throw E("No pudimos procesar la imagen. Prueba con otra.");return{url:URL.createObjectURL(m),width:l,height:d}}var re=e=>typeof e=="string"&&e.startsWith("blob:")&&URL.revokeObjectURL(e),bt=[],S=(e,t,a,o)=>bt.push({method:e,re:new RegExp(`^${t}$`),access:a,handler:o});S("GET","/me",null,({user:e})=>({user:e?ne(e):null}));S("POST","/auth/check-code",null,({body:e})=>{let t=mt(e?.code);return{ok:!0,code:t.code,label:t.label}});S("POST","/auth/register",null,({body:e={}})=>{let t={name:k(e.name,{field:"Tu nombre",min:2,max:80}),email:Je(e.email),password:dt(e.password),level:U(e.level,Me,"El nivel de estudios"),school:k(e.school,{field:"Tu escuela",min:2,max:120}),city:k(e.city,{field:"Tu ciudad",max:80,required:!1})};if(e.acceptRules!==!0)throw E("Debes aceptar las normas de la comunidad.");let a=mt(e.code);if(v.users.some(s=>s.email.toLowerCase()===t.email))throw new D(409,"Ya existe una cuenta con ese correo. Inicia sesi\xF3n.");let o=N("users");return v.users.push({id:o,...t,bio:"",avatar:null,role:"student",status:"active",access_code_id:a.id,created_at:ee()}),a.uses+=1,K=o,{user:ne(j(o))}});S("POST","/auth/login",null,({body:e={}})=>{let t=typeof e.email=="string"?e.email.trim().toLowerCase():"",a=t?v.users.find(o=>o.email.toLowerCase()===t):null;if(!a||a.password!==String(e.password??""))throw new D(401,"Correo o contrase\xF1a incorrectos.");if(a.status!=="active")throw new D(403,"Tu cuenta est\xE1 suspendida. Escribe al equipo de J\xF3venes Atiempo si crees que es un error.");return K=a.id,{user:ne(a)}});S("POST","/auth/logout",null,()=>(K=null,{ok:!0}));S("PATCH","/me","user",({user:e,body:t={}})=>{let a=e.level==="equipo"?[...Me,"equipo"]:Me;return Object.assign(e,{name:t.name!==void 0?k(t.name,{field:"Tu nombre",min:2,max:80}):e.name,level:t.level!==void 0?U(t.level,a,"El nivel de estudios"):e.level,school:t.school!==void 0?k(t.school,{field:"Tu escuela",min:2,max:120}):e.school,city:t.city!==void 0?k(t.city,{field:"Tu ciudad",max:80,required:!1}):e.city,bio:t.bio!==void 0?k(t.bio,{field:"Tu descripci\xF3n",max:400,required:!1}):e.bio}),{user:ne(e)}});S("POST","/me/avatar","user",async({user:e,form:t})=>{let a=t?.get("avatar");if(!(a instanceof Blob)||!a.size)throw E("Elige una imagen para tu foto de perfil.");let{url:o}=await ke(await ft(a),{cover:320});return re(e.avatar),e.avatar=o,{user:ne(e)}});S("POST","/me/password","user",({user:e,body:t={}})=>{if(e.password!==String(t.current??""))throw E("Tu contrase\xF1a actual no es correcta.");return e.password=dt(t.next,"La nueva contrase\xF1a"),{ok:!0}});S("GET","/posts","user",({user:e,query:t})=>{let a=t.get("category")?U(t.get("category"),qe,"La categor\xEDa"):null,o=(t.get("q")||"").trim().slice(0,80),s=t.get("before")?q(t.get("before")):null,r=lt(e,{category:a,q:o,before:s});return s?r:{...r,counts:jt()}});S("GET","/posts/(\\d+)","user",({user:e,params:[t]})=>{let a=Z(e,q(t)),o=e.role==="admin",s=v.comments.filter(r=>r.post_id===a.id&&(o||r.status==="visible"&&j(r.user_id).status==="active")).sort((r,n)=>r.id-n.id).map(r=>ct(r,e));return{post:_e(a,e),comments:s}});S("POST","/posts","user",async({user:e,form:t})=>{let a={category:U(oe(t,"category"),qe,"La categor\xEDa"),title:k(oe(t,"title"),{field:"El t\xEDtulo",min:4,max:120}),body:k(oe(t,"body"),{field:"La descripci\xF3n",min:10,max:5e3}),community:k(oe(t,"community"),{field:"La comunidad",max:120,required:!1}),link:Xe(oe(t,"link"))},o=(t?.getAll("images")||[]).filter(n=>n instanceof Blob&&n.size);if(o.length>rt)throw E(`Puedes subir hasta ${rt} im\xE1genes.`);let s=[];try{for(let n of o){let i=await ft(n),l=await ke(i,{max:1600}),d=await ke(i,{max:720,quality:.78});s.push({url:l.url,small:d.url,width:l.width,height:l.height})}}catch(n){throw s.forEach(i=>(re(i.url),re(i.small))),n}let r=N("posts");return v.posts.push({id:r,user_id:e.id,...a,status:"visible",images:s,created_at:ee()}),{post:_e(P("posts",r),e)}});function Ut(e){e.images.forEach(a=>(re(a.url),re(a.small)));let t=new Set(v.comments.filter(a=>a.post_id===e.id).map(a=>a.id));v.posts=v.posts.filter(a=>a.id!==e.id),v.comments=v.comments.filter(a=>a.post_id!==e.id);for(let a of[...v.reactions])a.startsWith(`${e.id}:`)&&v.reactions.delete(a);v.reports=v.reports.filter(a=>a.post_id!==e.id&&!t.has(a.comment_id))}S("DELETE","/posts/(\\d+)","user",({user:e,params:[t]})=>{let a=Z(e,q(t));if(e.role!=="admin"&&a.user_id!==e.id)throw ue();return Ut(a),{ok:!0}});S("POST","/posts/(\\d+)/reactions","user",({user:e,params:[t]})=>{let a=Z(e,q(t)),o=Te(a.id,e.id),s=!v.reactions.has(o);return s?v.reactions.add(o):v.reactions.delete(o),{reacted:s,reactions:Le(a.id)}});S("POST","/posts/(\\d+)/comments","user",({user:e,params:[t],body:a})=>{let o=Z(e,q(t));if(o.status!=="visible")throw E("No se puede comentar una publicaci\xF3n oculta.");let s=k(a?.body,{field:"El comentario",min:1,max:2e3}),r={id:N("comments"),post_id:o.id,user_id:e.id,body:s,status:"visible",created_at:ee()};return v.comments.push(r),{comment:ct(r,e)}});S("DELETE","/comments/(\\d+)","user",({user:e,params:[t]})=>{let a=P("comments",q(t));if(!a)throw O("Este comentario ya no existe.");if(e.role!=="admin"&&a.user_id!==e.id)throw ue();return v.comments=v.comments.filter(o=>o.id!==a.id),v.reports=v.reports.filter(o=>o.comment_id!==a.id),{ok:!0}});S("POST","/reports","user",({user:e,body:t={}})=>{let a=k(t.reason,{field:"El motivo",min:3,max:300}),o=null,s=null;if(t.postId)o=Z(e,q(t.postId)).id;else if(t.commentId){let n=P("comments",q(t.commentId));if(!n)throw O("Este comentario ya no existe.");Z(e,n.post_id),s=n.id}else throw E("Indica qu\xE9 quieres reportar.");if(v.reports.some(n=>n.status==="open"&&n.reporter_id===e.id&&(o?n.post_id===o:n.comment_id===s)))throw new D(409,"Ya reportaste esto. El equipo lo est\xE1 revisando.");return v.reports.push({id:N("reports"),post_id:o,comment_id:s,reporter_id:e.id,reason:a,status:"open",created_at:ee()}),{ok:!0}});S("GET","/users/(\\d+)","user",({user:e,params:[t],query:a})=>{let o=q(t),s=j(o),r=e.id===o,n=e.role==="admin";if(!s||s.status!=="active"&&!n)throw O("Este perfil no existe.");let i=a.get("before")?q(a.get("before")):null,l=lt(e,{authorId:o,before:i,includeHidden:r||n}),d=v.posts.filter(m=>m.user_id===o),u={posts:d.filter(m=>m.status==="visible").length,reactions:d.reduce((m,b)=>m+Le(b.id),0)};return{user:{...ve(s),suspended:s.status!=="active"},stats:u,...l}});S("GET","/admin/overview","admin",()=>({users:v.users.filter(e=>e.status==="active").length,suspended:v.users.filter(e=>e.status==="suspended").length,posts:v.posts.filter(e=>e.status==="visible").length,hiddenPosts:v.posts.filter(e=>e.status==="hidden").length,openReports:v.reports.filter(e=>e.status==="open").length,activeCodes:v.codes.filter(e=>!pe(e)).length}));S("GET","/admin/codes","admin",()=>({codes:[...v.codes].sort((e,t)=>t.id-e.id).map(me)}));S("POST","/admin/codes","admin",({user:e,body:t={}})=>{let a=k(t.label,{field:"La descripci\xF3n del c\xF3digo",min:2,max:80}),o=ut(t.maxUses,"El l\xEDmite de registros"),s=pt(t.expiresAt);if(s&&new Date(s)<=new Date)throw E("La fecha de vencimiento debe ser en el futuro.");let r=Se(t.code),n=l=>v.codes.some(d=>d.code===l);if(r)Ye(r);else do r=Qe();while(n(r));if(n(r))throw new D(409,"Ese c\xF3digo ya existe. Elige otro.");let i={id:N("codes"),code:r,label:a,max_uses:o,uses:0,expires_at:s,active:1,created_by:e.id,created_at:ee()};return v.codes.push(i),{code:me(i)}});S("PATCH","/admin/codes/(\\d+)","admin",({params:[e],body:t={}})=>{let a=P("codes",q(e));if(!a)throw O("Ese c\xF3digo no existe.");return Object.assign(a,{active:t.active!==void 0?t.active?1:0:a.active,label:t.label!==void 0?k(t.label,{field:"La descripci\xF3n del c\xF3digo",min:2,max:80}):a.label,max_uses:t.maxUses!==void 0?ut(t.maxUses,"El l\xEDmite de registros"):a.max_uses,expires_at:t.expiresAt!==void 0?pt(t.expiresAt):a.expires_at}),{code:me(a)}});S("GET","/admin/users","admin",({query:e})=>{let t=(e.get("q")||"").trim().slice(0,80).toLocaleLowerCase("es"),a=s=>s.access_code_id?P("codes",s.access_code_id)?.code??null:null;return{users:v.users.filter(s=>!t||[s.name,s.email,s.school,a(s)].some(r=>String(r||"").toLocaleLowerCase("es").includes(t))).sort((s,r)=>r.id-s.id).map(s=>({id:s.id,name:s.name,email:s.email,level:s.level,school:s.school,city:s.city,role:s.role,status:s.status,accessCode:a(s),posts:v.posts.filter(r=>r.user_id===s.id).length,createdAt:s.created_at}))}});S("PATCH","/admin/users/(\\d+)","admin",({user:e,params:[t],body:a={}})=>{let o=q(t),s=j(o);if(!s)throw O("Ese usuario no existe.");if(o===e.id)throw E("No puedes cambiar tu propia cuenta desde aqu\xED.");return s.status=a.status!==void 0?U(a.status,["active","suspended"],"El estado"):s.status,s.role=a.role!==void 0?U(a.role,["student","admin"],"El rol"):s.role,{ok:!0,status:s.status,role:s.role}});S("POST","/admin/users/(\\d+)/reset-password","admin",({user:e,params:[t]})=>{let a=q(t),o=j(a);if(!o)throw O("Ese usuario no existe.");if(a===e.id)throw E("Cambia tu propia contrase\xF1a desde tu perfil.");let s="abcdefghjkmnpqrstuvwxyz23456789",r=()=>Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>s[n%s.length]).join("");return o.password=`${r()}-${r()}-${r()}`,{password:o.password}});S("GET","/admin/reports","admin",({query:e})=>{let t=e.get("status")?U(e.get("status"),["open","resolved","dismissed"],"El estado"):"open";return{reports:v.reports.filter(o=>o.status===t).sort((o,s)=>s.id-o.id).map(o=>{let s=o.comment_id?P("comments",o.comment_id):null,r=P("posts",o.post_id??s?.post_id),n=j(o.post_id?r?.user_id:s?.user_id);return{id:o.id,type:o.post_id?"post":"comment",reason:o.reason,status:o.status,createdAt:o.created_at,reporter:j(o.reporter_id)?.name,postId:r?.id??null,postTitle:r?.title??null,commentId:o.comment_id,commentBody:s?.body??null,targetStatus:o.post_id?r?.status:s?.status,author:{id:n?.id??null,name:n?.name??null}}})}});S("PATCH","/admin/reports/(\\d+)","admin",({user:e,params:[t],body:a})=>{let o=P("reports",q(t));if(!o)throw O("Ese reporte no existe.");let s=U(a?.action,["hide","dismiss"],"La acci\xF3n");if(s==="hide"){let r=o.post_id?P("posts",o.post_id):P("comments",o.comment_id);r&&(r.status="hidden")}for(let r of v.reports){let n=r.id===o.id||o.post_id&&r.post_id===o.post_id||o.comment_id&&r.comment_id===o.comment_id;r.status==="open"&&n&&Object.assign(r,{status:s==="hide"?"resolved":"dismissed",resolved_by:e.id,resolved_at:ee()})}return{ok:!0}});S("PATCH","/admin/posts/(\\d+)","admin",({params:[e],body:t})=>{let a=U(t?.status,["visible","hidden"],"El estado"),o=P("posts",q(e));if(!o)throw O("Esa publicaci\xF3n no existe.");return o.status=a,{ok:!0,status:a}});S("PATCH","/admin/comments/(\\d+)","admin",({params:[e],body:t})=>{let a=U(t?.status,["visible","hidden"],"El estado"),o=P("comments",q(e));if(!o)throw O("Ese comentario no existe.");return o.status=a,{ok:!0,status:a}});var Nt=()=>new Promise(e=>setTimeout(e,120+Math.random()*160));async function Vt(e,t,{body:a,form:o}){let[s,r=""]=t.split("?"),n=K?j(K):null,i=n&&n.status==="active"?n:null;n&&!i&&(K=null);let l=!1;for(let d of bt){let u=s.match(d.re);if(u){if(d.method!==e){l=!0;continue}if(d.access&&!i)throw new D(401,"Inicia sesi\xF3n para continuar.");if(d.access==="admin"&&i.role!=="admin")throw ue("Esta secci\xF3n es solo para el equipo de J\xF3venes Atiempo.");return d.handler({user:i,params:u.slice(1),query:new URLSearchParams(r),body:a,form:o})}}throw l?new D(405,"M\xE9todo no permitido."):O()}async function $(e,{method:t="GET",body:a,form:o}={}){await Nt();try{let s=await Vt(t,e,{body:a===void 0?void 0:JSON.parse(JSON.stringify(a)),form:o});return JSON.parse(JSON.stringify(s))}catch(s){throw s instanceof D?(s.status===401&&Ce&&!e.startsWith("/auth/")&&Ce(),new he(s.status,s.message)):(console.error(s),new he(500,"Algo sali\xF3 mal. Int\xE9ntalo de nuevo."))}}var ie=class{constructor(t){this.s=t}toString(){return this.s}},Bt={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},De=e=>String(e).replace(/[&<>"']/g,t=>Bt[t]),z=e=>new ie(String(e));function Oe(e){return e==null||e===!1||e===!0?"":e instanceof ie?e.s:Array.isArray(e)?e.map(Oe).join(""):De(e)}function c(e,...t){let a=e[0];for(let o=0;o<t.length;o++)a+=Oe(t[o])+e[o+1];return new ie(a)}function h(e,t){return e.innerHTML=Oe(t),e}var f=(e,t=document)=>t.querySelector(e),ht=(e,t=document)=>[...t.querySelectorAll(e)];var zt={home:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',plus:'<path d="M12 5v14M5 12h14"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',spark:'<path d="M12 3c.8 5.2 3.8 8.2 9 9-5.2.8-8.2 3.8-9 9-.8-5.2-3.8-8.2-9-9 5.2-.8 8.2-3.8 9-9z"/>',message:'<path d="M4 5h16v11H9l-5 4z"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',flag:'<path d="M5 21V4"/><path d="M5 4h12l-2.5 4.5L17 13H5"/>',trash:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',dots:'<circle cx="5" cy="12" r="1.6" class="icon-fill"/><circle cx="12" cy="12" r="1.6" class="icon-fill"/><circle cx="19" cy="12" r="1.6" class="icon-fill"/>',pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',logout:'<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>',check:'<path d="M5 12l5 5 9-10"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',external:'<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',arrowLeft:'<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',camera:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',eye:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/>',eyeOff:'<path d="M3 3l18 18"/><path d="M10.6 6.1c.5-.1.9-.1 1.4-.1 5.5 0 9 6 9 6a16 16 0 0 1-2.6 3.3M6.5 7.5C4.4 9 3 12 3 12s3.5 6 9 6c1.3 0 2.5-.3 3.6-.8"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8"/><path d="M16 7l3 3"/>',users:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.5c2.6.2 4.5 2.2 4.5 5"/>',chart:'<path d="M4 20V11M10 20V5M16 20v-6M3 20h18"/>',grid:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',school:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',proyecto:'<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',emprendimiento:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',voluntariado:'<path d="M12 12.5S7.5 9.8 7.5 6.9A2.4 2.4 0 0 1 12 5.6a2.4 2.4 0 0 1 4.5 1.3c0 2.9-4.5 5.6-4.5 5.6z"/><path d="M2 15h3.5l3.5 2h4.5a1.5 1.5 0 0 1 0 3H8"/><path d="M14 20h3.5L22 15"/>',vacante:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M3 13h18"/>',social:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'};function p(e,t=""){return z(`<svg class="icon ${t}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${zt[e]||""}</svg>`)}var G=[{id:"proyecto",label:"Proyecto",hint:"Algo que creaste o construyes con tu equipo"},{id:"emprendimiento",label:"Emprendimiento",hint:"Tu negocio, producto o idea con prop\xF3sito"},{id:"voluntariado",label:"Voluntariado",hint:"Acciones donde donas tu tiempo"},{id:"vacante",label:"Vacante",hint:"Pr\xE1cticas, empleos o lugares para voluntarios"},{id:"social",label:"Impacto social",hint:"El cambio que generas en tu comunidad"}],Ft=Object.fromEntries(G.map(e=>[e.id,e])),ce={prepa:"Preparatoria",universidad:"Universidad",equipo:"Equipo JAT"},Ht=["Respeto ante todo: nada de acoso, burlas, ni discriminaci\xF3n.","Comparte lo real: proyectos y experiencias tuyas o de tu equipo, dando cr\xE9dito a quien corresponde.","Cuida tu privacidad y la de otros: no publiques tel\xE9fonos, direcciones ni fotos de menores sin permiso.","Sin spam ni ventas enga\xF1osas.","Las vacantes deben ser reales y con contacto institucional.","Si algo no est\xE1 bien, rep\xF3rtalo: el equipo de J\xF3venes Atiempo lo revisa."];function ge(e){let t=Ft[e];return t?c`<span class="cat-badge cat-${t.id}">${p(t.id)}${t.label}</span>`:""}var Gt=new Intl.RelativeTimeFormat("es-MX",{numeric:"auto"});function J(e){let t=(new Date(e).getTime()-Date.now())/1e3,a=Math.abs(t);if(a<60)return"justo ahora";let o=[["minute",60],["hour",3600],["day",86400],["week",604800]];for(let s=o.length-1;s>=0;s--){let[r,n]=o[s];if(a>=n){if(r==="week"&&a>4*604800)break;return Gt.format(Math.round(t/n),r)}}return le(e)}var le=e=>new Date(e).toLocaleDateString("es-MX",{day:"numeric",month:"short",year:"numeric"});function Ie(e=""){let t=e.trim().split(/\s+/).filter(Boolean);return((t[0]?.[0]||"")+(t.length>1?t[t.length-1][0]:"")).toUpperCase()||"?"}function I(e,t="",{link:a=!0}={}){let o=e?.avatar?c`<img src="${e.avatar}" alt="" loading="lazy">`:Ie(e?.name),s=`avatar ${t?`avatar-${t}`:""}`;return a&&e?.id?c`<a class="${s}" href="#/u/${e.id}" aria-label="Perfil de ${e.name}">${o}</a>`:c`<span class="${s}" aria-hidden="true">${o}</span>`}function ye(e){return[e.school,ce[e.level]].filter(Boolean).join(" \xB7 ")}function w(e,{type:t="success",timeout:a=3500}={}){let o=f("#toasts"),s=document.createElement("div");s.className=`toast ${t}`,s.setAttribute("role",t==="error"?"alert":"status"),h(s,c`${p(t==="error"?"x":"check")}<span>${e}</span>`),o.append(s),setTimeout(()=>s.remove(),a)}function C(e){return c`<div class="alert alert-error" role="alert">${p("x")}<span>${e}</span></div>`}function de(e,{className:t=""}={}){let a=f("#dialog");return a.className=t,h(a,e),a.showModal(),a}function vt(){let e=f("#dialog");e.open&&e.close()}function F({title:e,message:t,confirm:a="Confirmar",danger:o=!1}){return new Promise(s=>{let r=de(c`
      <form method="dialog" class="dialog-body">
        <h2>${e}</h2>
        ${t?c`<p>${t}</p>`:""}
        <div class="dialog-actions">
          <button class="btn btn-ghost" value="cancel">Cancelar</button>
          <button class="btn ${o?"btn-danger":"btn-primary"}" value="ok">${a}</button>
        </div>
      </form>`);r.addEventListener("close",()=>s(r.returnValue==="ok"),{once:!0})})}var Jt=["Contenido inapropiado u ofensivo","Acoso o bullying","Spam o publicidad enga\xF1osa","Informaci\xF3n falsa","Expone datos personales"];function $e(e="esta publicaci\xF3n"){return new Promise(t=>{let a=de(c`
      <form method="dialog" class="dialog-body" id="report-form">
        <h2>Reportar ${e}</h2>
        <p class="muted">Tu reporte es anónimo para la otra persona. El equipo de Jóvenes Atiempo lo revisará.</p>
        <fieldset class="form">
          <legend class="sr-only">Motivo</legend>
          ${Jt.map((s,r)=>c`<label class="check"><input type="radio" name="reason" value="${s}" ${z(r===0?"checked":"")}>${s}</label>`)}
          <label class="check"><input type="radio" name="reason" value="otro">Otro motivo</label>
          <textarea class="textarea" name="other" rows="2" maxlength="300" placeholder="Cuéntanos qué pasa" aria-label="Otro motivo" hidden></textarea>
        </fieldset>
        <div class="dialog-actions">
          <button class="btn btn-ghost" value="cancel" formnovalidate>Cancelar</button>
          <button class="btn btn-primary" value="ok">Enviar reporte</button>
        </div>
      </form>`),o=f("#report-form",a);o.addEventListener("change",()=>{let s=o.elements.other;s.hidden=o.elements.reason.value!=="otro",s.required=!s.hidden,s.hidden||s.focus()}),a.addEventListener("close",()=>{if(a.returnValue!=="ok")return t(null);let s=o.elements.reason.value==="otro"?o.elements.other.value.trim():o.elements.reason.value;t(s||null)},{once:!0})})}function gt({title:e,message:t,secret:a}){de(c`
    <form method="dialog" class="dialog-body">
      <h2>${e}</h2>
      <p>${t}</p>
      <div class="secret"><code class="code-text">${a}</code>
        <button type="button" class="btn btn-secondary btn-sm" data-copy>${p("copy")}Copiar</button></div>
      <div class="dialog-actions"><button class="btn btn-primary" value="ok">Listo</button></div>
    </form>`).querySelector("[data-copy]").addEventListener("click",async()=>{await X(a),w("Copiado.")})}function we(){de(c`
    <form method="dialog" class="dialog-body">
      <h2>Normas de la comunidad</h2>
      <ol class="rules">${Ht.map(e=>c`<li>${e}</li>`)}</ol>
      <div class="dialog-actions"><button class="btn btn-primary" value="ok">Entendido</button></div>
    </form>`)}function yt(e,t){let a=de(c`<img src="${e}" alt="${t}"><form method="dialog"><button class="btn btn-icon btn-secondary" aria-label="Cerrar imagen">${p("x")}</button></form>`,{className:"lightbox"});a.addEventListener("click",o=>{o.target===a&&a.close()},{once:!0})}async function X(e){try{await navigator.clipboard.writeText(e)}catch{let t=document.createElement("textarea");t.value=e,t.setAttribute("readonly",""),t.className="sr-only",document.body.append(t),t.select(),document.execCommand("copy"),t.remove()}}async function M(e,t,a){let o=e.innerHTML;e.disabled=!0,e.setAttribute("aria-busy","true"),e.innerHTML=`<span class="spinner" aria-hidden="true"></span>${De(t)}`;try{return await a()}finally{e.disabled=!1,e.removeAttribute("aria-busy"),e.innerHTML=o}}var Xt=[["","Resumen","chart"],["codigos","C\xF3digos de acceso","key"],["usuarios","Estudiantes","users"],["reportes","Reportes","flag"]];async function wt(e,{params:t,me:a}){let o=t[0]||"";document.title="Panel del equipo \xB7 J\xF3venes Atiempo",h(e,c`<div class="container page">
      <div class="page-head"><div><span class="eyebrow eyebrow-dark">Equipo Jóvenes Atiempo</span><h1>Panel de administración</h1></div></div>
      <nav class="admin-tabs" aria-label="Secciones del panel">
        ${Xt.map(([r,n,i])=>c`<a href="#/admin${r?`/${r}`:""}" aria-current="${o===r?"page":"false"}">${p(i)}${n}${r==="reportes"?c`<span class="badge" id="reports-badge" hidden></span>`:""}</a>`)}
      </nav>
      <div id="admin-content"><div class="skeleton"></div></div>
    </div>`);let s=f("#admin-content",e);$("/admin/overview").then(r=>{let n=f("#reports-badge",e);n&&r.openReports&&(n.textContent=r.openReports,n.hidden=!1)}).catch(()=>{});try{o==="codigos"?await Kt(s):o==="usuarios"?await Zt(s,a):o==="reportes"?await ta(s):await Wt(s)}catch(r){h(s,C(r.message))}}async function Wt(e){let t=await $("/admin/overview");h(e,c`<div class="kpis">
      <div class="card kpi"><strong>${t.users}</strong><span>estudiantes activos</span></div>
      <div class="card kpi"><strong>${t.posts}</strong><span>publicaciones</span></div>
      <div class="card kpi"><strong>${t.activeCodes}</strong><span>códigos vigentes</span></div>
      <div class="card kpi"><strong>${t.openReports}</strong><span>reportes por revisar</span></div>
      <div class="card kpi"><strong>${t.suspended}</strong><span>cuentas suspendidas</span></div>
      <div class="card kpi"><strong>${t.hiddenPosts}</strong><span>publicaciones ocultas</span></div>
    </div>
    <div class="card card-pad">
      <h2>¿Cómo funciona el acceso?</h2>
      <ol class="rules">
        <li>Crea un <a href="#/admin/codigos">código de acceso</a> por escuela, grupo o evento. Puedes limitar cuántas personas lo usan y hasta qué fecha.</li>
        <li>Comparte el código o el enlace de invitación (ya trae el código incluido).</li>
        <li>Cada estudiante crea su perfil con ese código. En <a href="#/admin/usuarios">Estudiantes</a> ves qué código usó cada quien.</li>
        <li>Desactiva un código para cerrar el registro, o suspende una cuenta para quitarle el acceso al instante.</li>
      </ol>
    </div>`)}function Qt(e){return e.active?e.expiresAt&&new Date(e.expiresAt)<=new Date?c`<span class="badge badge-danger">Vencido</span>`:e.maxUses!=null&&e.uses>=e.maxUses?c`<span class="badge badge-danger">Agotado</span>`:c`<span class="badge badge-success">Vigente</span>`:c`<span class="badge">Desactivado</span>`}function Re(e){let t=e.maxUses?Math.min(100,Math.round(e.uses/e.maxUses*100)):0;return c`<div class="card row-card" data-code-id="${e.id}" data-code="${e.code}">
    <div class="grow">
      <div class="row-title"><span class="code-text">${e.code}</span>${Qt(e)}</div>
      <div class="row-sub">${e.label} · ${e.uses} ${e.uses===1?"registro":"registros"}${e.maxUses?` de ${e.maxUses}`:" (sin l\xEDmite)"}${e.expiresAt?` \xB7 vence ${le(e.expiresAt)}`:""}</div>
      ${e.maxUses?c`<div class="usage" aria-hidden="true"><span class="usage-bar" data-pct="${t}"></span></div>`:""}
    </div>
    <div class="row-actions">
      <button type="button" class="btn btn-outline btn-sm" data-act="copy-code">${p("copy")}Copiar código</button>
      ${e.usable?c`<button type="button" class="btn btn-secondary btn-sm" data-act="copy-link">${p("link")}Copiar invitación</button>`:""}
      <button type="button" class="btn btn-ghost btn-sm" data-act="toggle" data-active="${String(e.active)}">${e.active?"Desactivar":"Activar"}</button>
    </div>
  </div>`}var Yt=e=>`${location.href.split("#")[0]}#/registro/${encodeURIComponent(e)}`;async function Kt(e){let{codes:t}=await $("/admin/codes"),a=new Date(Date.now()+864e5).toISOString().slice(0,10);h(e,c`<div class="admin-grid">
      <section class="card card-pad" aria-labelledby="new-code">
        <h2 id="new-code">Nuevo código</h2>
        <form class="form" id="code-form" novalidate>
          <div id="code-form-error"></div>
          <div class="field"><label for="k-label">¿Para quién es?</label><input class="input" id="k-label" name="label" maxlength="80" placeholder="Ej. Prepa 9 · Grupo 3B" required></div>
          <div class="field"><label for="k-code">Código <span class="optional">(opcional)</span></label><input class="input input-code" id="k-code" name="code" maxlength="32" placeholder="Se genera solo" autocapitalize="characters" spellcheck="false"><span class="hint">Letras, números y guiones. Ej. PREPA9-2027</span></div>
          <div class="field"><label for="k-max">Límite de registros <span class="optional">(opcional)</span></label><input class="input" id="k-max" name="maxUses" type="number" min="1" inputmode="numeric" placeholder="Sin límite"></div>
          <div class="field"><label for="k-exp">Vence el <span class="optional">(opcional)</span></label><input class="input" id="k-exp" name="expiresAt" type="date" min="${a}"></div>
          <button class="btn btn-primary btn-block" type="submit">${p("key")}Crear código</button>
        </form>
      </section>
      <section aria-labelledby="codes-title">
        <h2 id="codes-title" class="sr-only">Códigos existentes</h2>
        <div class="list" id="codes-list">${t.length?t.map(Re):c`<div class="card empty"><h2>Aún no hay códigos</h2><p class="muted">Crea el primero para invitar estudiantes.</p></div>`}</div>
      </section>
    </div>`);let o=f("#codes-list",e),s=()=>o.querySelectorAll(".usage-bar").forEach(n=>n.style.width=`${n.dataset.pct}%`);s();let r=f("#code-form",e);r.addEventListener("submit",async n=>{n.preventDefault();let i=r.elements,l=f("#code-form-error",e);if(h(l,""),i.label.value.trim().length<2)return h(l,C("Escribe para qui\xE9n es el c\xF3digo (escuela, grupo o evento).")),i.label.focus();try{let{code:d}=await M(r.querySelector("[type=submit]"),"Creando\u2026",()=>$("/admin/codes",{method:"POST",body:{label:i.label.value,code:i.code.value,maxUses:i.maxUses.value,expiresAt:i.expiresAt.value}}));r.reset(),o.querySelector(".empty")?.remove(),o.insertAdjacentHTML("afterbegin",Re(d).toString()),s(),await X(d.code),w(`C\xF3digo ${d.code} creado y copiado.`)}catch(d){h(l,C(d.message))}}),o.addEventListener("click",async n=>{let i=n.target.closest("[data-act]");if(!i)return;let l=i.closest("[data-code-id]"),{codeId:d,code:u}=l.dataset;try{if(i.dataset.act==="copy-code")await X(u),w("C\xF3digo copiado.");else if(i.dataset.act==="copy-link")await X(Yt(u)),w("Enlace de invitaci\xF3n copiado. Ya trae el c\xF3digo incluido.");else if(i.dataset.act==="toggle"){let m=i.dataset.active!=="true";if(!m&&!await F({title:`\xBFDesactivar ${u}?`,message:"Nadie m\xE1s podr\xE1 registrarse con este c\xF3digo. Las cuentas ya creadas siguen activas.",confirm:"Desactivar"}))return;let b=await $(`/admin/codes/${d}`,{method:"PATCH",body:{active:m}});l.outerHTML=Re(b.code).toString(),s(),w(m?"C\xF3digo activado.":"C\xF3digo desactivado.")}}catch(m){w(m.message,{type:"error"})}})}function $t(e,t){let a=e.id===t.id;return c`<div class="card row-card" data-user-id="${e.id}" data-name="${e.name}">
    <span class="avatar" aria-hidden="true">${Ie(e.name)}</span>
    <div class="grow">
      <div class="row-title"><a href="#/u/${e.id}">${e.name}</a>
        ${e.role==="admin"?c`<span class="badge badge-team">Admin</span>`:""}
        ${e.status==="suspended"?c`<span class="badge badge-danger">Suspendida</span>`:""}
      </div>
      <div class="row-sub">${e.email} · ${[e.school,ce[e.level]].filter(Boolean).join(" \xB7 ")}</div>
      <div class="row-sub">${e.accessCode?c`Código <span class="code-text">${e.accessCode}</span> · `:""}${e.posts} publicaciones · se unió ${J(e.createdAt)}</div>
    </div>
    ${a?c`<span class="muted">Tu cuenta</span>`:c`<div class="row-actions">
          ${e.status==="active"?c`<button type="button" class="btn btn-outline btn-sm" data-act="suspend">Suspender</button>`:c`<button type="button" class="btn btn-secondary btn-sm" data-act="activate">Reactivar</button>`}
          <button type="button" class="btn btn-ghost btn-sm" data-act="reset">Restablecer contraseña</button>
          <button type="button" class="btn btn-ghost btn-sm" data-act="${e.role==="admin"?"demote":"promote"}">${e.role==="admin"?"Quitar admin":"Hacer admin"}</button>
        </div>`}
  </div>`}async function Zt(e,t){h(e,c`<form class="search" role="search" id="user-search">${p("search")}<label class="sr-only" for="u-q">Buscar estudiantes</label><input class="input" id="u-q" type="search" placeholder="Buscar por nombre, correo, escuela o código" autocomplete="off"></form>
    <div class="list" id="users-list"><div class="skeleton"></div></div>`);let a=f("#users-list",e),o=[],s=async(n="")=>{o=(await $(`/admin/users?q=${encodeURIComponent(n)}`)).users,h(a,o.length?o.map(l=>$t(l,t)):c`<div class="card empty"><h2>Sin resultados</h2></div>`)};await s();let r;f("#u-q",e).addEventListener("input",n=>{clearTimeout(r),r=setTimeout(()=>s(n.target.value.trim()).catch(i=>w(i.message,{type:"error"})),300)}),f("#user-search",e).addEventListener("submit",n=>n.preventDefault()),a.addEventListener("click",async n=>{let i=n.target.closest("[data-act]");if(!i)return;let l=i.closest("[data-user-id]"),d=Number(l.dataset.userId),u=l.dataset.name,m=i.dataset.act;if(m==="reset"){if(!await F({title:`\xBFRestablecer la contrase\xF1a de ${u}?`,message:"Se generar\xE1 una contrase\xF1a temporal y se cerrar\xE1n sus sesiones abiertas.",confirm:"Restablecer"}))return;try{let{password:L}=await $(`/admin/users/${d}/reset-password`,{method:"POST"});gt({title:"Contrase\xF1a temporal",message:`Comp\xE1rtela con ${u} en persona o por un medio privado. Podr\xE1 cambiarla en \xABEditar perfil\xBB.`,secret:L})}catch(L){w(L.message,{type:"error"})}return}let b={suspend:[`\xBFSuspender a ${u}?`,"Se cerrar\xE1 su sesi\xF3n, no podr\xE1 entrar y sus publicaciones dejar\xE1n de mostrarse. Puedes reactivarla despu\xE9s.","Suspender",{status:"suspended"},!0],activate:[`\xBFReactivar a ${u}?`,"Podr\xE1 volver a entrar y sus publicaciones se mostrar\xE1n de nuevo.","Reactivar",{status:"active"},!1],promote:[`\xBFHacer admin a ${u}?`,"Podr\xE1 crear c\xF3digos, suspender cuentas y moderar publicaciones.","Hacer admin",{role:"admin"},!1],demote:[`\xBFQuitar permisos de admin a ${u}?`,"","Quitar admin",{role:"student"},!0]},[g,x,A,y,R]=b[m];if(await F({title:g,message:x,confirm:A,danger:R}))try{await $(`/admin/users/${d}`,{method:"PATCH",body:y});let _=o.find(L=>L.id===d);Object.assign(_,y),l.outerHTML=$t(_,t).toString(),w("Cambios guardados.")}catch(_){w(_.message,{type:"error"})}})}function ea(e){return c`<div class="card row-card" data-report-id="${e.id}">
    <div class="grow">
      <div class="row-title">${p("flag")}${e.reason}</div>
      <div class="row-sub">${e.type==="post"?"Publicaci\xF3n":"Comentario"} de ${e.author.name} · reportado por ${e.reporter} ${J(e.createdAt)}
        ${e.targetStatus==="hidden"?c` · <span class="badge">Ya está oculto</span>`:""}</div>
      <blockquote class="report-quote">${e.type==="post"?e.postTitle:c`“${e.commentBody}” <span class="muted">en ${e.postTitle}</span>`}</blockquote>
    </div>
    <div class="row-actions">
      ${e.postId?c`<a class="btn btn-outline btn-sm" href="#/p/${e.postId}">${p("eye")}Ver</a>`:""}
      ${e.status==="open"?c`<button type="button" class="btn btn-danger btn-sm" data-act="hide">${p("eyeOff")}Ocultar contenido</button>
               <button type="button" class="btn btn-ghost btn-sm" data-act="dismiss">Descartar</button>`:c`<span class="badge">${e.status==="resolved"?"Contenido ocultado":"Descartado"}</span>`}
    </div>
  </div>`}async function ta(e){h(e,c`<nav class="filters" aria-label="Estado de los reportes" id="report-filter">
      <button class="chip" type="button" data-status="open" aria-pressed="true">Por revisar</button>
      <button class="chip" type="button" data-status="resolved" aria-pressed="false">Contenido ocultado</button>
      <button class="chip" type="button" data-status="dismissed" aria-pressed="false">Descartados</button>
    </nav>
    <div class="list" id="reports-list"><div class="skeleton"></div></div>`);let t=f("#reports-list",e),a=async o=>{let{reports:s}=await $(`/admin/reports?status=${o}`);h(t,s.length?s.map(ea):c`<div class="card empty"><img src="brand/jat-isotipo.svg" alt=""><h2>${o==="open"?"Todo en orden":"Nada por aqu\xED"}</h2><p class="muted">${o==="open"?"No hay reportes pendientes.":""}</p></div>`)};await a("open"),f("#report-filter",e).addEventListener("click",o=>{let s=o.target.closest("[data-status]");s&&(e.querySelectorAll("#report-filter .chip").forEach(r=>r.setAttribute("aria-pressed",String(r===s))),a(s.dataset.status).catch(r=>w(r.message,{type:"error"})))}),t.addEventListener("click",async o=>{let s=o.target.closest("[data-act]");if(!s)return;let r=s.closest("[data-report-id]");try{await M(s,"Guardando\u2026",()=>$(`/admin/reports/${r.dataset.reportId}`,{method:"PATCH",body:{action:s.dataset.act}})),r.remove(),w(s.dataset.act==="hide"?"Contenido ocultado y reporte cerrado.":"Reporte descartado."),t.querySelector("[data-report-id]")||a("open")}catch(n){w(n.message,{type:"error"})}})}var xe=4,je=10;function xt(e,{query:t,navigate:a}){document.title="Publicar \xB7 J\xF3venes Atiempo";let o=t.get("cat")||"",s=[];h(e,c`<div class="container page">
      <div class="compose">
        <a class="back-link" href="#/">${p("arrowLeft")}Volver al foro</a>
        <div class="card card-pad">
          <h1>Crear publicación</h1>
          <p class="muted">Cuenta qué hiciste, a quién ayudó y cómo pueden sumarse otras personas.</p>
          <form class="form" id="compose-form" novalidate>
            <div id="compose-error"></div>
            <fieldset class="cat-picker">
              <legend>¿Sobre qué es?</legend>
              ${G.map(b=>c`<label class="cat-option">
                  <input type="radio" name="category" value="${b.id}" ${o===b.id?c`checked`:""} required>
                  <span><span class="cat-icon cat-${b.id}">${p(b.id)}</span><strong>${b.label}</strong><small>${b.hint}</small></span>
                </label>`)}
            </fieldset>
            <div class="field">
              <label for="c-title">Título</label>
              <input class="input" id="c-title" name="title" maxlength="120" placeholder="Ej. Reforestamos el parque de mi colonia" required aria-describedby="c-title-count">
              <div class="counter" id="c-title-count" aria-live="polite">0/120</div>
            </div>
            <div class="field">
              <label for="c-body">Descripción</label>
              <textarea class="textarea" id="c-body" name="body" maxlength="5000" rows="6" placeholder="¿Qué hicieron? ¿A quién benefició? ¿Qué aprendiste? ¿Cómo pueden sumarse?" required aria-describedby="c-body-count"></textarea>
              <div class="counter" id="c-body-count">0/5000</div>
            </div>
            <div class="field">
              <label for="c-community">Comunidad o lugar <span class="optional">(opcional)</span></label>
              <input class="input" id="c-community" name="community" maxlength="120" placeholder="Ej. Colonia Centro, Monterrey">
            </div>
            <div class="field">
              <label for="c-link">Enlace <span class="optional">(opcional)</span></label>
              <input class="input" id="c-link" name="link" type="url" inputmode="url" maxlength="500" placeholder="Instagram, sitio web o formulario para sumarse">
            </div>
            <div class="field">
              <span class="label" id="img-label">Fotos e imágenes <span class="optional">(hasta ${xe})</span></span>
              <label class="dropzone" id="dropzone">
                ${p("image")}
                <span><strong>Elige fotos</strong> o arrástralas aquí</span>
                <span>JPG, PNG, WebP o HEIC · máx. ${je} MB cada una</span>
                <input type="file" id="c-images" accept="image/*" multiple aria-labelledby="img-label">
              </label>
              <span class="hint">Quitamos la ubicación y otros datos ocultos de tus fotos al subirlas.</span>
              <div class="previews" id="previews"></div>
            </div>
            <div class="form-actions">
              <a class="btn btn-ghost" href="#/">Cancelar</a>
              <button class="btn btn-primary btn-lg" type="submit">${p("check")}Publicar</button>
            </div>
          </form>
        </div>
      </div>
    </div>`);let r=f("#compose-form",e),n=f("#previews",e),i=f("#dropzone",e),l=f("#c-images",e),d=f("#compose-error",e);for(let[b,g,x]of[["title","#c-title-count",120],["body","#c-body-count",5e3]]){let A=r.elements[b];A.addEventListener("input",()=>f(g,e).textContent=`${A.value.length}/${x}`)}function u(){h(n,s.map((b,g)=>c`<div class="preview"><img src="${b.url}" alt="Foto ${g+1} seleccionada">
          <button type="button" data-remove="${g}" aria-label="Quitar foto ${g+1}">${p("x")}</button></div>`)),i.hidden=s.length>=xe}function m(b){for(let g of b){if(!g.type.startsWith("image/")){w(`"${g.name}" no es una imagen.`,{type:"error"});continue}if(g.size>je*1024*1024){w(`"${g.name}" pesa m\xE1s de ${je} MB.`,{type:"error"});continue}if(s.length>=xe){w(`Puedes subir hasta ${xe} im\xE1genes.`,{type:"error"});break}s.push({file:g,url:URL.createObjectURL(g)})}u()}l.addEventListener("change",()=>{m(l.files),l.value=""}),n.addEventListener("click",b=>{let g=b.target.closest("[data-remove]");if(!g)return;let[x]=s.splice(Number(g.dataset.remove),1);URL.revokeObjectURL(x.url),u()});for(let b of["dragenter","dragover"])i.addEventListener(b,g=>(g.preventDefault(),i.classList.add("drag")));for(let b of["dragleave","drop"])i.addEventListener(b,()=>i.classList.remove("drag"));i.addEventListener("drop",b=>{b.preventDefault(),m(b.dataTransfer.files)}),r.addEventListener("submit",async b=>{b.preventDefault(),h(d,"");let g=r.elements,x=!g.category.value&&["Elige de qu\xE9 trata tu publicaci\xF3n.",r.querySelector("[name=category]")]||g.title.value.trim().length<4&&["El t\xEDtulo debe tener al menos 4 caracteres.",g.title]||g.body.value.trim().length<10&&["Cu\xE9ntanos un poco m\xE1s: la descripci\xF3n debe tener al menos 10 caracteres.",g.body];if(x){h(d,C(x[0])),x[1].focus();return}let A=new FormData;for(let y of["category","title","body","community","link"])A.append(y,g[y].value.trim());for(let{file:y}of s)A.append("images",y,y.name);try{let{post:y}=await M(r.querySelector("[type=submit]"),"Publicando\u2026",()=>$("/posts",{method:"POST",form:A}));s.forEach(R=>URL.revokeObjectURL(R.url)),w("\xA1Listo! Tu publicaci\xF3n ya est\xE1 en el foro."),a(`#/p/${y.id}`)}catch(y){h(d,C(y.message)),d.scrollIntoView({block:"center"})}})}function aa(e,{title:t,large:a=!1,postId:o}={}){if(!e?.length)return"";let s=Math.min(e.length,4);return c`<div class="images n${s}">
    ${e.slice(0,4).map((r,n)=>{let i=`Imagen ${n+1} de ${e.length}: ${t}`,l=s===1?z(` width="${r.width}" height="${r.height}"`):"",d=c`<img src="${a?r.url:r.small}" alt="${i}" loading="lazy" decoding="async"${l}>`;return a?c`<button type="button" data-action="zoom" data-src="${r.url}" data-alt="${i}" aria-label="Ampliar imagen ${n+1}">${d}</button>`:c`<a href="#/p/${o}" tabindex="-1" aria-hidden="true">${d}</a>`})}
  </div>`}function sa(e,t){let a=e.author.id===t.id;return c`<details class="menu">
    <summary class="btn btn-ghost btn-icon btn-sm" aria-label="Más opciones">${p("dots")}</summary>
    <div class="menu-panel">
      <button type="button" data-action="share">${p("link")}Copiar enlace</button>
      ${a?"":c`<button type="button" data-action="report">${p("flag")}Reportar</button>`}
      ${t.role==="admin"&&!a?c`<button type="button" data-action="toggle-hidden" data-status="${e.status}">${p(e.status==="hidden"?"eye":"eyeOff")}${e.status==="hidden"?"Volver a mostrar":"Ocultar (moderaci\xF3n)"}</button>`:""}
      ${e.canDelete?c`<hr><button type="button" class="danger" data-action="delete">${p("trash")}Eliminar publicación</button>`:""}
    </div>
  </details>`}function te(e,t,{detail:a=!1}={}){let o=e.author,s=a?"h1":"h2";return c`<article class="${a?"card post-detail":"post-card"}" data-post="${e.id}" aria-labelledby="t-${e.id}">
    ${e.status==="hidden"?c`<div class="status-banner">${p("eyeOff")}Oculta por moderación: solo la ven su autor y el equipo.</div>`:""}
    <header class="post-head">
      ${I(o)}
      <div class="post-author">
        <a href="#/u/${o.id}">${o.name}</a>${o.role==="admin"?c` <span class="badge badge-team">Equipo JAT</span>`:""}
        <div class="post-meta">${ye(o)} · <time datetime="${e.createdAt}">${J(e.createdAt)}</time></div>
      </div>
      ${ge(e.category)}
    </header>
    <${z(s)} class="post-title" id="t-${e.id}">${a?e.title:c`<a href="#/p/${e.id}">${e.title}</a>`}</${z(s)}>
    ${e.community?c`<div class="post-place">${p("pin")}${e.community}</div>`:""}
    <p class="post-body">${e.body}</p>
    ${a&&e.link?c`<a class="btn btn-secondary btn-sm post-link" href="${e.link}" target="_blank" rel="noopener noreferrer nofollow">${p("external")}Visitar enlace<span class="sr-only"> (abre en otra pestaña)</span></a>`:""}
    ${aa(e.images,{title:e.title,large:a,postId:e.id})}
    <footer class="post-actions">
      <button type="button" class="action" data-action="react" aria-pressed="${String(e.reacted)}" aria-label="Me inspira (${e.reactions})">
        ${p("spark")}<span class="react-count" aria-hidden="true">${e.reactions}</span><span aria-hidden="true">Me inspira</span>
      </button>
      ${a?c`<button type="button" class="action" data-action="comment">${p("message")}<span class="comment-count">${e.comments}</span><span class="sr-only"> comentarios, escribir uno</span></button>`:c`<a class="action" href="#/p/${e.id}" aria-label="${e.comments} comentarios">${p("message")}${e.comments}</a>`}
      <span class="spacer"></span>
      ${sa(e,t)}
    </footer>
  </article>`}function ae(e,t,{onDeleted:a}={}){e.addEventListener("click",async o=>{let s=o.target.closest("[data-action]");if(!s||!e.contains(s))return;let r=s.closest("[data-post]"),n=r?.dataset.post,i=s.dataset.action,l=()=>s.closest("details")?.removeAttribute("open");try{if(i==="react"){let d=await $(`/posts/${n}/reactions`,{method:"POST"});s.setAttribute("aria-pressed",String(d.reacted)),s.setAttribute("aria-label",`Me inspira (${d.reactions})`),s.querySelector(".react-count").textContent=d.reactions,s.classList.remove("pop"),d.reacted&&requestAnimationFrame(()=>s.classList.add("pop"))}else if(i==="share")l(),await X(`${location.href.split("#")[0]}#/p/${n}`),w("Enlace copiado. Solo lo pueden abrir miembros del foro.");else if(i==="report"){l();let d=await $e("esta publicaci\xF3n");if(!d)return;await $("/reports",{method:"POST",body:{postId:Number(n),reason:d}}),w("Gracias. El equipo revisar\xE1 tu reporte.")}else if(i==="toggle-hidden"){l();let d=s.dataset.status==="hidden"?"visible":"hidden";await $(`/admin/posts/${n}`,{method:"PATCH",body:{status:d}}),w(d==="hidden"?"Publicaci\xF3n oculta.":"Publicaci\xF3n visible de nuevo."),window.dispatchEvent(new HashChangeEvent("hashchange"))}else if(i==="delete"){if(l(),!await F({title:"\xBFEliminar esta publicaci\xF3n?",message:"Se borrar\xE1n tambi\xE9n sus fotos y comentarios. Esta acci\xF3n no se puede deshacer.",confirm:"Eliminar",danger:!0}))return;await $(`/posts/${n}`,{method:"DELETE"}),w("Publicaci\xF3n eliminada."),a?a(n,r):r.remove()}else if(i==="comment"){let d=document.getElementById("comment-input");d?.scrollIntoView({behavior:"smooth",block:"center"}),d?.focus({preventScroll:!0})}else i==="zoom"&&yt(s.dataset.src,s.dataset.alt)}catch(d){w(d.message,{type:"error"})}})}var Ee=(e,t)=>{let a=new URLSearchParams;e&&a.set("cat",e),t&&a.set("q",t);let o=a.toString();return`#/${o?`?${o}`:""}`};function Et(e,{query:t,me:a}){document.title="Foro \xB7 J\xF3venes Atiempo";let o=t.get("cat")||"",s=t.get("q")||"",r=null,n=0,i=a.name.split(" ")[0];h(e,c`<div class="container page">
      <section class="feed-hero" aria-labelledby="feed-title">
        <h1 id="feed-title">Hola, ${i}. ¿Qué <em>impacto</em> generaste hoy?</h1>
        <p>Comparte tus proyectos, emprendimientos y voluntariados, o publica una vacante para que otros jóvenes se sumen.</p>
        <a class="btn btn-secondary" href="#/publicar">${p("plus")}Crear publicación</a>
      </section>
      <div class="feed-layout">
        <div>
          <nav class="filters" aria-label="Filtrar por tema" id="filters">
            <a class="chip" href="${Ee("",s)}" data-cat="">${p("grid")}Todos</a>
            ${G.map(y=>c`<a class="chip" href="${Ee(y.id,s)}" data-cat="${y.id}">${p(y.id)}${y.label}<span class="count" data-count="${y.id}"></span></a>`)}
          </nav>
          <form class="search" role="search" id="search-form">
            ${p("search")}
            <label class="sr-only" for="search-input">Buscar publicaciones</label>
            <input class="input" id="search-input" type="search" name="q" placeholder="Buscar por tema, escuela o persona" value="${s}" autocomplete="off">
          </form>
          <div id="results-status" class="sr-only" role="status"></div>
          <div class="feed-list" id="feed-list" aria-busy="true">
            <div class="skeleton"></div><div class="skeleton"></div>
          </div>
          <div class="load-more" id="load-more"></div>
        </div>
        <aside class="sidebar" aria-label="Información">
          <div class="card card-pad">
            <div class="post-head">${I(a)}<div class="post-author"><a href="#/u/${a.id}">${a.name}</a><div class="post-meta">${ye(a)}</div></div></div>
            <a class="btn btn-primary btn-block" href="#/publicar">${p("plus")}Publicar</a>
          </div>
          <div class="card card-pad">
            <h2>Sobre este foro</h2>
            <p class="muted">Es una comunidad cerrada de Jóvenes Atiempo: solo entran estudiantes con código de invitación, así que lo que compartes se queda aquí.</p>
            <button type="button" class="btn btn-outline btn-sm" id="rules-btn">Ver normas de la comunidad</button>
          </div>
          ${a.role==="admin"?c`<div class="card card-pad"><h2>Equipo JAT</h2><p class="muted">Administra códigos de acceso, usuarios y reportes.</p><a class="btn btn-secondary btn-sm" href="#/admin">${p("shield")}Ir al panel</a></div>`:""}
        </aside>
      </div>
    </div>`);let l=f("#feed-list",e),d=f("#load-more",e),u=f("#search-input",e);f("#rules-btn",e).addEventListener("click",we),ae(l,a,{onDeleted:(y,R)=>{R.remove(),l.querySelector("[data-post]")||b()}});function m(){for(let y of ht(".chip",e))y.setAttribute("aria-current",String(y.dataset.cat===o)),y.setAttribute("href",Ee(y.dataset.cat,s))}function b(){let y=o||s;h(l,c`<div class="card empty">
        <img src="brand/jat-isotipo.svg" alt="">
        <h2>${y?"No encontramos publicaciones con ese filtro":"A\xFAn no hay publicaciones"}</h2>
        <p class="muted">${y?"Prueba con otro tema o con otras palabras.":"S\xE9 la primera persona en compartir el impacto que generas."}</p>
        ${y?c`<a class="btn btn-outline" href="#/">Ver todas</a>`:c`<a class="btn btn-primary" href="#/publicar">${p("plus")}Crear publicación</a>`}
      </div>`)}async function g({append:y=!1}={}){let R=++n,_=new URLSearchParams;o&&_.set("category",o),s&&_.set("q",s),y&&r&&_.set("before",r),l.setAttribute("aria-busy","true");try{let L=await $(`/posts?${_}`);if(R!==n)return;if(r=L.nextCursor,L.counts)for(let[B,Pt]of Object.entries(L.counts)){let He=e.querySelector(`[data-count="${B}"]`);He&&(He.textContent=Pt||"")}let W=L.posts.map(B=>te(B,a));y?l.insertAdjacentHTML("beforeend",c`${W}`.toString()):W.length?h(l,W):b(),f("#results-status",e).textContent=y?"":`${L.posts.length}${r?" o m\xE1s":""} publicaciones`,h(d,r?c`<button class="btn btn-outline" type="button" id="more-btn">Ver más publicaciones</button>`:""),f("#more-btn",d)?.addEventListener("click",B=>M(B.currentTarget,"Cargando\u2026",()=>g({append:!0})))}catch(L){R===n&&h(l,C(L.message))}finally{R===n&&l.setAttribute("aria-busy","false")}}let x,A=()=>{let y=u.value.trim();y!==s&&(s=y,history.replaceState(null,"",Ee(o,s)),m(),g())};return u.addEventListener("input",()=>{clearTimeout(x),x=setTimeout(A,350)}),f("#search-form",e).addEventListener("submit",y=>{y.preventDefault(),clearTimeout(x),A()}),m(),g(),{update(y){o=y.get("cat")||"",s=y.get("q")||"",u.value.trim()!==s&&(u.value=s),m(),g()}}}function Ue(e,{mode:t="login",code:a="",onAuth:o}){document.title=t==="register"?"Crear cuenta \xB7 J\xF3venes Atiempo":"Entrar \xB7 J\xF3venes Atiempo",h(e,c`<div class="landing">
      <section class="landing-hero" aria-labelledby="hero-title">
        <img class="deco" src="brand/jat-isotipo-claro.svg" alt="">
        <div class="landing-hero-inner">
          <img class="logo" src="brand/jat-logo-claro.svg" alt="Jóvenes Atiempo" width="300" height="44">
          <span class="eyebrow">Foro de la comunidad</span>
          <h1 id="hero-title">Comparte el impacto que generas en <em>tu comunidad</em></h1>
          <p>Un espacio para estudiantes de preparatoria y universidad: muestra tus proyectos, emprendimientos y voluntariados, encuentra vacantes y conecta con jóvenes que también están transformando su entorno.</p>
          <ul class="landing-cats" aria-label="Temas del foro">${G.map(r=>c`<li>${ge(r.id)}</li>`)}</ul>
        </div>
      </section>
      <section class="landing-side">
        <div class="card auth-card">
          <nav class="tabs" aria-label="Acceso">
            <a href="#/entrar" aria-current="${t==="login"?"page":"false"}">Entrar</a>
            <a href="#/registro${a?`/${encodeURIComponent(a)}`:""}" aria-current="${t==="register"?"page":"false"}">Tengo un código</a>
          </nav>
          <div id="auth-panel"></div>
        </div>
      </section>
    </div>`);let s=f("#auth-panel",e);t==="login"?oa(s,o):St(s,a,o)}function oa(e,t){h(e,c`<h2>Hola de nuevo</h2>
    <p class="muted">Entra con el correo con el que te registraste.</p>
    <form class="form" id="login-form" novalidate>
      <div id="login-error"></div>
      <div class="field">
        <label for="login-email">Correo</label>
        <input class="input" id="login-email" name="email" type="email" autocomplete="email" required>
      </div>
      <div class="field">
        <label for="login-password">Contraseña</label>
        <input class="input" id="login-password" name="password" type="password" autocomplete="current-password" required>
      </div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Entrar</button>
      <p class="muted">¿Aún no tienes cuenta? Pide un código de acceso a tu escuela o a tu coordinador de Jóvenes Atiempo y <a href="#/registro">regístrate aquí</a>.</p>
    </form>`);let a=f("#login-form",e);a.elements.email.focus({preventScroll:!0}),a.addEventListener("submit",async o=>{o.preventDefault();let s=a.querySelector("[type=submit]"),r=f("#login-error",e);h(r,"");let n=a.elements.email.value.trim(),i=a.elements.password.value;if(!n||!i)return h(r,C("Escribe tu correo y tu contrase\xF1a."));try{let{user:l}=await M(s,"Entrando\u2026",()=>$("/auth/login",{method:"POST",body:{email:n,password:i}}));t(l)}catch(l){h(r,C(l.message)),a.elements.password.select()}})}function St(e,t,a){h(e,c`<div class="steps" aria-hidden="true"><span class="on"></span><span></span></div>
    <h2>Únete al foro</h2>
    <p class="muted">El acceso es por invitación. Escribe el código que te compartió tu escuela o tu coordinador.</p>
    <form class="form" id="code-form" novalidate>
      <div id="code-error"></div>
      <div class="field">
        <label for="code">Código de acceso</label>
        <input class="input input-code" id="code" name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="JAT-XXXX-XXXX" value="${t}" required>
      </div>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Continuar</button>
    </form>`);let o=f("#code-form",e),s=o.elements.code;s.focus({preventScroll:!0});let r=async()=>{let n=f("#code-error",e);h(n,"");let i=s.value.trim();if(!i)return h(n,C("Escribe tu c\xF3digo de acceso."));try{let l=await M(o.querySelector("[type=submit]"),"Verificando\u2026",()=>$("/auth/check-code",{method:"POST",body:{code:i}}));ra(e,l,a)}catch(l){h(n,C(l.message)),s.select()}};o.addEventListener("submit",n=>{n.preventDefault(),r()}),t&&r()}function ra(e,t,a){h(e,c`<div class="steps" aria-hidden="true"><span class="on"></span><span class="on"></span></div>
    <h2>Crea tu perfil</h2>
    <div class="code-ok">${p("check")}<span>Código <code>${t.code}</code>${t.label?c` · ${t.label}`:""}</span>
      <button type="button" class="btn btn-ghost btn-sm" id="change-code">Cambiar</button></div>
    <form class="form" id="register-form" novalidate>
      <div id="register-error"></div>
      <div class="field">
        <label for="r-name">Nombre completo</label>
        <input class="input" id="r-name" name="name" autocomplete="name" maxlength="80" required>
      </div>
      <fieldset class="field">
        <legend class="label">¿Qué estudias?</legend>
        <div class="segmented">
          <label><input type="radio" name="level" value="prepa" required><span>Preparatoria</span></label>
          <label><input type="radio" name="level" value="universidad"><span>Universidad</span></label>
        </div>
      </fieldset>
      <div class="field">
        <label for="r-school">Escuela</label>
        <input class="input" id="r-school" name="school" autocomplete="organization" maxlength="120" placeholder="Ej. CBTIS 128, UANL, Prepa 9…" required>
      </div>
      <div class="field">
        <label for="r-city">Ciudad <span class="optional">(opcional)</span></label>
        <input class="input" id="r-city" name="city" autocomplete="address-level2" maxlength="80">
      </div>
      <div class="field">
        <label for="r-email">Correo</label>
        <input class="input" id="r-email" name="email" type="email" autocomplete="email" required>
        <span class="hint">No se muestra en tu perfil.</span>
      </div>
      <div class="field">
        <label for="r-password">Contraseña</label>
        <input class="input" id="r-password" name="password" type="password" autocomplete="new-password" minlength="8" required aria-describedby="r-password-hint">
        <span class="hint" id="r-password-hint">Mínimo 8 caracteres.</span>
      </div>
      <label class="check"><input type="checkbox" name="acceptRules" required><span>Acepto las <a href="#" id="show-rules">normas de la comunidad</a>.</span></label>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Crear mi cuenta</button>
    </form>`);let o=f("#register-form",e);o.elements.name.focus(),f("#change-code",e).addEventListener("click",()=>St(e,"",a)),f("#show-rules",e).addEventListener("click",s=>{s.preventDefault(),we()}),o.addEventListener("submit",async s=>{s.preventDefault();let r=f("#register-error",e);h(r,"");let n=o.elements,i={code:t.code,name:n.name.value.trim(),level:n.level.value,school:n.school.value.trim(),city:n.city.value.trim(),email:n.email.value.trim(),password:n.password.value,acceptRules:n.acceptRules.checked},l=i.name.length<2&&["Escribe tu nombre.",n.name]||!i.level&&["Elige si estudias preparatoria o universidad.",n.level[0]]||i.school.length<2&&["Escribe el nombre de tu escuela.",n.school]||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.email)&&["Escribe un correo v\xE1lido.",n.email]||i.password.length<8&&["Tu contrase\xF1a debe tener al menos 8 caracteres.",n.password]||!i.acceptRules&&["Debes aceptar las normas de la comunidad.",n.acceptRules];if(l){h(r,C(l[0])),l[1].focus();return}try{let{user:d}=await M(o.querySelector("[type=submit]"),"Creando cuenta\u2026",()=>$("/auth/register",{method:"POST",body:i}));a(d,{welcome:!0})}catch(d){h(r,C(d.message)),r.scrollIntoView({block:"center"})}})}function At(e,t){let a=e.author.id===t.id;return c`<li class="comment" data-comment="${e.id}">
    ${I(e.author,"sm")}
    <div class="comment-body">
      <div class="comment-head">
        <a href="#/u/${e.author.id}">${e.author.name}</a>
        ${e.author.role==="admin"?c`<span class="badge badge-team">Equipo JAT</span>`:""}
        <time class="muted" datetime="${e.createdAt}">${J(e.createdAt)}</time>
        ${e.status==="hidden"?c`<span class="badge badge-danger">Oculto</span>`:""}
      </div>
      <p>${e.body}</p>
    </div>
    <details class="menu">
      <summary class="btn btn-ghost btn-icon btn-sm" aria-label="Opciones del comentario">${p("dots")}</summary>
      <div class="menu-panel">
        ${a?"":c`<button type="button" data-c-action="report">${p("flag")}Reportar comentario</button>`}
        ${e.canDelete?c`<button type="button" class="danger" data-c-action="delete">${p("trash")}Eliminar comentario</button>`:""}
      </div>
    </details>
  </li>`}async function Ct(e,{params:t,me:a,navigate:o}){let s=t[0];h(e,c`<div class="container page"><div class="detail-layout"><div class="skeleton"></div></div></div>`);let r;try{r=await $(`/posts/${s}`)}catch(m){h(e,c`<div class="container page"><div class="detail-layout">
        <a class="back-link" href="#/">${p("arrowLeft")}Volver al foro</a>
        <div class="card empty"><img src="brand/jat-isotipo.svg" alt=""><h1>${m.status===404?"Publicaci\xF3n no disponible":"No pudimos cargarla"}</h1><p class="muted">${m.message}</p><a class="btn btn-primary" href="#/">Ir al foro</a></div>
      </div></div>`);return}let{post:n}=r,i=r.comments;document.title=`${n.title} \xB7 J\xF3venes Atiempo`,h(e,c`<div class="container page">
      <div class="detail-layout">
        <a class="back-link" href="${window.__jatDemoSession.getItem("jat:lastFeed")||"#/"}">${p("arrowLeft")}Volver al foro</a>
        <div id="post-holder">${te(n,a,{detail:!0})}</div>
        <section class="card card-pad comments" aria-labelledby="comments-title">
          <h2 id="comments-title">Comentarios <span class="muted" id="comments-count">(${i.length})</span></h2>
          <ul class="list-reset" id="comment-list">${i.map(m=>At(m,a))}</ul>
          ${i.length?"":c`<p class="muted" id="no-comments">Sé la primera persona en comentar. Una palabra de ánimo también cuenta.</p>`}
          ${n.status==="visible"?c`<form class="comment-form" id="comment-form" novalidate>
                ${I(a,"sm",{link:!1})}
                <div class="comment-form-fields">
                  <label class="sr-only" for="comment-input">Escribe un comentario</label>
                  <textarea class="textarea" id="comment-input" name="body" rows="2" maxlength="2000" placeholder="Escribe un comentario…" required></textarea>
                  <div id="comment-error"></div>
                  <button class="btn btn-primary btn-sm" type="submit">Comentar</button>
                </div>
              </form>`:""}
        </section>
      </div>
    </div>`),ae(f("#post-holder",e),a,{onDeleted:()=>o("#/")});let l=f("#comment-list",e),d=()=>{f("#comments-count",e).textContent=`(${i.length})`;let m=e.querySelector(".comment-count");m&&(m.textContent=i.length)};l.addEventListener("click",async m=>{let b=m.target.closest("[data-c-action]");if(!b)return;let g=b.closest("[data-comment]"),x=Number(g.dataset.comment);b.closest("details")?.removeAttribute("open");try{if(b.dataset.cAction==="report"){let A=await $e("este comentario");if(!A)return;await $("/reports",{method:"POST",body:{commentId:x,reason:A}}),w("Gracias. El equipo revisar\xE1 tu reporte.")}else if(b.dataset.cAction==="delete"){if(!await F({title:"\xBFEliminar este comentario?",confirm:"Eliminar",danger:!0}))return;await $(`/comments/${x}`,{method:"DELETE"}),i=i.filter(A=>A.id!==x),g.remove(),d(),w("Comentario eliminado.")}}catch(A){w(A.message,{type:"error"})}});let u=f("#comment-form",e);u?.addEventListener("submit",async m=>{m.preventDefault();let b=f("#comment-error",e);h(b,"");let g=u.elements.body.value.trim();if(!g){u.elements.body.focus();return}try{let{comment:x}=await M(u.querySelector("[type=submit]"),"Enviando\u2026",()=>$(`/posts/${s}/comments`,{method:"POST",body:{body:g}}));i.push(x),l.insertAdjacentHTML("beforeend",At(x,a).toString()),f("#no-comments",e)?.remove(),u.reset(),d()}catch(x){h(b,C(x.message))}}),u?.elements.body.addEventListener("keydown",m=>{m.key==="Enter"&&(m.ctrlKey||m.metaKey)&&u.querySelector("[type=submit]").click()})}async function Mt(e,{params:t,me:a}){let o=Number(t[0]);h(e,c`<div class="container page"><div class="detail-layout"><div class="skeleton"></div></div></div>`);let s;try{s=await $(`/users/${o}`)}catch(u){h(e,c`<div class="container page"><div class="detail-layout"><div class="card empty"><h1>Perfil no disponible</h1><p class="muted">${u.message}</p><a class="btn btn-primary" href="#/">Ir al foro</a></div></div></div>`);return}let r=s.user,n=r.id===a.id;document.title=`${r.name} \xB7 J\xF3venes Atiempo`,h(e,c`<div class="container page">
      <div class="detail-layout">
        <section class="card profile-card" aria-labelledby="profile-name">
          <div class="profile-cover"></div>
          <div class="profile-main">
            <div class="profile-row">
              ${I(r,"lg",{link:!1})}
              ${n?c`<a class="btn btn-outline btn-sm" href="#/perfil">${p("edit")}Editar perfil</a>`:""}
            </div>
            <h1 class="profile-name" id="profile-name">${r.name}</h1>
            <div class="profile-meta">
              ${r.role==="admin"?c`<span class="badge badge-team">Equipo JAT</span>`:""}
              ${r.suspended?c`<span class="badge badge-danger">Cuenta suspendida</span>`:""}
              ${r.school?c`<span>${p("school")}${r.school}${r.level!=="equipo"?` \xB7 ${ce[r.level]}`:""}</span>`:""}
              ${r.city?c`<span>${p("pin")}${r.city}</span>`:""}
              <span>${p("calendar")}Desde ${le(r.createdAt)}</span>
            </div>
            ${r.bio?c`<p class="profile-bio">${r.bio}</p>`:n?c`<p class="profile-bio muted">Agrega una descripción para que otros sepan qué te mueve. <a href="#/perfil">Editar perfil</a></p>`:""}
            <div class="stats">
              <div class="stat"><strong>${s.stats.posts}</strong><span>publicaciones</span></div>
              <div class="stat"><strong>${s.stats.reactions}</strong><span>personas inspiradas</span></div>
            </div>
          </div>
        </section>
        <h2>${n?"Tus publicaciones":"Publicaciones"}</h2>
        <div class="feed-list" id="user-posts"></div>
        <div class="load-more" id="load-more"></div>
      </div>
    </div>`);let i=f("#user-posts",e),l=f("#load-more",e);ae(i,a);let d=(u,m,b)=>{let g=u.map(x=>te(x,a));b?i.insertAdjacentHTML("beforeend",c`${g}`.toString()):g.length?h(i,g):h(i,c`<div class="card empty"><img src="brand/jat-isotipo.svg" alt=""><h2>${n?"A\xFAn no publicas nada":"Sin publicaciones todav\xEDa"}</h2>
        ${n?c`<a class="btn btn-primary" href="#/publicar">${p("plus")}Crear mi primera publicación</a>`:""}</div>`),h(l,m?c`<button class="btn btn-outline" type="button">Ver más</button>`:""),l.querySelector("button")?.addEventListener("click",x=>M(x.currentTarget,"Cargando\u2026",async()=>{try{let A=await $(`/users/${o}?before=${m}`);d(A.posts,A.nextCursor,!0)}catch(A){h(l,C(A.message))}}))};d(s.posts,s.nextCursor,!1)}function kt(e,{me:t,setMe:a,logout:o}){document.title="Editar perfil \xB7 J\xF3venes Atiempo";let s=(i,l)=>c`<label><input type="radio" name="level" value="${i}" ${t.level===i?c`checked`:""}><span>${l}</span></label>`;h(e,c`<div class="container page">
      <div class="settings-grid">
        <a class="back-link" href="#/u/${t.id}">${p("arrowLeft")}Ver mi perfil</a>
        <section class="card card-pad" aria-labelledby="s-photo">
          <h1 id="s-photo">Editar perfil</h1>
          <div class="avatar-edit">
            <span id="avatar-holder">${I(t,"lg",{link:!1})}</span>
            <div>
              <label class="btn btn-outline btn-sm" for="avatar-input">${p("camera")}Cambiar foto</label>
              <input class="sr-only" type="file" id="avatar-input" accept="image/*">
              <p class="hint muted">Una foto cuadrada se ve mejor.</p>
            </div>
          </div>
        </section>
        <section class="card card-pad" aria-labelledby="s-data">
          <h2 id="s-data">Tus datos</h2>
          <form class="form" id="profile-form" novalidate>
            <div id="profile-error"></div>
            <div class="field"><label for="p-name">Nombre completo</label><input class="input" id="p-name" name="name" maxlength="80" value="${t.name}" required></div>
            ${t.level==="equipo"?"":c`<fieldset class="field"><legend class="label">Nivel</legend><div class="segmented">${s("prepa","Preparatoria")}${s("universidad","Universidad")}</div></fieldset>`}
            <div class="field"><label for="p-school">Escuela</label><input class="input" id="p-school" name="school" maxlength="120" value="${t.school}" required></div>
            <div class="field"><label for="p-city">Ciudad <span class="optional">(opcional)</span></label><input class="input" id="p-city" name="city" maxlength="80" value="${t.city}"></div>
            <div class="field">
              <label for="p-bio">Sobre ti <span class="optional">(opcional)</span></label>
              <textarea class="textarea" id="p-bio" name="bio" maxlength="400" rows="3" placeholder="¿Qué causas te mueven? ¿En qué proyectos participas?">${t.bio}</textarea>
            </div>
            <div class="field"><span class="label">Correo</span><span class="muted">${t.email}</span></div>
            <div class="form-actions"><button class="btn btn-primary" type="submit">Guardar cambios</button></div>
          </form>
        </section>
        <section class="card card-pad" aria-labelledby="s-pass">
          <h2 id="s-pass">Contraseña</h2>
          <form class="form" id="password-form" novalidate>
            <div id="password-error"></div>
            <div class="field"><label for="pw-current">Contraseña actual</label><input class="input" id="pw-current" name="current" type="password" autocomplete="current-password" required></div>
            <div class="field"><label for="pw-next">Nueva contraseña</label><input class="input" id="pw-next" name="next" type="password" autocomplete="new-password" minlength="8" required><span class="hint">Mínimo 8 caracteres. Se cerrará tu sesión en otros dispositivos.</span></div>
            <div class="form-actions"><button class="btn btn-outline" type="submit">Cambiar contraseña</button></div>
          </form>
        </section>
        <section class="card card-pad">
          <h2>Sesión</h2>
          <button class="btn btn-outline" type="button" id="logout-btn">${p("logout")}Cerrar sesión</button>
        </section>
      </div>
    </div>`),f("#avatar-input",e).addEventListener("change",async i=>{let l=i.target.files[0];if(i.target.value="",!l)return;let d=new FormData;d.append("avatar",l,l.name);try{let{user:u}=await $("/me/avatar",{method:"POST",form:d});a(u),h(f("#avatar-holder",e),I(u,"lg",{link:!1})),w("Foto actualizada.")}catch(u){w(u.message,{type:"error"})}});let r=f("#profile-form",e);r.addEventListener("submit",async i=>{i.preventDefault();let l=r.elements,d={name:l.name.value,school:l.school.value,city:l.city.value,bio:l.bio.value};l.level&&(d.level=l.level.value);try{let{user:u}=await M(r.querySelector("[type=submit]"),"Guardando\u2026",()=>$("/me",{method:"PATCH",body:d}));a(u),h(f("#profile-error",e),""),w("Perfil actualizado.")}catch(u){h(f("#profile-error",e),C(u.message))}});let n=f("#password-form",e);n.addEventListener("submit",async i=>{i.preventDefault();let l=n.elements;try{await M(n.querySelector("[type=submit]"),"Guardando\u2026",()=>$("/me/password",{method:"POST",body:{current:l.current.value,next:l.next.value}})),n.reset(),h(f("#password-error",e),""),w("Contrase\xF1a actualizada.")}catch(d){h(f("#password-error",e),C(d.message))}}),f("#logout-btn",e).addEventListener("click",o)}var T={me:null,view:null,path:null},V=f("#main"),qt=f("#topbar"),Tt=f("#bottomnav"),na=[[/^\/$/,"feed","user"],[/^\/entrar$/,"login","guest"],[/^\/registro(?:\/([^/]+))?$/,"register","guest"],[/^\/publicar$/,"compose","user"],[/^\/p\/(\d+)$/,"post","user"],[/^\/u\/(\d+)$/,"profile","user"],[/^\/perfil$/,"settings","user"],[/^\/admin(?:\/(codigos|usuarios|reportes))?$/,"admin","admin"]];function Lt(){let e=location.hash.replace(/^#/,"")||"/",[t,a=""]=e.split("?");return{path:t||"/",query:new URLSearchParams(a)}}function H(e){location.hash===e?Be():location.hash=e}function ia(e){T.me=e,Ve()}async function _t(){try{await $("/auth/logout",{method:"POST"})}catch{}T.me=null,window.__jatDemoSession.removeItem("jat:lastFeed"),H("#/entrar"),w("Cerraste sesi\xF3n. \xA1Hasta pronto!")}function Ne(e,{welcome:t=!1}={}){T.me=e;let a=window.__jatDemoSession.getItem("jat:next");window.__jatDemoSession.removeItem("jat:next"),H(a&&a!=="#/entrar"?a:"#/"),w(t?`\xA1Te damos la bienvenida, ${e.name.split(" ")[0]}! Ya eres parte del foro.`:`Hola, ${e.name.split(" ")[0]}.`)}function Ve(){let e=T.me,{path:t}=Lt(),a=!e;if(qt.hidden=a,Tt.hidden=a,document.body.classList.toggle("has-bottomnav",!a),a)return;let o=s=>s?"page":"false";h(qt,c`<div class="container topbar-inner">
      <a class="brand-link" href="#/" aria-label="Jóvenes Atiempo, ir al inicio"><img src="brand/jat-logo.svg" alt="Jóvenes Atiempo" width="240" height="34"></a>
      <nav class="topnav" aria-label="Principal">
        <a href="#/" aria-current="${o(t==="/")}">${p("home")}Inicio</a>
        ${e.role==="admin"?c`<a href="#/admin" aria-current="${o(t.startsWith("/admin"))}">${p("shield")}Panel</a>`:""}
      </nav>
      <div class="topbar-actions">
        <a class="btn btn-primary btn-sm btn-publish" href="#/publicar">${p("plus")}Publicar</a>
        <details class="menu" id="user-menu">
          <summary aria-label="Menú de tu cuenta">${I(e,"sm",{link:!1})}</summary>
          <div class="menu-panel">
            <div class="menu-head"><strong>${e.name}</strong><span class="muted">${e.email}</span></div>
            <a href="#/u/${e.id}">${p("user")}Mi perfil</a>
            <a href="#/perfil">${p("edit")}Editar perfil</a>
            ${e.role==="admin"?c`<a href="#/admin">${p("shield")}Panel del equipo</a>`:""}
            <hr>
            <button type="button" data-logout>${p("logout")}Cerrar sesión</button>
          </div>
        </details>
      </div>
    </div>`),h(Tt,c`<a href="#/" aria-current="${o(t==="/")}">${p("home")}Inicio</a>
      <a class="bn-publish" href="#/publicar" aria-current="${o(t==="/publicar")}">${p("plus")}Publicar</a>
      <a href="#/u/${e.id}" aria-current="${o(t===`/u/${e.id}`||t==="/perfil")}">${p("user")}Perfil</a>
      ${e.role==="admin"?c`<a href="#/admin" aria-current="${o(t.startsWith("/admin"))}">${p("shield")}Panel</a>`:""}`)}async function Be(){vt(),ze().forEach(m=>m.removeAttribute("open"));let{path:e,query:t}=Lt(),a=na.map(([m,b,g])=>({m:e.match(m),name:b,access:g})).find(m=>m.m);if(!a)return H("#/");let{m:o,name:s,access:r}=a,n=T.me;if(r!=="guest"&&!n)return window.__jatDemoSession.setItem("jat:next",location.hash||"#/"),H("#/entrar");if(r==="guest"&&n)return H("#/");if(r==="admin"&&n.role!=="admin")return w("Esa secci\xF3n es solo para el equipo de J\xF3venes Atiempo.",{type:"error"}),H("#/");if(s==="feed"&&window.__jatDemoSession.setItem("jat:lastFeed",location.hash||"#/"),T.path===e&&T.view?.update)return Ve(),T.view.update(t);let i=T.path===e;T.path=e,T.view=null,Ve();let l={params:o.slice(1),query:t,me:n,navigate:H,setMe:ia,logout:_t,onAuth:Ne},d={feed:()=>Et(V,l),login:()=>Ue(V,{mode:"login",onAuth:Ne}),register:()=>Ue(V,{mode:"register",code:o[1]?decodeURIComponent(o[1]):"",onAuth:Ne}),compose:()=>xt(V,l),post:()=>Ct(V,l),profile:()=>Mt(V,l),settings:()=>kt(V,l),admin:()=>wt(V,l)};i||window.scrollTo(0,0);let u=await d[s]();T.path===e&&(T.view=u||null),i||V.focus({preventScroll:!0})}var ze=()=>[...document.querySelectorAll("details.menu[open]")];document.addEventListener("click",e=>{for(let t of ze())t.contains(e.target)||t.removeAttribute("open");e.target.closest("[data-logout]")&&_t(),e.target.closest(".menu-panel a")&&e.target.closest("details")?.removeAttribute("open")});document.addEventListener("keydown",e=>{if(e.key==="Escape")for(let t of ze())t.removeAttribute("open"),t.querySelector("summary")?.focus()});it(()=>{T.me&&(T.me=null,w("Tu sesi\xF3n termin\xF3. Vuelve a entrar.",{type:"error"}),window.__jatDemoSession.setItem("jat:next",location.hash||"#/"),H("#/entrar"))});window.addEventListener("hashchange",Be);f("#skip").addEventListener("click",e=>{e.preventDefault(),V.focus()});(async function(){try{let{user:t}=await $("/me");T.me=t}catch{T.me=null}Be()})();var ca=[{email:Y[0][1],label:"Entrar como estudiante",who:Y[0][2]},{email:fe.email,label:"Entrar como equipo JAT",who:"panel de c\xF3digos y moderaci\xF3n"}];function la(){let e=document.createElement("div");return e.className="demo-quick",e.innerHTML=`
    <p class="demo-quick-title">Explora la demo sin registrarte</p>
    <div class="demo-quick-actions">
      ${ca.map(t=>`<button type="button" class="btn btn-secondary btn-sm" data-demo-login="${t.email}">${t.label}</button>`).join("")}
    </div>
    <p class="demo-quick-hint">Tambi\xE9n puedes probar el registro con el c\xF3digo <code>${be[0][0]}</code>.
    Las cuentas demo usan la contrase\xF1a <code>${Q}</code>.</p>`,e}var da=(e,t=3e3)=>new Promise(a=>{let o=performance.now();(function s(){let r=document.querySelector(e);if(r||performance.now()-o>t)return a(r);requestAnimationFrame(s)})()});async function ua(e){document.querySelector("#login-form")||(location.hash="#/entrar");let t=await da("#login-form");t&&(t.elements.email.value=e,t.elements.password.value=Q,t.querySelector("[type=submit]").click())}var Fe=document.getElementById("main");new MutationObserver(()=>{let e=Fe.querySelector(".auth-card > .tabs");e&&!Fe.querySelector(".demo-quick")&&e.after(la())}).observe(Fe,{childList:!0,subtree:!0});document.addEventListener("click",e=>{let t=e.target.closest("[data-demo-login]");t&&ua(t.dataset.demoLogin)});})();
