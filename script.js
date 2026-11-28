// Catálogo editable: el dueño solo cambia precios aquí.
const M={"0":["Sin maceta",0],"ps":["Plástico chica",6],"pm":["Plástico mediana",12],"bs":["Barro chica",10],"bm":["Barro mediana",18]};
const P=[
{id:1,n:"Poto",c:"Plantas",p:25,e:"🌿",img:"https://images.pexels.com/photos/1084199/pexels-photo-1084199.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:2,n:"Monstera",c:"Plantas",p:60,e:"🍃",img:"https://images.pexels.com/photos/9088036/pexels-photo-9088036.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:3,n:"Sansevieria",c:"Plantas",p:40,e:"🪴",img:"https://images.pexels.com/photos/9412363/pexels-photo-9412363.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:4,n:"Helecho",c:"Plantas",p:30,e:"🌱",img:"https://images.pexels.com/photos/35920773/pexels-photo-35920773.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:5,n:"Suculenta",c:"Plantas",p:15,e:"🌵",img:"https://images.pexels.com/photos/7607544/pexels-photo-7607544.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:6,n:"Maceta barro chica",c:"Macetas",p:10,e:"🏺",img:"https://images.pexels.com/photos/37397141/pexels-photo-37397141.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:7,n:"Maceta barro mediana",c:"Macetas",p:18,e:"🏺",img:"https://images.pexels.com/photos/5780833/pexels-photo-5780833.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:8,n:"Maceta plástico chica",c:"Macetas",p:6,e:"🪣",img:"https://images.pexels.com/photos/6509137/pexels-photo-6509137.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:9,n:"Maceta plástico mediana",c:"Macetas",p:12,e:"🪣",img:"https://images.pexels.com/photos/11458676/pexels-photo-11458676.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:10,n:"Tierra preparada 5 kg",c:"Tierra",p:15,e:"🟫",img:"https://images.pexels.com/photos/4751990/pexels-photo-4751990.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:11,n:"Tierra preparada 10 kg",c:"Tierra",p:26,e:"🟫",img:"https://images.pexels.com/photos/4751959/pexels-photo-4751959.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:12,n:"Humus de lombriz",c:"Abonos",p:20,e:"🪱",img:"https://images.pexels.com/photos/3696170/pexels-photo-3696170.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:13,n:"Compost orgánico",c:"Abonos",p:18,e:"🍂",img:"https://images.pexels.com/photos/33995853/pexels-photo-33995853.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:14,n:"Abono líquido",c:"Abonos",p:22,e:"🧪",img:"https://images.pexels.com/photos/4975361/pexels-photo-4975361.jpeg?auto=compress&cs=tinysrgb&w=600"},
{id:15,n:"Abono en pellets",c:"Abonos",p:24,e:"🧪",img:"https://images.pexels.com/photos/31673795/pexels-photo-31673795.jpeg?auto=compress&cs=tinysrgb&w=600"}];
const $=s=>document.querySelector(s),cats=["Todo","Plantas","Macetas","Tierra","Abonos"];
let cat="Todo",cart=[];
const bs=v=>"Bs "+v.toFixed(2);
function tabs(){$("#tabs").innerHTML=cats.map(c=>`<button class="tab ${c==cat?"on":""}" data-c="${c}">${c}</button>`).join("");}
function grid(){$("#grid").innerHTML=P.filter(x=>cat=="Todo"||x.c==cat).map(x=>`<div class="card"><div class="em"><img class="foto" src="${x.img}" alt="${x.n}" loading="lazy" decoding="async" onerror="this.outerHTML='${x.e}'"></div><span class="cat">${x.c}</span><h3>${x.n}</h3><div class="pr">${bs(x.p)}</div>${x.c=="Plantas"?`<select id="m${x.id}">${Object.entries(M).map(([k,v])=>`<option value="${k}">${v[0]}${v[1]?" +"+v[1]:""}</option>`).join("")}</select>`:""}<button class="btn" data-a="${x.id}">Agregar</button></div>`).join("");}
function calc(){let sub=0,pl=0,plSub=0;const L=cart.map(l=>{const x=P.find(p=>p.id==l.id),t=(x.p+M[l.m][1])*l.q;sub+=t;if(x.c=="Plantas"){pl+=l.q;plSub+=x.p*l.q}return{...l,x,t}});const d=pl>=4?plSub*.1:0;return{L,sub,pl,d,tot:sub-d}}
function render(){const r=calc();
$("#lines").innerHTML=r.L.length?r.L.map((l,i)=>`<div class="ln"><span>${l.x.e}</span><div class="n">${l.x.n}${l.m!="0"?`<small>${M[l.m][0]} (+${M[l.m][1]})</small>`:""}</div><button class="q" data-d="${i}">−</button>${l.q}<button class="q" data-u="${i}">+</button><b>${bs(l.t)}</b></div>`).join(""):'<div class="empty">Aún no hay productos. Agrega desde el catálogo.</div>';
$("#totals").innerHTML=`<div class="tot"><span>Subtotal</span><span>${bs(r.sub)}</span></div><div class="tot ${r.d?"dsc":""}"><span>Descuento 10% (${r.pl} plantas)</span><span>−${bs(r.d)}</span></div><div class="tot big"><span>Total</span><span>${bs(r.tot)}</span></div>${r.pl>0&&r.pl<4?`<div class="tot">Faltan ${4-r.pl} planta(s) para el 10% de descuento</div>`:""}`;}
function text(){const r=calc();return`🌱 *El Brotesito* – Pedido\nCliente: ${$("#nom").value.trim()}\nTel: ${$("#tel").value.trim()}\n\n`+r.L.map(l=>`• ${l.q} x ${l.x.n}${l.m!="0"?" ("+M[l.m][0]+")":""} – ${bs(l.t)}`).join("\n")+`\n\nSubtotal: ${bs(r.sub)}\nDescuento 10%: −${bs(r.d)}\n*TOTAL: ${bs(r.tot)}*`+($("#obs").value.trim()?`\nObs.: ${$("#obs").value.trim()}`:"")}
function ok(){let m="";if(!cart.length)m="Agrega al menos un producto.";else if(!$("#nom").value.trim())m="Escribe el nombre del cliente.";else if(!/^\d{7,15}$/.test($("#tel").value.replace(/[\s+-]/g,"")))m="Teléfono inválido (7 a 15 dígitos).";$("#err").textContent=m;return!m}
document.addEventListener("click",e=>{const t=e.target;
if(t.dataset.c){cat=t.dataset.c;tabs();grid()}
if(t.dataset.a){const id=+t.dataset.a,s=$("#m"+id),m=s?s.value:"0",f=cart.find(l=>l.id==id&&l.m==m);f?f.q++:cart.push({id,m,q:1});render()}
if(t.dataset.u){cart[t.dataset.u].q++;render()}
if(t.dataset.d){if(--cart[t.dataset.d].q<1)cart.splice(t.dataset.d,1);render()}});
$("#clr").onclick=()=>{cart=[];render()};
$("#wa").onclick=()=>{if(!ok())return;const n=$("#tel").value.replace(/\D/g,"");window.open("https://wa.me/"+(n.length>8?n:"")+"?text="+encodeURIComponent(text()),"_blank")};
$("#cp").onclick=async()=>{if(!ok())return;try{await navigator.clipboard.writeText(text());$("#err").textContent="✔ Resumen copiado"}catch(x){$("#err").textContent="No se pudo copiar"}};
tabs();grid();render();
