const RECEITAS=[{"n":"Aveia dormida com morango","a":"overnight","t":5,"k":335,"p":15,"e":"+ 1 noite na geladeira"},{"n":"Vitamina pós-treino","a":"vitamina","t":5,"k":400,"p":37},{"n":"Bolo de caneca de chocolate","a":"caneca","t":5,"k":284,"p":24},{"n":"Sorvete de banana e cacau","a":"sorvete","t":5,"k":153,"p":5,"e":"+ 4 h de congelador"},{"n":"Panqueca de banana e aveia","a":"panqueca","t":10,"k":356,"p":18},{"n":"Crepioca de frango cremoso","a":"crepioca","t":10,"k":357,"p":34},{"n":"Pão de queijo de frigideira","a":"paoqueijo","t":10,"k":291,"p":15},{"n":"Salada de atum e grão-de-bico","a":"atum","t":10,"k":366,"p":34},{"n":"Sanduíche natural de frango","a":"sanduiche","t":10,"k":287,"p":32},{"n":"Mousse de chocolate com abacate","a":"mousse","t":10,"k":159,"p":4,"e":"+ 1 h de geladeira"},{"n":"Pizza de frigideira","a":"pizza","t":12,"k":347,"p":21},{"n":"Cuscuz com ovo e queijo","a":"cuscuz","t":15,"k":434,"p":22},{"n":"Bowl brasileiro","a":"bowl","t":15,"k":460,"p":34},{"n":"Hambúrguer caseiro","a":"burger","t":20,"k":414,"p":38},{"n":"Strogonoff leve de frango","a":"strogonoff","t":25,"k":460,"p":42},{"n":"Maçã assada com crocante de aveia","a":"maca","t":25,"k":241,"p":5},{"n":"Chips de batata-doce com patê de atum","a":"chips","t":30,"k":313,"p":16},{"n":"Frango crocante com batata rústica","a":"frangocroc","t":35,"k":511,"p":45},{"n":"Arroz de frango na panela só","a":"arrozfrango","t":45,"k":459,"p":28},{"n":"Tilápia assada com legumes","a":"tilapia","t":45,"k":357,"p":35},{"n":"Brownie de batata-doce","a":"brownie","t":50,"k":177,"p":6},{"n":"Lasanha de abobrinha","a":"lasanha","t":55,"k":395,"p":41},{"n":"Coxinha de batata-doce","a":"coxinha","t":55,"k":293,"p":22},{"n":"Escondidinho de carne com batata-doce","a":"escondidinho","t":60,"k":519,"p":36}];
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ZAP='https://wa.me/5519996715525?text=';

/* preços: mude o data-preco de cada seção no index.html */
$$('[data-preco]').forEach(s=>{
  const v='R$ '+s.dataset.preco,n=s.dataset.guia;
  $('[data-valor]',s).textContent=v;
  const m=n.startsWith('kit')?`Oi, Ian! Quero o ${n} (${v}). Pode me passar o Pix?`:`Oi, Ian! Quero o guia "${n}" (${v}). Pode me passar o Pix?`;
  const a=$('[data-comprar]',s);a.href=ZAP+encodeURIComponent(m);a.target='_blank';a.rel='noopener';
});

/* capas da abertura: saem juntas e abrem em leque */
{const l=$('.leque');
 if(!calmo){
  l.classList.add('junto');
  Promise.all($$('img',l).map(i=>i.decode().catch(()=>{}))).then(()=>setTimeout(()=>l.classList.remove('junto'),250));
  $('.abre').addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;l.style.setProperty('--mx',(e.clientX/innerWidth*2-1).toFixed(3));l.style.setProperty('--my',(e.clientY/innerHeight*2-1).toFixed(3))});
 }}

/* livro */
const N=12,seta=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
class Livro{
  constructor(el){
    this.el=el;this.pg=el.dataset.pg.split(',');this.src=this.pg.map((_,i)=>`img/${el.dataset.k}-${i}.webp`);
    const nome=el.closest('[data-guia]').dataset.guia;
    el.innerHTML=`<div class="palco" tabindex="0" role="group" aria-roledescription="livro" aria-label="Amostra do guia ${nome}. Use as setas para virar as páginas."><div class="miolo"><div class="pag e"></div><div class="pag d"></div><div class="vira"></div></div></div><div class="ctl"><button aria-label="Página anterior">${seta('M15 5l-7 7 7 7')}</button><span aria-live="polite"></span><button aria-label="Próxima página">${seta('M9 5l7 7-7 7')}</button></div>`;
    this.palco=$('.palco',el);this.miolo=$('.miolo',el);this.E=$('.pag.e',el);this.D=$('.pag.d',el);this.V=$('.vira',el);[this.ant,this.prox]=$$('.ctl button',el);this.leg=$('.ctl span',el);
    let pai=this.V;this.tiras=[];
    for(let i=0;i<N;i++){const t=document.createElement('div');t.className='tira';t.style.width=100/N+'%';if(i){t.style.width='100%';t.style.left='100%'}t.innerHTML='<b class="f"></b><b class="v"></b>';pai.append(t);pai=t;
      const f=$('.f',t),v=$('.v',t);[f,v].forEach(x=>x.style.backgroundSize='var(--w) 100%');f.style.backgroundPosition=`calc(var(--w)*${-i/N}) 0`;v.style.backgroundPosition=`calc(var(--w)*${(i+1)/N-1} + 1.5px) 0`;this.tiras.push([t,f,v])}
    this.mq=matchMedia('(max-width:900px)');this.k=0;
    this.mq.addEventListener('change',()=>{cancelAnimationFrame(this.raf);this.k=0;this.modo()});
    this.ant.onclick=()=>this.vai(-1);this.prox.onclick=()=>this.vai(1);
    this.palco.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();this.vai(d)}});
    this.arrasto();this.modo();
    new IntersectionObserver((x,o)=>{if(x[0].isIntersecting){o.disconnect();this.src.forEach(s=>{new Image().src=s})}},{rootMargin:'700px'}).observe(el);
  }
  modo(){this.uma=this.mq.matches;this.el.classList.toggle('uma',this.uma);this.max=this.uma?this.pg.length-1:this.pg.length/2;this.parado()}
  frente(k){return this.uma?this.src[k]:this.src[2*k]}
  verso(k){return this.uma?null:this.src[2*k+1]}
  poe(el,s){el.hidden=s===undefined;const u=s?`url(${s})`:'none';if(el._u!==u){el.style.backgroundImage=u;el._u=u}}
  desloca(x){this.miolo.style.transform=this.uma?'none':`translateX(${x}%)`}
  lado(k){return k===0?-25:k===this.max?25:0}
  parado(){
    this.poe(this.E,this.k?this.verso(this.k-1):undefined);
    this.poe(this.D,this.k<this.max||this.uma?this.frente(this.k):undefined);
    this.V.style.visibility='hidden';this.E.style.setProperty('--s',0);this.D.style.setProperty('--s',0);this.desloca(this.lado(this.k));
    this.ant.disabled=this.k===0;this.prox.disabled=this.k===this.max;
    const t=this.el.dataset.tot,a=this.uma?[this.pg[this.k]]:[this.k&&this.pg[2*this.k-1],this.pg[2*this.k]].filter(Boolean);
    this.leg.textContent=a[0]==='1'?'Capa':a[0]===t?'Última página':a.length>1?`Páginas ${a[0]} e ${a[1]} de ${t}`:`Página ${a[0]} de ${t}`;
    this.vez=null;
  }
  comeca(k){ /* folha k vai virar */
    this.vez=k;
    this.poe(this.E,k?this.verso(k-1):undefined);
    this.poe(this.D,k+1<this.max||this.uma?this.frente(k+1):undefined);
    this.tiras.forEach(([,f,v])=>{this.poe(f,this.frente(k));this.poe(v,this.verso(k))});
    this.V.style.visibility='visible';
  }
  gira(p){
    this.p=p;const s=Math.sin(Math.PI*p),curva=s*62,a0=180*p-curva/2,d=curva/(N-1);
    this.tiras.forEach(([t,f,v],i)=>{t.style.transform=`rotateY(${-(i?d:a0)}deg)`;const a=Math.sin((a0+d*i)*Math.PI/180);f.style.setProperty('--s',(a*.42).toFixed(3));v.style.setProperty('--s',(a*.3).toFixed(3))});
    this.D.style.setProperty('--s',(.42*(1-p)*Math.min(1,s*3)).toFixed(3));this.E.style.setProperty('--s',(.3*p*s).toFixed(3));
    this.V.style.opacity=this.uma?Math.max(0,Math.min(1,(1-p)*2.6)):1;
    const a=this.lado(this.vez),b=this.lado(this.vez+1);this.desloca(a+(b-a)*p);
  }
  solta(alvo,ms=850){
    const de=this.p,k=this.vez,t0=performance.now(),dur=Math.max(180,ms*Math.abs(alvo-de));cancelAnimationFrame(this.raf);
    const q=t=>{const x=Math.min(1,(t-t0)/dur),e=de===0||de===1?(x<.5?2*x*x:1-(2-2*x)**2/2):1-(1-x)**2;this.gira(de+(alvo-de)*e);if(x<1)this.raf=requestAnimationFrame(q);else{this.k=k+alvo;this.parado()}};
    this.raf=requestAnimationFrame(q);
  }
  vai(d){
    if(this.vez!==null)return;const n=this.k+d;if(n<0||n>this.max)return;
    if(calmo){this.k=n;return this.parado()}
    this.comeca(d>0?this.k:n);this.gira(d>0?0:1);this.solta(d>0?1:0);
  }
  arrasto(){
    let x0=null,dir=0,vx=0,ux=0,mov=false;const P=this.palco;
    P.addEventListener('dragstart',e=>e.preventDefault());
    P.addEventListener('pointerdown',e=>{if(e.button||this.vez!==null)return;x0=ux=e.clientX;dir=0;vx=0;mov=false;P.setPointerCapture(e.pointerId)});
    P.addEventListener('pointermove',e=>{if(x0===null)return;const dx=e.clientX-x0;vx=e.clientX-ux;ux=e.clientX;
      if(!dir){if(Math.abs(dx)<6)return;mov=true;dir=dx<0?1:-1;const n=this.k+dir;if(n<0||n>this.max){dir=0;x0=null;return}if(calmo){x0=null;return this.vai(dir)}this.comeca(dir>0?this.k:n)}
      const w=this.D.offsetWidth||this.E.offsetWidth,g=Math.max(0,Math.min(1,-dir*0+dir*-dx/(w*(this.uma?1.1:1.7))));this.gira(dir>0?g:1-g)});
    const fim=e=>{if(x0===null)return;const c=e.type==='pointercancel';x0=null;
      if(dir){const anda=dir>0?this.p:1-this.p,rapido=-dir*vx>5;const vai=!c&&(anda>.32||rapido);this.solta(dir>0?(vai?1:0):(vai?0:1),700)}
      else if(!mov&&!c){const r=P.getBoundingClientRect();this.vai(this.uma||this.k===0||(this.k<this.max&&e.clientX>r.left+r.width/2)?1:-1)}};
    P.addEventListener('pointerup',fim);P.addEventListener('pointercancel',fim);
  }
}
$$('.livro').forEach(e=>{const l=e.livro=new Livro(e);
  if(!calmo)new IntersectionObserver((x,o)=>{if(x[0].isIntersecting){o.disconnect();setTimeout(()=>{if(l.k===0&&l.vez===null)l.vai(1)},700)}},{threshold:.75}).observe(l.palco)});

/* tempo na cozinha */
{const g=$('#fotos'),r=$('#min'),q=$('#qual');let sel=null;
 g.innerHTML=RECEITAS.map((x,i)=>`<button type="button" data-i="${i}" aria-label="${x.n}"><img src="img/r-${x.a}.webp" width="300" height="300" loading="lazy" alt=""></button>`).join('');
 const b=$$('button',g),mostra=i=>{sel=i;b.forEach((e,j)=>e.setAttribute('aria-pressed',j===i));const x=RECEITAS[i];q.innerHTML=`<b>${x.n}</b>${x.t} min${x.e?' '+x.e:''}, ${x.k} kcal e ${x.p} g de proteína por porção`};
 const muda=()=>{const v=+r.value,n=RECEITAS.filter(x=>x.t<=v).length;$('#min-v').textContent=v+' min';r.style.setProperty('--p',(v-5)/55*100+'%');$('#min-r').textContent=n===24?'Dá para fazer qualquer uma das 24 receitas.':`Dá para fazer ${n} das 24 receitas. Toque numa foto.`;b.forEach((e,i)=>e.disabled=RECEITAS[i].t>v);if(sel===null||RECEITAS[sel].t>v)mostra(n-1)};
 r.addEventListener('input',muda);g.addEventListener('click',e=>{const x=e.target.closest('button');if(x)mostra(+x.dataset.i)});sel=null;muda();mostra(4)}

/* teste do pacote */
{const Q=['O primeiro ingrediente é comida?','Entrega proteína ou fibra?','Está sem a lupa?','Entra numa refeição de verdade?'],R=[],g=$('#pergs'),o=$('#veredito');
 g.innerHTML=Q.map((q,i)=>`<div role="group" aria-label="${q}"><p>${q}</p><span><button type="button" data-q="${i}" data-r="1" aria-pressed="false">Sim</button><button type="button" data-q="${i}" data-r="0" aria-pressed="false">Não</button></span></div>`).join('');
 const T={alto:['Compensa','Pode ficar no armário e entrar na semana.'],meio:['Depende','Compare com o vizinho de prateleira e use menos.'],baixo:['Às vezes','De vez em quando, na porção que você escolheu.']};
 const ve=()=>{const f=R.filter(x=>x!==undefined).length,s=R.reduce((a,x)=>a+(x||0),0),n=f<4?null:s>2?'alto':s===2?'meio':'baixo';$$('.degraus div').forEach(d=>d.classList.toggle('on',d.dataset.n===n));
  o.innerHTML=n?`<b>${s===1?'1 ponto':s+' pontos'}: ${T[n][0].toLowerCase()}</b>${T[n][1]}${n==='baixo'?'':' Presunto, salsicha e linguiça ficam sempre no “às vezes”.'}`:`<b>${f?`Falta${4-f>1?'m':''} ${4-f}`:'Cada “sim” vale um ponto'}</b>Responda as quatro para ver o resultado.`};
 g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;R[b.dataset.q]=+b.dataset.r;$$('button',b.parentNode).forEach(x=>x.setAttribute('aria-pressed',x===b));ve()});ve()}

/* aonde você vai */
{const g=$('#lugares'),p=$('#pedido'),b=$$('button',g),m=x=>{b.forEach(y=>y.setAttribute('aria-pressed',x===y));p.textContent=x.dataset.t};
 g.addEventListener('click',e=>{const x=e.target.closest('button');if(x)m(x)});m(b[4])}


/* prateleira de suplementos: nível 0 a 4 = quanto o pote enche, igual no guia */
{const P=[['Creatina',4,'Funciona','Para força e massa muscular, junto com o treino.'],['Whey',4,'Funciona','Fecha a proteína do dia quando a comida não dá conta.'],['Cafeína',4,'Funciona','Ajuda no fôlego, na força e na velocidade. Também tira o sono.'],['Ômega-3',2,'Depende','Baixa o triglicérides. Não é um seguro para o coração.'],['Melatonina',2,'Depende','Na média, 7 minutos a menos para pegar no sono.'],['Magnésio',1,'Depende','Ficou famoso pela cãibra, mas os estudos não confirmaram.'],['BCAA',1,'Não compensa','Whey, ovo, carne, leite e soja já trazem o BCAA.'],['Termogênico',1,'Não compensa','O que se sente costuma ser a cafeína.'],['Colágeno para a pele',1,'Não compensa','Nos estudos sem dinheiro da indústria, o benefício some.'],['Detox',0,'Não compensa','O fígado e os rins já fazem esse trabalho todos os dias.']];
 const F=['vazio','quase vazio','pela metade','quase cheio','cheio'],g=$('#potes'),o=$('#prova-pote'),n=$('.nivel');
 g.innerHTML=P.map((p,i)=>`<button type="button" data-i="${i}">${p[0]}</button>`).join('');const b=$$('button',g);
 const m=i=>{const p=P[i];b.forEach((e,j)=>e.setAttribute('aria-pressed',j===i));n.style.setProperty('--n',[0,.27,.52,.75,.95][p[1]]);o.innerHTML=`<b>${p[2]}</b><span>${p[0]}: pote ${F[p[1]]}</span>${p[3]}`};
 g.addEventListener('click',e=>{const x=e.target.closest('button');if(x)m(+x.dataset.i)});m(0)}
