// Minha casa em 3D. Medidas em metros. Rua no lado +x, muro do vizinho no lado +z.
{
const $=i=>document.getElementById(i),PI=Math.PI,br=(v,d=2)=>v.toFixed(d).replace('.',',');
const m=p=>(p-450)/95,n=p=>(p-525)/95,T=.075; // desenho original em pixels -> metros
const L=m(42),M=m(256),Rt=m(568),XD=m(773),XF=XD+1.38,Z0=n(168),B=n(576),ZE=n(595),C=n(741),F=n(880);
const H=2.95+.25,HB=2.30,LJ=HB+.15,TOP=LJ+2.5,JT=LJ+2.0; // alturas
const xRua=XF+T+2,xm=xRua-.15,zDiv=F+T,zDiv2=zDiv-10,xFundo=xRua-25,gz0=-.55,gz1=.45,cz0=zDiv2+.33,cz1=cz0+2.8; // cz: portao do carro, na frente do corredor livre

// ---------- escolhas da pessoa ----------
const E={portas:{entrada:[6,0],cozinha:[6,0],escada:[6,0],banheiro:[6,0]},fora:0,dentro:0,piso:0,luz:0,mCozinha:false,mMesa:false,mSofa:false,mBanheiro:false,mQuarto:false,mPlanta:false,mGav:true,zSl:true,zBl:true,zEl:true,zQl:true,zSf:true,zEf:true,zQf:true,ventA:true,ventF:false,arV:false,guarda:true,corr:false,led:true,jardim:false,telha:0,rot:true,tom:false,fac:0,mur:0,tl:0,tf:0,ti:0,indF:true,indL:true,indE:true,indV:true,lamp:true};
const CH='minha-casa-3d-v5';
const aplica=s=>{if(!s)return;for(const k in E)if(k==='portas'){for(const d in E.portas)if(Array.isArray(s.portas?.[d]))E.portas[d]=[(s.portas[d][0]|0)%7,(s.portas[d][1]|0)%5]}else if(k!=='corr'&&typeof s[k]===typeof E[k])E[k]=s[k]}; // o corrimao nunca volta sozinho: a casa sempre abre sem ele
try{const v=localStorage.getItem(CH);if(v)aplica(JSON.parse(v));else aplica(JSON.parse(localStorage.getItem('minha-casa-3d-v4')))}catch(e){}
// cores pedidas pelo dono: chao cinza e paredes bege; vale uma vez, depois fica o que a pessoa escolher
if(!E.tom){E.piso=3;E.dentro=5;E.tom=true}
if(!E.lamp){E.lamp=true;E.zSl=E.zBl=E.zEl=E.zQl=false} // o botao antigo apagava tudo de uma vez
const salva=()=>{try{localStorage.setItem(CH,JSON.stringify(E))}catch(e){}};
const MODELOS=['Madeira lisa','Metalon com vidro no meio','Ripada','Vidro fumê','Almofadada','Veneziana','Metalon da sua foto'],ORDEM=[6,1,0,2,3,4,5];
const MAD=[['Natural','#80573a'],['Escura','#4e2d1a'],['Clara','#c49a66'],['Branca','#ece7dc'],['Preta','#2b2826']];
const FORA=['Pedra','Reboco claro','Preto','Tijolinho'],PISO=['Porcelanato creme','Madeira','Cimento queimado','Porcelanato cinza'];
const DENTRO=[['Creme','#e6d9c2'],['Branco','#f1efea'],['Cinza claro','#cfcdc8'],['Verde seco','#b9c0a5'],['Terracota','#cf9270'],['Bege','#ddd0ba']];
// cores lisas de estilo minimalista, para dentro e para fora; entram depois das antigas, para nao mudar a escolha ja salva
const MINI=[['Branco neve','#f7f7f5'],['Off-white','#efebe2'],['Gelo','#e1e5e6'],['Cinza claro','#cfcdc8'],['Cinza médio','#a0a1a1'],['Concreto','#86847f'],['Chumbo','#66686b'],['Grafite','#454749'],['Preto','#1f2021'],['Areia','#d8cbb3'],['Fendi','#b5a998'],['Marrom café','#5b473b'],['Rosé seco','#d6bbad'],['Terracota','#bb785c'],['Verde sálvia','#a5af99'],['Verde oliva','#6b7057'],['Azul névoa','#a9b7c0'],['Azul petróleo','#2f4a55']];
const NF=FORA.length,ND=DENTRO.length,CFORA=MINI.filter(c=>!FORA.includes(c[0]));DENTRO.push(...MINI.filter(c=>!DENTRO.some(d=>d[0]===c[0])));
// faixa da fachada (com as descidas no lado do muro) e muro: a primeira cor e a original
const CFAC=[['Preto','#2c2c2d'],...MINI.filter(c=>c[0]!=='Preto')],CMUR=[['Preto','#363535'],...MINI.filter(c=>c[0]!=='Preto')];
const LINc=c=>hex(c).map(v=>v**2.2);
// temperatura da luz: nome com cor da bolinha, multiplicador das lampadas, cor do LED
const TEMP=[['Quente','#ffc27a'],['Neutra','#fff1dc'],['Fria','#cfe4ff']],TLAMP=[[1,1,1],[.83,1.05,1.43],[.70,1.06,1.85]],TLED=[[1,.70,.40],[.90,.80,.66],[.66,.82,1.08]];
const LUZ=['Dia','Fim de tarde','Noite'];
const hex=c=>c.length===4?hex(c.replace(/[^#]/g,'$&$&')):[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);

// ---------- cômodos (medida livre, por dentro) ----------
const COM=[
{k:'Escada',b:[L+T,M-T,B+T,F-T],y:0,h:TOP},
{k:'Banheiro',b:[M+T,Rt-T,C+T,F-T],y:0,h:HB},
{k:'Quarto de cima',b:[M+T,Rt-T,B+T,F-T],y:LJ,h:TOP-LJ},
{k:'Parte baixa da sala',b:[M+T,Rt-T,B-T,C-T],y:0,h:HB},
{k:'Entrada',b:[Rt+T,XF-T,ZE+T,F-T],y:0,h:H},
{k:'Sala e cozinha',b:[M+T,XD-T,Z0+T,B-T],y:0,h:H}];

// ---------- paredes, lajes e piso ----------
let EST=[];
const est=(a,b,c,d,e,f)=>d-c>1e-3&&EST.push([a,c,e,b,d,f]); // x1,x2,y1,y2,z1,z2
const par=(x1,z1,x2,z2,y0,y1)=>est(Math.min(x1,x2)-T,Math.max(x1,x2)+T,y0,y1,Math.min(z1,z2)-T,Math.max(z1,z2)+T);
const vao=(o,a,b,c,y0,y1)=>o==='x'?est(c-T,c+T,y0,y1,a,b):est(a,b,y0,y1,c-T,c+T);
const DZ=[n(385.5)-.5,n(385.5)+.5],SZ=[B+T,B+T+1],EX=[XD+T,XF-T],BX=[M+T,m(346)-T];
par(M,Z0,XD,Z0,0,H);par(XD,Z0,XD,ZE,0,H);vao('z',EX[0],EX[1],ZE,2.95,H);par(XF,ZE,XF,F,0,H);
vao('x',Z0+T,DZ[0],M,0,H);vao('x',DZ[1],B-T,M,0,H);vao('x',DZ[0],DZ[1],M,2.95,H);
par(Rt,F,XF,F,0,H);par(L,F,Rt,F,0,TOP);par(L,B,M,B,0,TOP);
par(L,B,L,F,0,LJ);vao('x',B+T,B+.15,L,LJ,JT);vao('x',F-.15,F-T,L,LJ,JT);par(L,B,L,F,JT,TOP);
vao('x',SZ[1],F-T,M,0,HB);vao('x',SZ[0],SZ[1],M,2.1,HB);
vao('z',BX[1],Rt-T,C,0,HB);vao('z',BX[0],BX[1],C,2.1,HB);
par(Rt,B,Rt,F,0,LJ);par(Rt,B,Rt,F,H,TOP);est(Rt-T,Rt+T,LJ,H,B-T,B+T);est(Rt-T,Rt+T,LJ,H,F-T-1,F+T); // segundo vidro: do pilar ate 1 m antes da parede do muro

est(BX[1]-2*T,BX[1],0,HB,B-T,B+T); // pilar na reta do vidro, onde ele termina, marcando o corredor do banheiro
est(M-T,Rt+T,HB,LJ,B-T,F+T);              // laje do quarto
par(M,B,Rt,B,H,TOP);est(M-T,BX[1],LJ,H,B-T,B+T); // o vidro desconta a largura da porta do banheiro; de LJ ate H fica o vidro entre a sala e o quarto
// entre a escada e o quarto fica aberto: o dono vai decidir o fechamento
est(M-T,XD+T,H,H+.04,Z0-T,B+T);est(Rt+T,XD+T,H,H+.04,B+T,ZE+T);est(Rt+T,XF+T,H,H+.04,ZE-T,F+T);est(L-T,Rt+T,TOP,TOP+.05,B-T,F+T);
est(M-T,XD+T,-.1,0,Z0-T,ZE+T);est(XD+T,XF+T,-.1,0,ZE-T,ZE+T);est(Rt+T,XF+T,-.1,0,ZE+T,F+T);est(L-T,Rt+T,-.1,0,B-T,F+T);

// fachada: sai 50 cm da parede da rua, desde o muro, e segue reta por cima da porta ate o canto da sala; fechada da altura da porta ate o telhado
const FB=2.95,FT=H+.45,FX=XF+T+.5;
const FS=H+.04,BK=M-T-.4,LT=Z0-T-.5; // miolo ate a altura do forro; a platibanda de 10 cm sobe em volta e esconde a telha
est(XF+T,FX,FB,FS,ZE-T,F+T);est(XD+T,FX,FB,FS,Z0-T,ZE-T);est(M-T,FX,FB,FS,LT,Z0-T);est(BK,M-T,FB,FS,LT,B-T);
est(FX-.1,FX,FS,FT,LT,F+T);est(BK,FX-.1,FS,FT,LT,LT+.1);est(BK,BK+.1,FS,FT,LT+.1,B-T);est(Rt+T,FX-.1,FS,FT,F+T-.1,F+T);

// descida da fachada no lado do muro: alvenaria emassada, uma peca so com o muro (mesma largura), sai 50 cm e sobe ate topar na faixa preta
const DM=F+T-.15;est(XF+T,FX,-.05,FB,DM,F+T);

// faixa do andar de cima: 30 cm para fora em tres lados; no lado do muro fica rente, para nao passar da divisa
const F2=JT,FT2=JT+.9,MQ2=.3;
est(L-T-MQ2,L-T,F2,FT2,B-T-MQ2,F+T);est(Rt+T,Rt+T+MQ2,F2,FT2,B-T-MQ2,F+T);est(L-T,Rt+T,F2,FT2,B-T-MQ2,B-T);est(L-T,Rt+T,TOP+.05,FT2,F+T-.1,F+T);
// a mesma descida de alvenaria na faixa de cima, so do lado do muro: no fundo vai ate o chao, junto com o muro; na frente vai ate a fachada de baixo
est(L-T-MQ2,L-T,-.05,F2,DM,F+T);est(Rt+T,Rt+T+MQ2,FT,F2,DM,F+T);est(Rt+T,Rt+T+MQ2,FS,FT,DM,F+T-.1);
// fita de LED por baixo da fachada, encostada na parede: [x1,z1,x2,z2, lado de fora]
// depois do lado: altura da fita e ate onde a luz desce
const LEDS=[[XF+T,DM,XF+T,ZE-T,1,0,FB,-1],[XF+T,ZE-T,XD+T,ZE-T,0,-1,FB,-1],[XD+T,ZE-T,XD+T,Z0-T,1,0,FB,-1],[XD+T,Z0-T,M-T,Z0-T,0,-1,FB,-1],[M-T,Z0-T,M-T,B-T,-1,0,FB,-1],
[L-T,B-T,L-T,DM,-1,0,F2,-1],[L-T,B-T,M-T-.4,B-T,0,-1,F2,-1],[M-T-.4,B-T,Rt+T,B-T,0,-1,F2,H],[Rt+T,B-T,Rt+T,DM,1,0,F2,H]];

// ---------- escada: 1 m de largura, 14 espelhos, dois patamares de 1 x 1 m: 3 degraus, patamar, 4 degraus, patamar, 4 degraus ----------
const LE=1,DEG=[];{const e=LJ/14,p=.27,x0=L+T,x1=M-T,z0=B+T,z1=F-T,xp=x0+LE,xq=x1-4*p,pm=(z1-z0-2*LE)/4,d=(a,b,c,f,k,g)=>DEG.push([a,k*e-.04,c,b,k*e,f,g]);
for(let i=0;i<3;i++)d(xp+(2-i)*p,xp+(3-i)*p,z0,z0+LE,i+1,8);DEG.push([x0,4*e-.12,z0,xp,4*e,z0+LE,5]);
for(let i=0;i<4;i++)d(x0,xp,z0+LE+i*pm,z0+LE+(i+1)*pm,5+i,7);DEG.push([x0,9*e-.12,z1-LE,xq,9*e,z1,5]);
for(let i=0;i<4;i++)d(xq+i*p,xq+(i+1)*p,z1-LE,z1,10+i,8);}

// ---------- luz indireta por dentro: [x1,z1,x2,z2, lado para onde ilumina, altura, qual uniforme] ----------
const IA=[ // sala e entrada: 0 = fresta entre a parede e o forro, 1 = embaixo da laje
[M+T,Z0+T,M+T,B-T,1,0,H,0],[M+T,Z0+T,XD-T,Z0+T,0,1,H,0],[XD-T,Z0+T,XD-T,ZE+T,-1,0,H,0],[XD-T,ZE+T,XF-T,ZE+T,0,1,H,0],[XF-T,ZE+T,XF-T,F-T,-1,0,H,0],[Rt+T,F-T,XF-T,F-T,0,-1,H,0],
[M+T,C-T,Rt-T,C-T,0,-1,HB,1],[Rt-T,B-T,Rt-T,C-T,-1,0,HB,1],[M+T,B-T,M+T,C-T,1,0,HB,1]];
const IB=[[L+T,B+T,Rt-T,B+T,0,1,TOP,0],[L+T,F-T,Rt-T,F-T,0,-1,TOP,0],[L+T,B+T,L+T,F-T,1,0,TOP,0],[Rt-T,B+T,Rt-T,F-T,-1,0,TOP,0]]; // escada e quarto de cima
const IE=DEG.map(([x1,y1,z1,x2,,z2,t],i)=>{const g=.05;return i<3||i===3?[x2-g,z1+.03,x2-g,z2-.03,0,0,y1,2]:t===7?[x1+.03,z1+g,x2-.03,z1+g,0,0,y1,2]:t===5?[x1+.03,z1+g,x1+LE-.03,z1+g,0,0,y1,2]:[x1+g,z1+.03,x1+g,z2-.03,0,0,y1,2]}); // embaixo da ponta de cada degrau

// contorno de LED nos vidros: [eixo do plano, plano, lado, inicio, fim, y de baixo, y de cima]
const IV=[['z',B-T,-1,BX[1],Rt-T,LJ,H-.04],['x',Rt+T,1,B+T,F-T-1,LJ,H-.04],['x',L+T,1,B+.15,F-.15,LJ,JT],['x',L-T,-1,B+.15,F-.15,LJ,JT-.03]];

// ---------- portas: dobradiça, ângulo fechado e aberto ----------
const PORTA={
entrada:{nome:'Porta de entrada',px:EX[1],pz:ZE,w:EX[1]-EX[0],h:2.95,y:0,a0:PI,a1:1.5*PI,ver:[4.45,-2.5,3.03]},
cozinha:{nome:'Porta da cozinha',px:M,pz:DZ[0],w:DZ[1]-DZ[0],h:2.95,y:0,a0:-PI/2,a1:0,ver:[-.33,n(385.5),PI/2]},
escada:{nome:'Porta da escada',corre:true,ox:-(T+.045),px:M,pz:SZ[0],w:SZ[1]-SZ[0],h:2.1,y:0,a0:-PI/2,a1:0,ver:[-.5,1.12,PI/2]},
banheiro:{nome:'Porta do banheiro',px:BX[0],pz:C,w:BX[1]-BX[0],h:2.1,y:0,a0:0,a1:-PI/2,ver:[-1.56,.9,PI]},
carro:{nome:'Portão do carro',ext:1,par:'carro2',px:xm+.075,pz:cz0,w:(cz1-cz0)/2,h:1.35,y:0,a0:-PI/2,a1:-PI},
carro2:{nome:'Portão do carro',ext:1,par:'carro',px:xm+.075,pz:cz1,w:(cz1-cz0)/2,h:1.35,y:0,a0:PI/2,a1:PI},
portao:{nome:'Portão',ext:1,px:xm+.075,pz:gz0,w:gz1-gz0,h:1.35,y:0,a0:-PI/2,a1:-PI}};
for(const k in PORTA){const p=PORTA[k];p.k=k;p.t=0;p.alvo=0;const x2=p.px+Math.cos(p.a0)*p.w,z2=p.pz-Math.sin(p.a0)*p.w;p.cx=(p.px+x2)/2;p.cz=(p.pz+z2)/2;
p.cx0=[Math.min(p.px,x2)-.04,p.y,Math.min(p.pz,z2)-.04,Math.max(p.px,x2)+.04,p.y+p.h,Math.max(p.pz,z2)+.04]}
// peças de uma folha: x da dobradiça, altura, espessura. mat 9 = madeira da porta
const PR='#1c1c1c',MOB=[['mCozinha','Cozinha'],['mMesa','Mesa'],['mSofa','Sofá'],['mBanheiro','Banheiro'],['mQuarto','Quarto'],['mPlanta','Vaso de planta'],['mGav','Gaveteiro da escada']];
function folha(mod,w,h){const o=[],a=(x1,x2,y1,y2,e,c,mt=2,z=0)=>o.push([x1,y1,z-e/2,x2,y2,z+e/2,c,mt]),W=null,y0=.01,alto=h>2.5,q=w-.05;let my=1.05;
const quadro=(s,e,c,mt)=>{a(0,s,y0,h,e,c,mt);a(w-s,w,y0,h,e,c,mt);a(s,w-s,y0,y0+s,e,c,mt);a(s,w-s,h-s,h,e,c,mt)};
if(mod===0)a(0,w,y0,h,.045,W,9);
if(mod===2){a(0,w,y0,h,.022,'#3a2417');const k=Math.floor(w/.065),s=w/k;for(let i=0;i<k;i++)a(i*s+.008,(i+1)*s-.004,y0,h,.05,W,9)}
if(mod===3){quadro(.05,.045,PR);a(.05,w-.05,.95,.99,.045,PR);a(.05,w-.05,y0+.05,h-.05,.012,'#2a3338',10)}
if(mod===4){a(0,w,y0,h,.036,W,9);const r=alto?4:3,ph=(h-.12)/r,pw=(w-.3)/2;for(let i=0;i<r;i++)for(let j=0;j<2;j++){const x=.1+j*(pw+.1),b=.1+i*ph;a(x,x+pw,b,b+ph-.1,.05,W,9);a(x+.035,x+pw-.035,b+.035,b+ph-.135,.062,W,9)}}
if(mod===5){quadro(.09,.045,W,9);a(.09,w-.09,1,1.09,.045,W,9);for(let y=.12;y<h-.12;y+=.055)if(y<.96||y>1.09){a(.09,w-.09,y,y+.034,.008,W,9,-.012);a(.09,w-.09,y+.024,y+.056,.008,W,9,.008)}}
if(mod===6||mod===1){quadro(.05,.05,PR);const k=5,s=(h-.1-y0-.03*(k-1))/k;for(let i=0;i<k;i++){const b=y0+.05+i*(s+.03);if(mod===1&&i===2)a(.05,w-.05,b,b+s,.012,'#33434a',10);else{a(.05,w-.05,b,b+s,.034,W,11);o[o.length-1].push(k-1-i)}if(i)a(.05,w-.05,b-.03,b,.05,PR)}
if(alto){const x=w-.14,c=.95;a(x,x+.075,c-.16,c+.16,.075,'#0c0d0f');a(x+.01,x+.065,c+.03,c+.145,.079,'#23323a');
for(let i=0;i<3;i++)for(let j=0;j<4;j++)a(x+.017+i*.016,x+.025+i*.016,c+.042+j*.025,c+.052+j*.025,.082,'#9fdcf0');
for(const f of[-1,1]){a(x+.027,x+.047,c-.075,c-.055,.03,'#0c0d0f',2,f*.05);a(x-.085,x+.05,c-.078,c-.053,.018,'#0c0d0f',2,f*.068)}return o}
const my=1.05;a(w-.047,w-.007,my-.17,my+.11,.064,'#0b0b0c');for(const f of[-1,1]){a(w-.037,w-.017,my-.01,my+.01,.03,'#0b0b0c',2,f*.045);a(w-.18,w-.015,my-.012,my+.012,.016,'#0b0b0c',2,f*.062)}a(w-.032,w-.022,my-.13,my-.1,.066,'#b9b3a4')}
else{if(alto)for(const s of[-1,1]){a(q-.05,q-.02,.75,1.75,.025,PR,2,s*.065);a(q-.045,q-.025,.8,.83,.05,PR,2,s*.04);a(q-.045,q-.025,1.67,1.7,.05,PR,2,s*.04)}
else{a(q-.045,q-.015,my-.09,my+.07,.066,PR);for(const s of[-1,1])a(q-.14,q-.02,my,my+.022,.018,PR,2,s*.062)}}
return o}
function folhaPortao(w,h){const o=[],a=(x1,x2,y1,y2,e=.045)=>o.push([x1,y1,-e/2,x2,y2,e/2,PR,2]);a(0,.04,.05,h);a(w-.04,w,.05,h);a(.04,w-.04,.05,.1);a(.04,w-.04,h-.05,h);for(let x=.07;x<w-.06;x+=.075)a(x,x+.035,.1,h-.05,.03);return o}
const batente=(w,h,c)=>[[-.0,0,-.085,.035,h,.085],[w-.035,0,-.085,w,h,.085],[.035,h-.035,-.085,w-.035,h,.085]].map(b=>c?[...b,c,2]:[...b,null,9]);

// ---------- luminárias ----------
const LAMP=[[-.3,H,-2.4,1],[1.9,H,-2.4,1],[-.3,H,-.6,1],[1.9,H,-.6,1],[3,H,2.2,1.1],[-.4,HB,1.35,.8],[-.4,HB,3,.6],[-3.2,TOP,2.1,1.7],[-.4,TOP,2.1,1.1]];
const ARAND=[[EX[0]-.0+.0,2.4,ZE-T-.12,.7],[M-T-.12,2.4,DZ[1]+.3,.6]];ARAND[0][0]=XD+T+.12;ARAND[0][2]=ZE-1.2;

// ---------- cálculo da luz (raios contra as caixas) ----------
let OC=[],NO=0,OA;
function raio(x,y,z,dx,dy,dz,mx,qq){let t0=mx;const ix=1/dx,iy=1/dy,iz=1/dz;for(let i=0;i<NO;i+=6){
let a=(OA[i]-x)*ix,b=(OA[i+3]-x)*ix,lo=a<b?a:b,hi=a<b?b:a;if(hi<0||lo>t0)continue;
a=(OA[i+1]-y)*iy;b=(OA[i+4]-y)*iy;if(a>b){const t=a;a=b;b=t}if(a>lo)lo=a;if(b<hi)hi=b;if(hi<lo||hi<0||lo>t0)continue;
a=(OA[i+2]-z)*iz;b=(OA[i+5]-z)*iz;if(a>b){const t=a;a=b;b=t}if(a>lo)lo=a;if(b<hi)hi=b;if(hi<lo||hi<0||lo>t0)continue;
if(lo<0)lo=0;t0=lo;if(qq)return lo}return t0}
const NR=28,DIR=[];for(let i=0;i<NR;i++){const u=(i+.5)/NR,r=Math.sqrt(u),f=i*2.39996+.3;DIR.push([r*Math.cos(f)+1e-5,Math.sqrt(1-u),r*Math.sin(f)+2e-5])}
const dentroDe=(x,y,z,lista,g=0)=>{for(const b of lista)if(x>b[0]+g&&x<b[3]-g&&y>b[1]+g&&y<b[4]-g&&z>b[2]+g&&z<b[5]-g)return true;return false};
// devolve [céu, aberto, lâmpada]
function luzEm(x,y,z,N){x+=N[0]*.012;y+=N[1]*.012;z+=N[2]*.012;
const u=Math.abs(N[1])>.9?[1,0,0]:[-N[2],0,N[0]],l=Math.hypot(...u);u[0]/=l;u[2]/=l;
const v=[N[1]*u[2]-N[2]*u[1],N[2]*u[0]-N[0]*u[2],N[0]*u[1]-N[1]*u[0]];let c=0,a=0;
for(const d of DIR){const dx=u[0]*d[0]+N[0]*d[1]+v[0]*d[2]||1e-6,dy=u[1]*d[0]+N[1]*d[1]+v[1]*d[2]||1e-6,dz=u[2]*d[0]+N[2]*d[1]+v[2]*d[2]||1e-6;
const t=raio(x,y,z,dx,dy,dz,30);if(t>=30){a++;c+=dy>0?1:.35}else a+=Math.min(1,.12+t/1.5)}
let k=0;for(const p of LAMP.concat(ARAND)){const dx=p[0]-x||1e-6,dy=p[1]-.06-y||1e-6,dz=p[2]-z||1e-6,d2=dx*dx+dy*dy+dz*dz,d=Math.sqrt(d2);if(d>8)continue;const co=(dx*N[0]+dy*N[1]+dz*N[2])/d;if(co<=0)continue;
if(raio(x,y,z,dx/d,dy/d,dz/d,d-.03,1)<d-.03)continue;k+=p[3]*co*(.35+.65*Math.max(0,dy/d))*2.6/(d2+.7)}
return[c/NR,a/NR,k]}

// ---------- malha ----------
const VT=13;let mv,mg; // vértices opacos e de vidro
const vert=(o,p,N,c,l,mt)=>o.push(p[0],p[1],p[2],N[0],N[1],N[2],c[0],c[1],c[2],l[0],l[1],l[2],mt);
const quad=(o,a,b,c,d,N,k,l,mt)=>{const i=[a,b,c,a,c,d],j=[0,1,2,0,2,3];i.forEach((p,q)=>vert(o,p,N,Array.isArray(k[0])?k[j[q]]:k,l[j[q]],mt))};
const FACES=[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]];
function caixa(b,cor,mt=2,o=mt===10||mt===12?mg:mv,xf){const c=Array.isArray(cor)?cor:hex(cor||'#ffffff');
for(const[ax,s]of FACES){const u=(ax+1)%3,v=(ax+2)%3,p=s>0?b[ax+3]:b[ax],N=[0,0,0];N[ax]=s;
const k=[[0,0],[1,0],[1,1],[0,1]].map(([i,j])=>{const q=[0,0,0];q[ax]=p;q[u]=i?b[u+3]:b[u];q[v]=j?b[v+3]:b[v];return q});if(s<0)k.reverse();
const cu=(b[u]+b[u+3])/2,cv=(b[v]+b[v+3])/2;let ls;const Nw=xf?xf(N,0):N;
if(o===mg)ls=[0,0,0,0].map(()=>[1,1,.5]);else{const g=q=>{const r=[...q];r[u]+=(cu-r[u])*.25;r[v]+=(cv-r[v])*.25;const w=xf?xf(r,1):r;return luzEm(w[0],w[1],w[2],Nw)};
const peq=Math.max(b[u+3]-b[u],b[v+3]-b[v])<.35;if(peq){const x=[0,0,0];x[ax]=p;x[u]=cu;x[v]=cv;const w=xf?xf(x,1):x,l=luzEm(w[0],w[1],w[2],Nw);ls=[l,l,l,l]}else ls=k.map(g)}
quad(o,k[0],k[1],k[2],k[3],N,mt===11?k.map(q=>[ax===0?.5:(q[0]-b[0])/(b[3]-b[0]),(b[8]+.01+.98*(b[4]-q[1])/(b[4]-b[1]))/5,0]):c,ls,mt)}}
// casa: todas as faces no mesmo quadriculado, sem faces escondidas nem repetidas
function*malhaCasa(){const G=[0,1,2].map(a=>{const s=[...EST.flatMap(b=>[b[a],b[a+3]])].sort((x,y)=>x-y).filter((x,i,r)=>!i||x-r[i-1]>1e-4),o=[s[0]];
for(let i=1;i<s.length;i++){const k=Math.ceil((s[i]-s[i-1])/.3);for(let j=1;j<=k;j++)o.push(s[i-1]+(s[i]-s[i-1])*j/k)}return o});
const ix=(a,x)=>{const g=G[a];let i=0;while(g[i]<x-5e-5)i++;return i},plan=new Map();let cont=0;
for(let bi=0;bi<EST.length;bi++){const b=EST[bi];for(const[ax,s]of FACES){const u=(ax+1)%3,v=(ax+2)%3,p=s>0?b[ax+3]:b[ax],N=[0,0,0];N[ax]=s;const ip=ix(ax,p),kk=ax+','+s+','+ip;let P=plan.get(kk);if(!P)plan.set(kk,P={ax,s,p:G[ax][ip],u,v,N,c:new Map()});
for(let i=ix(u,b[u]);i<ix(u,b[u+3]);i++)for(let j=ix(v,b[v]);j<ix(v,b[v+3]);j++){const id=i*1000+j;if(P.c.has(id))continue;const q=[0,0,0];q[u]=(G[u][i]+G[u][i+1])/2;q[v]=(G[v][j]+G[v][j+1])/2;q[ax]=p+s*.002;
if(dentroDe(...q,EST))continue;q[ax]=p;P.c.set(id,luzEm(q[0],q[1],q[2],N));if(++cont%250===0)yield cont}}}
for(const P of plan.values())for(const id of P.c.keys()){const i=id/1000|0,j=id%1000,cs=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
const ls=cs.map(([a,b])=>{const r=[0,0,0];let k=0;for(const d of[a*1000+b,(a-1)*1000+b,a*1000+b-1,(a-1)*1000+b-1]){const l=P.c.get(d);if(l){k++;r[0]+=l[0];r[1]+=l[1];r[2]+=l[2]}}return r.map(x=>x/k)});
const ks=cs.map(([a,b])=>{const q=[0,0,0];q[P.ax]=P.p;q[P.u]=G[P.u][a];q[P.v]=G[P.v][b];return q});if(P.s<0){ks.reverse();ls.reverse()}
quad(mv,...ks,P.N,[1,1,1],ls,0)}}

// plantas e formas soltas
let sem=7;const rnd=()=>(sem=sem*16807%2147483647)/2147483647;
const LV=[.95,.95,.25];
function tri(a,b,c,k,mt,l=LV){const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]),N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],q=Math.hypot(...N)||1;[a,b,c].forEach(p=>vert(mv,p,N.map(x=>x/q),k,l,mt))}
function bola(x,y,z,rx,ry,rz,k,na=12,nb=7){const f=(i,j)=>{const a=(i%na)/na*2*PI,b=j/nb*PI,w=1+.16*Math.sin(a*3+x*9+b*4)*Math.sin(b)+.09*Math.sin(a*7+z*5);return[x+rx*w*Math.sin(b)*Math.cos(a),y+ry*w*Math.cos(b),z+rz*w*Math.sin(b)*Math.sin(a)]};
const nr=p=>{const N=[(p[0]-x)/rx,(p[1]-y)/ry,(p[2]-z)/rz],q=Math.hypot(...N);return N.map(v=>v/q)};
for(let i=0;i<na;i++)for(let j=0;j<nb;j++){const q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)];for(const t of[[0,1,2],[0,2,3]])for(const e of t){const p=q[e],h=(p[1]-y)/ry;vert(mv,p,nr(p),k,[.55+.4*h,.7+.25*h,.2],4)}}}
function tronco(P,r0,r1,k){const nn=7;for(let i=0;i<P.length-1;i++)for(let j=0;j<nn;j++){const f=(q,s)=>{const r=r0+(r1-r0)*q/(P.length-1),a=s/nn*2*PI;return[P[q][0]+r*Math.cos(a),P[q][1],P[q][2]+r*Math.sin(a)]};const a=f(i,j),b=f(i,j+1),c=f(i+1,j+1),d=f(i+1,j);tri(a,c,b,k,5);tri(a,d,c,k,5)}}
function pinheiro(x,z,h){tronco([[x,0,z],[x,h*.4,z],[x,h*.9,z]],.14,.04,[.36,.25,.17]);const kn=8,na=14;for(let i=0;i<kn;i++){const y=h*(.16+.8*i/kn),r=h*.21*(1-i/kn)+.12,t=y+h*.17;for(let j=0;j<na;j++){const g=k=>{const a=k/na*2*PI+i*.7,w=r*(k%2?1:.74);return[x+w*Math.cos(a),y-(k%2?.12:0),z+w*Math.sin(a)]};const s=.8+.2*rnd();tri([x,t,z],g(j+1),g(j),[.17*s,.31*s,.17*s],4,[.45+.5*i/kn,.8,.15])}}}
function coqueiro(x,z,h,inc){const P=[];for(let i=0;i<=6;i++){const u=i/6;P.push([x+inc*u*u,h*u,z+inc*.3*u*u])}tronco(P,.15,.09,[.52,.44,.35]);const t=P[6];
for(let i=0;i<13;i++){const a=i/13*2*PI+rnd()*.3,s=1.9+rnd()*.5,up=.5+rnd()*.5,pt=u=>[t[0]+Math.cos(a)*s*u,t[1]+up*Math.sin(u*2.2)-1.25*u*u,t[2]+Math.sin(a)*s*u],lx=-Math.sin(a),lz=Math.cos(a);
for(let j=0;j<11;j++){const u=(j+.6)/11.5,p=pt(u),q=pt(u+.06),w=.5*Math.sin(Math.min(1,u*1.1+.12)*PI*.93)+.06;for(const s of[-1,1]){const c=.75+.35*rnd();tri(p,q,[p[0]+(q[0]-p[0])*2.6+s*lx*w,p[1]-.16-w*.35,p[2]+(q[2]-p[2])*2.6+s*lz*w],[.30*c,.45*c,.16*c],4,[.8,.9,.2])}}}
for(let i=0;i<4;i++)bola(t[0]+.14*Math.cos(i*1.6),t[1]-.12,t[2]+.14*Math.sin(i*1.6),.1,.12,.1,[.45,.42,.16],6,4)}

const VENT=[['x',XD,200,276,.3,.7],['x',XD,345,421,.3,.7],['x',XD,490,566,.3,.7],['x',M,205,300,2.5,2.9],['x',M,465,560,2.5,2.9],['x',XF,690,766,.3,.7],['x',M,604,678,2.2,2.2],['z',B,80,222,JT-.5,JT-.1],['x',Rt,620,715,JT-.6,JT-.2],['z',B,330,425,JT-.6,JT-.2],
// entrada embaixo do janelao, por baixo da escada, a 10 cm do chao (o patamar de baixo comeca a 58 cm)
['x',L,615,691,.1,.5],['x',L,762,838,.1,.5]];
let SOL=[],DUR=[],DUROK=[],TAB=[]; // colisão: paredes/degraus e coisas em que não se sobe
const mov=(b,c,mt=2,duro=true)=>{caixa(b,c,mt);if(duro)DUR.push(b)};
const mk=(x1,x2,y1,y2,z1,z2)=>[x1,y1,z1,x2,y2,z2];
function moveis(){const br='#efece6',ma='#9a6b40',ci='#8d8b86',te='#5d6a63';
// cozinha
if(E.mCozinha){mov(mk(-1.6,1,.08,.86,-3.68,-3.1),br);mov(mk(-1.62,1.02,.86,.9,-3.68,-3.07),'#3b3936');for(let x=-1.6;x<.95;x+=.52)caixa(mk(x+.505,x+.515,.1,.84,-3.099,-3.095),'#8a857c');caixa(mk(-1.6,1,.76,.775,-3.099,-3.09),'#3b3936');
mov(mk(-1.6,1,1.5,2.15,-3.68,-3.34),ma,1,false);for(let x=-1.6;x<.95;x+=.52)caixa(mk(x+.505,x+.515,1.5,2.15,-3.339,-3.335),'#4a3422');caixa(mk(-.75,-.25,.895,.905,-3.55,-3.2),'#b9bcbd');caixa(mk(-.52,-.49,.9,1.15,-3.6,-3.57),'#c5c8c9');caixa(mk(-.52,-.49,1.13,1.15,-3.6,-3.4),'#c5c8c9');
caixa(mk(.35,.9,.9,.915,-3.58,-3.18),'#111');mov(mk(1.08,1.72,.02,1.75,-3.68,-3.02),'#c9ccce');caixa(mk(1.08,1.72,1.18,1.19,-3.02,-3.015),'#777');for(const y of[.75,1.3])caixa(mk(1.12,1.14,y,y+.3,-3.0,-2.98),'#666');
}
// mesa e cadeiras
if(E.mMesa){mov(mk(-.1,1.3,.72,.76,-1.9,-1.1),ma,8);DUR.push(mk(-.1,1.3,.0,.76,-1.9,-1.1));for(const x of[-.05,1.19])for(const z of[-1.85,-1.21])caixa(mk(x,x+.06,0,.72,z,z+.06),'#2a2725');
for(const x of[.12,.72])for(const[z,s]of[[-2.32,-1],[-1.08,1]]){const zz=z+(s<0?0:.0);mov(mk(x,x+.42,.42,.46,zz,zz+.4),ma,8);const e=s<0?zz:zz+.37;caixa(mk(x,x+.42,.6,.9,e,e+.03),ma,8);for(const a of[0,.38])for(const c of[0,.36])caixa(mk(x+a,x+a+.035,0,c===(s<0?0:.36)?.9:.42,zz+c,zz+c+.035),'#2a2725')}
}
// sofá, tapete, mesinha
if(E.mSofa){caixa(mk(-.95,1.05,.0,.012,.2,1.3),'#b7a58c');mov(mk(-.85,1.1,.08,.42,1.38,2.17),te);caixa(mk(-.85,1.1,.42,.82,1.97,2.17),te);for(const x of[-.85,.94])caixa(mk(x,x+.16,.42,.6,1.38,1.98),te);for(const x of[-.67,.14])caixa(mk(x,x+.78,.42,.52,1.4,1.95),'#6c7a72');caixa(mk(-.6,-.2,.52,.86,1.84,1.95),'#b0562f');
mov(mk(-.25,.55,.3,.35,.45,.9),ma,8);for(const x of[-.2,.45])caixa(mk(x,x+.05,0,.3,.65,.7),'#2a2725');
}
// vaso de planta
if(E.mPlanta){mov(mk(2.75,3.1,0,.42,-3.45,-3.1),'#a4532f');for(let i=0;i<6;i++)bola(2.93+.17*Math.cos(i),.85+.13*i,-3.28+.17*Math.sin(i*2),.24,.2,.24,[.25,.4,.2],8,5);
}
// banheiro
if(E.mBanheiro){mov(mk(-.62,-.24,0,.4,2.98,3.5),'#f4f3f0');caixa(mk(-.64,-.22,.4,.43,2.96,3.5),'#fff');mov(mk(-.64,-.22,.4,.82,3.5,3.66),'#f4f3f0');
mov(mk(-1.12,-.78,.5,.82,3.3,3.66),ma,1);caixa(mk(-1.15,-.75,.82,.88,3.24,3.66),'#fff');caixa(mk(-1.13,-.77,1.2,1.85,3.64,3.655),'#a9bcc4');
caixa(mk(.18,.2,.02,2,2.35,3.05),'#bfd2d6',10);DUR.push(mk(.17,.21,0,2,2.35,3.05));caixa(mk(1.1,1.16,1,2.1,2.98,3.02),'#bbb');caixa(mk(.85,1.16,2.08,2.1,2.9,3.1),'#bbb');
}
// quarto
if(E.mQuarto){const q=LJ;mov(mk(-.75,1.15,q+.1,q+.3,1.15,2.6),ma,7);mov(mk(-.72,1.1,q+.3,q+.52,1.18,2.57),'#f3efe8');caixa(mk(1.1,1.16,q,q+1.05,1.1,2.65),ma,7);caixa(mk(-.74,.35,q+.33,q+.55,1.16,2.59),'#a9785a');for(const z of[1.28,1.95])caixa(mk(.62,1.05,q+.52,q+.63,z,z+.52),'#fff');
mov(mk(.75,1.15,q,q+.45,.68,1.05),ma,8);mov(mk(-1.9,-.5,q,q+1.9,.62,1.05),ma,1);for(const x of[-1.44,-.97])caixa(mk(x,x+.01,q+.05,q+1.86,1.05,1.055),'#3b2a1c')}}

// interruptores (duas teclas: luz e LED) perto de cada porta, e tomadas baixas. n = para que lado a placa olha
function eletrica(){const pl=(x,y,z,nx,nz,w,h,k)=>{const b=(u1,u2,y1,y2,d1,d2,c)=>{const q=nx?[x+nx*d1,x+nx*d2].sort((a,b)=>a-b):[x+u1,x+u2],r=nx?[z+u1,z+u2]:[z+nz*d1,z+nz*d2].sort((a,b)=>a-b);caixa(mk(q[0],q[1],y+y1,y+y2,r[0],r[1]),c)};
b(-w/2,w/2,-h/2,h/2,0,.008,'#efeeea');if(k>0){const s=(w-.02)/k;for(let i=0;i<k;i++){const a=-w/2+.01+i*s;b(a+.003,a+s-.003,-h/2+.012,h/2-.012,.008,.013,'#fbfaf7');b(a+s/2-.007,a+s/2+.007,h/2-.026,h/2-.022,.013,.0145,i?'#d9952f':'#5a5a5c')}}
else for(const u of w>.1?[-.032,.032]:[0]){b(u-.022,u+.022,-.022,.022,.008,.0095,'#dcdad4');for(const v of[-.009,0,.009])b(u+v-.0025,u+v+.0025,v?-.0025:-.0065,v?.0025:-.0015,.0095,.0102,'#2a2a2b')}};
const i=1.1,t=.3;pl(XD-T,i,.58,-1,0,.085,.12,2);pl(M+T,i,DZ[1]+.2,1,0,.085,.12,2);pl(M+T,i,SZ[1]+.14,1,0,.085,.12,2);pl(BX[1]+.16,i,C+T,0,1,.08,.12,1);pl(-1.75,LJ+i,F-T,0,-1,.085,.12,2);
pl(M+T,t,-2.7,1,0,.13,.08,0);pl(M+T,t,-.05,1,0,.13,.08,0);pl(.6,1.1,Z0+T,0,1,.13,.08,0);pl(-1.1,1.1,Z0+T,0,1,.13,.08,0);pl(2.6,t,F-T,0,-1,.13,.08,0);pl(0,t,C-T,0,-1,.13,.08,0);pl(-1,LJ+t,F-T,0,-1,.13,.08,0);pl(.7,LJ+t,F-T,0,-1,.13,.08,0)}
// gaveteiro da escada: tablado ripado na altura do 1o degrau, gavetas embaixo dos degraus e nicho de livros e cameras.
// tudo fica 20 cm acima do chao e longe da parede do janelao, para o ar das aberturas de baixo continuar passando
const GAVE=()=>({e:LJ/14,cx:L+T+LE,za:B+T+LE,zb:F-T-LE,xd:M-T-.12,p0:.2});
const GAVC=()=>{const{cx,za,zb,xd,p0,e}=GAVE(),zm=(za+zb)/2;return[mk(cx-.58,cx-.02,p0,5*e-.06,za+.01,zm),mk(cx-.58,cx-.02,p0,7*e-.06,zm,zb-.005),mk(cx+.02,xd,p0,1.66,zb+.52,zb+.54),mk(cx+.02,cx+.04,p0,1.66,zb+.02,zb+.54),mk(xd-.02,xd,p0,1.66,zb+.02,zb+.54)]};
function cilz(x,y,z0,z1,r,c,n=16){const k=hex(c),q=[[0,0,-1],[0,0,1]].map((N,i)=>luzEm(x,y,i?z1:z0,N)),P=(j,z)=>[x+r*Math.cos(j/n*2*PI),y+r*Math.sin(j/n*2*PI),z];
for(let j=0;j<n;j++){const a=P(j,z0),b=P(j+1,z0),c1=P(j+1,z1),d=P(j,z1);tri(a,b,c1,k,2,q[0]);tri(a,c1,d,k,2,q[0]);tri([x,y,z0],b,a,k,2,q[0]);tri([x,y,z1],d,c1,k,2,q[1])}}
function lente(x,y0,y1,z,r,n=14){const k=[.022,.022,.024],l=luzEm(x,y1,z,[0,1,0]);for(let j=0;j<n;j++){const P=(j,y,q=1)=>[x+r*q*Math.cos(j/n*2*PI),y,z+r*q*Math.sin(j/n*2*PI)],a=P(j,y0),b=P(j+1,y0),c=P(j+1,y1),d=P(j,y1);tri(a,c,b,k,2,l);tri(a,d,c,k,2,l);tri([x,y1,z],c,d,k,2,l);tri([x,y1+.0015,z],P(j+1,y1+.0015,.72),P(j,y1+.0015,.72),[.05,.09,.13],2,l)}}
function gaveteiro(){const{e,cx,za,zb,xd,p0}=GAVE(),mad='#80573a',pt='#1b1b1c',cl='#8f6646',zm=(za+zb)/2,led=(x1,x2,y1,y2,z1,z2)=>caixa(mk(x1,x2,y1,y2,z1,z2),'#ffd080',6);
// tablado
TAB.push(mk(cx,xd,0,e,za,zb));{const n=10,w=(zb-za)/n;for(let i=0;i<n;i++)caixa(mk(cx,xd,e-.028,e,za+i*w+.006,za+(i+1)*w-.006),mad,8)}
for(const x of[cx+.03,(cx+xd)/2,xd-.05])caixa(mk(x,x+.04,0,e-.028,za+.03,zb-.03),pt);
// gavetas embaixo do lance do meio (abrem para o tablado)
const col=(z1,z2,y1,n,ab)=>{caixa(mk(cx-.58,cx-.02,p0,y1,z1,z2),pt);const h=(y1-p0)/n;for(let i=0;i<n;i++){const o=i===ab?.3:0,a=p0+i*h+.005,b=p0+(i+1)*h-.005;caixa(mk(cx-.02+o,cx+o,a,b-.022,z1+.006,z2-.006),mad,7);caixa(mk(cx-.02+o,cx-.008+o,b-.022,b,z1+.006,z2-.006),pt);
if(o){const zi=z1+.02,zf=z2-.02,x0=cx-.02;caixa(mk(x0,x0+o,a+.01,a+.03,zi,zf),pt);caixa(mk(x0,x0+o,a+.03,b-.05,zi,zi+.015),cl,8);caixa(mk(x0,x0+o,a+.03,b-.05,zf-.015,zf),cl,8);caixa(mk(x0,x0+o,a+.03,a+.075,zi+.015,zf-.015),'#2c2d2f');
for(const[dx,dz,r]of[[.08,.1,.036],[.08,.22,.042],[.08,.35,.034],[.2,.1,.04],[.2,.22,.034]])lente(x0+dx,a+.05,a+.13,zi+dz,r);caixa(mk(x0+.15,x0+.25,a+.075,a+.14,zi+.3,zi+.42),'#141415')}}};
col(za+.012,zm-.004,5*e-.06,3,-1);col(zm+.004,zb-.012,7*e-.06,4,2);
// duas gavetinhas nos degraus de baixo
for(const[a,b,k]of[[cx+.01,cx+.27,3],[cx+.28,cx+.53,2]]){const y1=k*e-.046;caixa(mk(a,b,e+.006,y1,za-.5,za-.03),pt);caixa(mk(a+.004,b-.004,e+.01,y1-.018,za-.03,za-.01),mad,8);caixa(mk(a+.004,b-.004,y1-.018,y1,za-.03,za-.02),pt)}
// nicho embaixo do lance de cima
const n1=cx+.02,n2=xd,z0=zb+.02,z1=zb+.54,yt=1.66,pr=[p0,.66,1.16];
for(const x of[n1,n2-.02])caixa(mk(x,x+.02,p0,yt,z0,z1),pt);caixa(mk(n1,n2,p0,yt,z1-.02,z1),mad,1);caixa(mk(n1,n2,yt,yt+.025,z0,z1),mad,8);for(const y of pr)caixa(mk(n1+.02,n2-.02,y,y+.025,z0+.005,z1-.02),mad,8);
for(const y of[pr[1],pr[2],yt])led(n1+.03,n2-.03,y-.01,y-.002,z1-.05,z1-.035);led(cx+.02,xd-.02,.13,.138,zb-.012,zb-.004);
const w=n2-n1-.04,X=n1+.02;
// livros em cima
{let x=X+.03,i=0;const cs=['#e8e2d4','#2f4a55','#8a3b2a','#1f2021','#b5a998','#6b7057','#d8cbb3','#454749','#bb785c','#efebe2'];const y=pr[2]+.025;while(x<X+w*.62){const t=.022+((i*7)%5)*.006,h=.24+((i*5)%7)*.018,d=.17+((i*3)%4)*.012;caixa(mk(x,x+t,y,y+h,z1-.04-d-.06,z1-.1),cs[i%10]);x+=t+.0015;i++}
let yy=y;for(const[a,b,c]of[[.0,.24,'#1f2021'],[.01,.22,'#e8e2d4'],[.02,.23,'#8a3b2a']]){caixa(mk(X+w*.7+a,X+w*.7+b,yy,yy+.035,z0+.12,z0+.32),c);yy+=.036}}
// camera, lentes e estabilizador no meio
{const y=pr[1]+.025,x=X+.12,z=z0+.2;caixa(mk(x,x+.15,y,y+.095,z,z+.07),'#161617');caixa(mk(x+.045,x+.105,y+.095,y+.125,z+.01,z+.06),'#161617');caixa(mk(x+.115,x+.15,y,y+.1,z-.02,z+.07),'#1d1d1f');cilz(x+.07,y+.048,z-.11,z,.038,'#101011');cilz(x+.07,y+.048,z-.113,z-.109,.03,'#33506a');cilz(x+.07,y+.048,z-.05,z-.035,.0395,'#8a3b2a');
lente(X+.38,y,y+.1,z+.05,.037);lente(X+.47,y,y+.14,z+.05,.04);
const g=X+.68,zz=z+.03;for(const a of[0,1,2]){const q=a/3*2*PI+.5;barra([g,y+.03,zz],[g+.1*Math.cos(q),y+.008,zz+.1*Math.sin(q)],.007,.007,hex('#1b1b1c'))}tronco([[g,y+.02,zz],[g,y+.2,zz]],.02,.018,[.03,.03,.033]);caixa(mk(g-.03,g+.03,y+.2,y+.235,zz-.03,zz+.03),'#232325');caixa(mk(g+.02,g+.095,y+.21,y+.228,zz-.012,zz+.012),'#2c2c2f');caixa(mk(g+.08,g+.1,y+.21,y+.36,zz-.014,zz+.014),'#2c2c2f');caixa(mk(g-.02,g+.095,y+.335,y+.352,zz-.012,zz+.012),'#2c2c2f');caixa(mk(g-.055,g+.045,y+.27,y+.335,zz-.035,zz+.02),'#161617');cilz(g-.01,y+.302,zz-.1,zz-.035,.026,'#101011')}
// maletas embaixo
{const y=pr[0]+.025,mal=(a,b,h,c)=>{caixa(mk(a,b,y,y+h,z0+.04,z0+.4),c);caixa(mk(a-.004,b+.004,y+h*.62,y+h*.62+.012,z0+.036,z0+.404),'#0c0c0d');for(const u of[.22,.78])caixa(mk(a+(b-a)*u-.02,a+(b-a)*u+.02,y+h*.5,y+h*.74,z0+.028,z0+.04),'#4a4a4e');caixa(mk((a+b)/2-.06,(a+b)/2+.06,y+h*.36,y+h*.42,z0+.02,z0+.034),'#0c0c0d')};mal(X+.04,X+.5,.3,'#242527');mal(X+.55,X+w-.04,.24,'#6b6a4f')}
DUR.push(mk(cx-.58,cx,p0,.74,za,zb),mk(cx,xd,p0,1.55,z0,z1))}

// guarda-corpo: em cima, cabos de aco em pe da laje ate a viga do teto, a cada 10 cm;
// na escada, estrutura de metalon preto com vista de madeira no corrimao e cabos de aco em pe entre as barras
const GX=M-T+.05,GZ=[B+T,F-T-LE-.02],CABO='#d9dcde';
function guardaCorpo(){const a=GZ[0],b=GZ[1],q=LJ,p=.04,FE=hex(PR),AC=hex(CABO),tp=TOP-EF;
const cabo=(x,z,y0,y1)=>{const e=.0035;caixa(mk(x-e,x+e,y0,y1,z-e,z+e),CABO)};
caixa(mk(GX-.025,GX+.025,q,q+.012,a,b),PR);caixa(mk(GX-.025,GX+.025,tp-.03,tp,a,b),PR);caixa(mk(GX-p/2,GX+p/2,q,tp,b-p,b),PR);
{const k=Math.round((b-p-a)/.1);for(let i=1;i<k;i++){const z=a+(b-p-a)*i/k;cabo(GX,z,q+.012,tp-.03);for(const y of[q+.012,tp-.075])caixa(mk(GX-.008,GX+.008,y,y+.045,z-.008,z+.008),'#a9adb0')}}
const trecho=(u,v)=>{const so=(w,h)=>[w[0],w[1]+h,w[2]];barra(so(u,.09),so(v,.09),.015,.015,FE);barra(so(u,1.055),so(v,1.055),.02,.015,FE);vista(so(u,1.085),so(v,1.085),.03,.015);
const k=Math.max(2,Math.round(Math.hypot(v[0]-u[0],v[2]-u[2])/.1));for(let i=1;i<k;i++){const w=u.map((c,j)=>c+(v[j]-c)*i/k);cabo(w[0],w[2],w[1]+.1,w[1]+1.045)}};
DUR.push(mk(GX-.03,GX+.03,q,tp,a,b));
// lateral aberta da escada: três trechos inclinados, acompanhando os degraus
const x=L+T+LE-.025,z1=B+T+LE-.025,z2=F-T-LE+.025,Y=k=>k*LJ/14,A=E.mGav?[L+T+LE+.5,Y(2),z1]:[L+T+LE+.76,Y(1),z1],c1=[x,Y(5),z1],c2=[x,LJ*.66,z2],D=[GX,q,b-.02];
const poste=(px,pz,pe,topo)=>caixa(mk(px-p/2,px+p/2,pe,topo,pz-p/2,pz+p/2),PR);
if(E.corr){poste(A[0],A[2],E.mGav?Y(2):Y(1),A[1]+1.045);poste(x,z1,Y(4),c1[1]+1.045);poste(x,2.2,Y(7),(c1[1]+c2[1])/2+1.06);poste(x,z2,Y(9),c2[1]+1.045);poste(-2.74,z2,Y(11),c2[1]+(q-c2[1])*(-2.74-x)/(GX-x)+1.045);
trecho(A,c1);trecho(c1,c2);trecho(c2,D)}
// sem o corrimao, a lateral continua barrando quem anda, para nao cair da escada
DUR.push(mk(x,A[0]+.02,.2,1.95,z1-.02,z1+.02),mk(x-.02,x+.02,.52,LJ*.66+1.1,z1,z2),mk(x,GX,LJ*.65,LJ+1.1,z2-.02,z2+.02))}
// vista de madeira: a mesma da folha das portas, com o veio no comprimento
function vista(a,b,lw,lh){const c=Math.hypot(...b.map((v,i)=>v-a[i])),n=Math.max(1,Math.round(c/.9)),d=nzv(b.map((v,i)=>v-a[i])),l=nzv([-d[2],0,d[0]]),u=[l[1]*d[2]-l[2]*d[1],l[2]*d[0]-l[0]*d[2],l[0]*d[1]-l[1]*d[0]],s=u[1]<0?-1:1,P=(t,i,j)=>a.map((v,k)=>v+(b[k]-v)*t+l[k]*lw*i+u[k]*s*lh*j);
for(let g=0;g<n;g++){const t0=g/n,t1=(g+1)/n,fx=g%5;[[[1,-1],[1,1],l],[[-1,1],[-1,-1],l.map(v=>-v)],[[1,1],[-1,1],u.map(v=>v*s)],[[-1,-1],[1,-1],u.map(v=>-v*s)]].forEach(([p,q,N],f)=>{const L0=luzEm(...P((t0+t1)/2,0,0).map((v,k)=>v+N[k]*.05),N),v0=(fx+.3+f*.05)/5,v1=v0+.03;quad(mv,P(t0,...p),P(t1,...p),P(t1,...q),P(t0,...q),N,[[.03,v0,0],[.97,v0,0],[.97,v1,0],[.03,v1,0]],[L0,L0,L0,L0],11)})}
for(const[t,e]of[[0,-1],[1,1]]){const N=d.map(v=>v*e),L0=luzEm(...P(t,0,0).map((v,k)=>v+N[k]*.05),N);for(const s1 of[1,-1])quad(mv,P(t,-s1,-1),P(t,s1,-1),P(t,s1,1),P(t,-s1,1),N,[[.4,.1,0],[.42,.1,0],[.42,.11,0],[.4,.11,0]],[L0,L0,L0,L0],11)}}
// barra inclinada entre dois pontos
function barra(a,b,lw,lh,c){const d=nzv(b.map((v,i)=>v-a[i])),l=nzv([-d[2],0,d[0]]),u=[l[1]*d[2]-l[2]*d[1],l[2]*d[0]-l[0]*d[2],l[0]*d[1]-l[1]*d[0]],P=(o,i,j)=>o.map((v,k)=>v+l[k]*lw*i+u[k]*lh*j),md=a.map((v,i)=>(v+b[i])/2);
for(const[i,j,i2,j2,N]of[[1,-1,1,1,l],[-1,1,-1,-1,l.map(v=>-v)],[1,1,-1,1,u],[-1,-1,1,-1,u.map(v=>-v)]]){const L0=luzEm(...md.map((v,k)=>v+N[k]*.04),N);quad(mv,P(a,i,j),P(b,i,j),P(b,i2,j2),P(a,i2,j2),N,c,[L0,L0,L0,L0],2)}}
const nzv=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
// telhado ondulado escondido pela platibanda. o = eixo da caida ('x' ou 'z'); a agua desce de p1 (alto, h1) ate p0 (baixo, h0)
const TELHAS=['Fibrocimento','Metálica branca','Barro'],TCOR=['#7a7d7c','#cfd3d4','#7f4937'];
function agua(o,p0,p1,h0,h1,q0,q1){const c0=hex(TCOR[E.telha]),PS=.177,AM=.024,nq=Math.max(1,Math.round((q1-q0)/PS)),ns=Math.max(1,Math.round(Math.abs(p1-p0)/1.5)),sg=6,W=(p,y,q)=>o==='x'?[p,y,q]:[q,y,p],dh=(h1-h0)/(p1-p0);
const gx=Math.ceil(Math.abs(p1-p0)/.7),gz=Math.ceil((q1-q0)/.6),L2=[];for(let i=0;i<=gx;i++){L2.push([]);for(let j=0;j<=gz;j++){const p=p0+(p1-p0)*i/gx,q=q0+(q1-q0)*j/gz,w=W(p,h0+(h1-h0)*i/gx+.05,q);L2[i].push(luzEm(w[0],w[1],w[2],[0,1,0]))}}
const lz=(u,v)=>{const a=Math.min(gx-1e-6,Math.max(0,u*gx)),b=Math.min(gz-1e-6,Math.max(0,v*gz)),i=a|0,j=b|0,f=a-i,g=b-j;return[0,1,2].map(k=>(L2[i][j][k]*(1-f)+L2[i+1][j][k]*f)*(1-g)+(L2[i][j+1][k]*(1-f)+L2[i+1][j+1][k]*f)*g)};
for(let s=0;s<ns;s++){const u0=s/ns,u1=(s+1)/ns;for(let k=0;k<nq*sg;k++){const tom=.93+.14*(((Math.floor(k/(sg*5))*37+s*53)%17)/17),c=c0.map(v=>v*tom),V=[[u0,k,.016],[u1,k,0],[u1,k+1,0],[u0,k+1,.016]].map(([u,m,e])=>{const v=m/(nq*sg),fa=m/sg*2*PI,q=q0+(q1-q0)*v,p=p0+(p1-p0)*u,y=h0+(h1-h0)*u+AM*Math.cos(fa)+e,dq=-AM*2*PI/PS*Math.sin(fa),N=nzv(W(-dh,1,-dq));return{w:W(p,y,q),N,l:lz(u,v)}});
for(const i of(o==='x'?p1>p0:p1<p0)?[0,2,1,0,3,2]:[0,1,2,0,2,3])vert(mv,V[i].w,V[i].N,c,V[i].l,2)}}}
function telhado(){const rz=Rt+T,mt='#b9bdbf',z0=LT+.14,z1=B-T-.08,xa=BK+.28,xb=FX-.12,hy=x=>H+.065+.05*(x-xa);
agua('x',xa,xb,hy(xa),hy(xb),z0,z1);            // parte maior: da frente para os fundos
agua('x',FX-.28,rz,H+.10,H+.285,B-T+.07,F+T-.12); // so o trecho da entrada cai para a frente
agua('x',L-T+.17,Rt+T-.01,TOP+.095,TOP+.37,B-T+.02,F+T-.11); // segundo andar: da frente para os fundos
caixa(mk(rz,FX-.1,FS,FT-.01,z1+.01,B-T+.06),'#363535');caixa(mk(rz,rz+.14,H+.29,H+.39,B-T+.06,F+T-.1),mt); // mureta entre as duas aguas e rufo
barra([rz,hy(rz)+.05,z1+.03],[M-T,hy(M-T)+.05,z1+.03],.05,.05,hex(mt));
caixa(mk(BK+.11,BK+.27,FS+.001,FS+.015,z0,z1),mt);caixa(mk(FX-.27,FX-.11,FS+.001,FS+.02,B-T+.07,F+T-.12),mt);caixa(mk(L-T+.01,L-T+.16,TOP+.051,TOP+.065,B-T+.02,F+T-.11),mt); // calhas
DUR.push(mk(BK,FX,FS,H+.42,LT,B-T),mk(rz,FX,FS,H+.3,B-T,F+T))}
// forro solto da parede: placa de 3 cm com junta de dilatacao em toda a volta
const JD=.03,EF=.03;
function forro(x1,x2,z1,z2,y){const h=y-EF,nx=Math.ceil((x2-x1)/.3),nz=Math.ceil((z2-z1)/.3),N=[0,-1,0],P=(i,j)=>[x1+(x2-x1)*i/nx,h,z1+(z2-z1)*j/nz],l=[];
caixa([x1,h+.0008,z1,x2,y-.0005,z2],'#d9d7d2');
for(let i=0;i<=nx;i++){l.push([]);for(let j=0;j<=nz;j++){const p=P(i,j);l[i].push(luzEm(Math.min(x2-.02,Math.max(x1+.02,p[0])),h,Math.min(z2-.02,Math.max(z1+.02,p[2])),N))}}
for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)quad(mv,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),N,[1,1,1],[l[i][j],l[i+1][j],l[i+1][j+1],l[i][j+1]],0)}
function forros(){const g=JD;forro(M+T+g,XD-T-g,Z0+T+g,B-T-g,H);forro(Rt+T+g,XD-T-g,B-T-g,ZE+T+g,H);forro(Rt+T+g,XF-T-g,ZE+T+g,F-T-g,H);forro(L+T+g,Rt-T-g,B+T+g,F-T-g,TOP)}
function luzInd(){const c='#ffd080',s=(x1,x2,y1,y2,z1,z2)=>caixa(mk(x1,x2,y1,y2,z1,z2),c,6);
for(const[a,b,x,z,nx,nz,y,q]of[...IA,...IB]){if(!(q?E.indL:E.indF))continue;const e=q?.004:.006,g=q?.022:.024,X=[a+nx*e,a+nx*g,x+nx*e,x+nx*g],Z=[b+nz*e,b+nz*g,z+nz*e,z+nz*g];s(Math.min(...X),Math.max(...X),y-.014,y-.004,Math.min(...Z),Math.max(...Z))}
if(E.indV)for(const[o,p,l,a,b,y0,y1]of IV){const e=.014,B2=(u0,u1,v0,v1)=>{const w=[p,p+l*.012].sort((x,y)=>x-y);o==='x'?s(w[0],w[1],v0,v1,u0,u1):s(u0,u1,v0,v1,w[0],w[1])};B2(a-e,a,y0-e,y1+e);B2(b,b+e,y0-e,y1+e);B2(a,b,y0-e,y0);B2(a,b,y1,y1+e)}
if(E.indE)for(const[a,b,x,z,,,y]of IE)s(a-.008,Math.max(x,a)+.008,y-.008,y-.0005,b-.008,z+.008)}
function fitaLed(){for(const[a,b,c,d,nx,nz,FB]of LEDS){const e=.02,g=.045,x=[a+nx*e,a+nx*g,c+nx*e,c+nx*g],z=[b+nz*e,b+nz*g,d+nz*e,d+nz*g];caixa([Math.min(...x),FB-.02,Math.min(...z),Math.max(...x),FB-.003,Math.max(...z)],'#ffe2b8',6)}}
// caminhos do ar (metros): entra embaixo, esquenta, sobe e sai no alto
const CAM=[[[XD+1.7,.45,n(238)],[XD,.5,n(238)],[2,.5,n(238)],[.6,1,-3],[-.8,2.1,n(250)],[M,2.7,n(252)],[M-1.5,2.8,n(252)]],
[[XD+1.7,.45,n(383)],[XD,.5,n(383)],[1.8,.5,-1.4],[.3,1.1,-.9],[-1,2.2,-.3],[M,2.7,n(512)],[M-1.5,2.8,n(512)]],
[[XD+1.7,.45,n(528)],[XD,.5,n(528)],[1.8,.55,0],[.2,1.2,-.2],[-1,2.2,-.15],[M,2.7,n(520)],[M-1.5,2.85,n(520)]],
[[XF+1.5,.45,n(728)],[XF,.5,n(728)],[2.8,.5,1.6],[2,.7,-.1],[.4,1.3,-.5],[-1,2.2,-.2],[M,2.7,n(505)],[M-1.5,2.85,n(505)]],
[[L-1.6,.25,n(653)],[L,.3,n(653)],[-3.1,.35,1.45],[-2.85,1.4,1.6],[-3.1,2.5,1.6],[-3.5,3.6,1.3],[m(151),4.15,B],[m(151),4.3,B-1.6]],
[[L-1.6,.25,n(653)],[L,.3,n(653)],[-3.05,.35,1.5],[-2.8,1.4,1.65],[-2.85,2.4,1.8],[-2.5,3.1,2.2],[-1,3.3,2.4],[.3,3.7,1.8],[Rt,4.05,n(667)],[Rt+1.6,4.2,n(667)]],
[[L-1.6,.25,n(800)],[L,.3,n(800)],[-3.05,.4,2.1],[-2.8,1.4,1.9],[-2.8,2.4,2.1],[-2.2,3.2,2.4],[-1.3,3.6,1.8],[m(377),4.05,B],[m(377),4.2,B-1.5]],
[[-1.57,.05,1.5],[-1.57,.05,C],[-1.3,.4,2.9],[-.2,1.4,3.1],[Rt-.2,1.9,n(824)],[Rt+T+.05,1.95,n(824)],[Rt+T+.05,3.2,n(824)],[Rt+T+.05,4.03,n(824)],[Rt+1.2,4.2,n(824)]]];
const VER=[['Sala, embaixo','3 de 80 × 40 cm',[.5,-1.4,0,-PI/2,-.12]],['Sala, em cima','2 de 1,00 m × 40 cm',[1.6,-1.4,0,PI/2,.12]],['Entrada, embaixo','80 × 40 cm',[2.2,2.1,0,-PI/2,-.2]],['Embaixo do janelão','2 de 80 × 40 cm, por baixo da escada, a 10 cm do chão',[-2.35,2.3,0,PI/2,-.5]],['Topo da escada','1,50 m × 40 cm',[-3.7,3.2,9*LJ/14,-.1,.42]],['Quarto de cima','2 de 1,00 m × 40 cm',[-1.2,3,LJ,-.9,.2]],['Banheiro','exaustor, cano de 100 mm',[-.7,2.95,0,-PI/2-.1,.12]]];
function externo(){const mu='#363535',cp='#2b2a2a',ci='#b5b0a6';
const br2='#f3f1ec',dup=(x1,x2,y0,y1,z1,z2,o)=>{const p=[[x1,z1,x2,z2],[x1,z1,x2,z2]],i=o[1]==='x'?0:1,md=(p[0][i]+p[0][i+2])/2,d=o[0]==='+'?1:0;p[0][d?i:i+2]=md;p[1][d?i+2:i]=md;[br2,mu].forEach((c,k)=>caixa(mk(p[k][0],p[k][2],y0,y1,p[k][1],p[k][3]),c,k?13:5))};
// o = lado de dentro do terreno
const muro=(a,b,c,d,o,s=.03,t=.03)=>{dup(a,b,0,1.2,c,d,o);DUR.push(mk(a,b,0,1.2,c,d));caixa(mk(a-s,b+t,1.2,1.25,c-.03,d+.03),cp,13)};
muro(xm,xRua,cz1+.18,gz0-.18,'-x');for(const[a,b]of[[zDiv2,cz0],[cz1,cz1+.18]]){dup(xm-.03,xRua+.03,0,1.45,a,b,'-x');DUR.push(mk(xm-.03,xRua+.03,0,1.45,a,b));caixa(mk(xm-.06,xRua+.06,1.45,1.5,a-.03,b+.03),cp,13)}muro(xm,xRua,gz1+.18,zDiv,'-x');for(const z of[gz0-.09,gz1+.09]){dup(xm-.03,xRua+.03,0,1.45,z-.09,z+.09,'-x');DUR.push(mk(xm-.03,xRua+.03,0,1.45,z-.09,z+.09));caixa(mk(xm-.06,xRua+.06,1.45,1.5,z-.12,z+.12),cp,13)}
muro(xFundo,xm,zDiv2,zDiv2+.15,'+z');muro(FX,xm,zDiv-.15,zDiv,'-z',0);muro(xFundo,L-T-MQ2,zDiv-.15,zDiv,'-z',.03,0);muro(xFundo,xFundo+.15,zDiv2+.15,zDiv-.15,'+x');
for(const z of[zDiv2,zDiv])caixa(mk(xm,xRua+.002,0,1.2,z-.004,z+.004),mu,13);caixa(mk(xFundo-.004,xFundo+.002,0,1.2,zDiv2,zDiv),mu,13);
caixa(mk(xm-.034,xRua+.034,0,1.45,zDiv2-.008,zDiv2+.02),mu,13);caixa(mk(xRua+.028,xRua+.034,0,1.45,zDiv2-.008,cz0),mu,13);
// calçada, rua, caminho
caixa(mk(xRua,xRua+1.6,-.05,.01,-60,60),ci,5);caixa(mk(xRua+1.6,xRua+1.75,-.1,.01,-60,60),'#d8d4ca',5);caixa(mk(xRua+1.75,xRua+8.5,-.12,-.09,-60,60),'#4a4a4c',5);caixa(mk(xRua+8.5,xRua+10.2,-.1,.01,-60,60),ci,5);
const pe='#a89f91';for(let i=0;i<4;i++){const x=xm-.2-(i+1)*.62;caixa(mk(x,x+.5,-.05,.004,gz0+.02,gz1-.02),pe,5)}caixa(mk(EX[0],EX[1]+.1,-.05,.006,ZE-1.25,ZE-T),pe,5);
caixa(mk(M-T-1.4,M-T,-.05,.006,DZ[0]-.3,DZ[1]+.3),pe,5);
// arandelas
for(const[a,b]of[[mk(XD+T,XD+T+.07,2.28,2.52,ZE-1.25,ZE-1.15),0],[mk(M-T-.07,M-T,2.28,2.52,DZ[1]+.25,DZ[1]+.35),0]]){caixa(a,'#222');const c=[...a];c[1]=2.31;c[4]=2.49;c[0]-=.004;c[3]+=.004;caixa(c,'#ffe9c4',6)}
if(E.jardim){// cerca viva na frente e canteiro
const vd=()=>{const s=.85+.3*rnd();return[.24*s,.37*s,.16*s]};
for(let z=cz1+.5;z<gz0-.4;z+=.42)bola(xm-.42,.62,z,.36,.68+.08*rnd(),.36,vd());for(let z=gz1+.5;z<zDiv-.3;z+=.42)bola(xm-.42,.62,z,.36,.68+.08*rnd(),.36,vd());
DUR.push(mk(xm-.75,xm,0,1.3,cz1+.3,gz0-.3),mk(xm-.75,xm,0,1.3,gz1+.35,zDiv));
for(let i=0;i<6;i++){const z=Z0+.3+i*.42;bola(XD+T+.45,.28,z,.3,.34,.28,vd(),9,5);if(i%2)for(let j=0;j<4;j++)bola(XD+T+.45+.2*Math.cos(j*2),.6,z+.2*Math.sin(j*2),.05,.05,.05,[.85,.45+.1*j,.3],5,3)}
DUR.push(mk(XD+T,XD+T+.75,0,.6,Z0,Z0+2.6));
// árvore da frente, 3 pinheiros e coqueiros nos fundos
tronco([[-4,0,-4.9],[-3.95,1.2,-4.9],[-3.85,2.3,-4.85]],.11,.06,[.4,.3,.22]);for(const[x,y,z,r]of[[-3.9,2.9,-4.9,.95],[-3.4,2.5,-4.5,.7],[-4.4,2.6,-5.2,.75],[-3.8,3.5,-4.8,.7],[-4.2,2.6,-4.4,.65]])bola(x,y,z,r,r*.8,r,vd(),14,8);
pinheiro(-9.5,-4.4,6.2);pinheiro(-13.2,1.8,7);pinheiro(-16,-3.6,6.4);coqueiro(-11.6,2.5,5.4,-.6);coqueiro(-12.2,-1.4,6.1,-.5);coqueiro(-15.6,.9,5.6,-.5);coqueiro(-12.6,-4.9,5.8,.5);
DUR.push(...[[-4,-4.9],[-9.5,-4.4],[-13.2,1.8],[-16,-3.6],[-11.6,2.5],[-12.2,-1.4],[-15.6,.9],[-12.6,-4.9]].map(([x,z])=>mk(x-.15,x+.15,0,2,z-.15,z+.15)));}
// gramado: miolo com sombra calculada, resto liso
const g=[.37,.43,.25],P=(x,z)=>[x,-.03,z],N=[0,1,0],xs=[],zs=[];for(let x=xFundo;x<xRua;x+=.5)xs.push(x);xs.push(xRua);for(let z=zDiv2;z<zDiv;z+=.5)zs.push(z);zs.push(zDiv);
const lz=xs.map(x=>zs.map(z=>dentroDe(x,.05,z,EST)?[.1,.3,0]:luzEm(x,-.02,z,N)));
for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++)quad(mv,P(xs[i],zs[j]),P(xs[i],zs[j+1]),P(xs[i+1],zs[j+1]),P(xs[i+1],zs[j]),N,g,[lz[i][j],lz[i][j+1],lz[i+1][j+1],lz[i+1][j]],3);
const u=[1,1,0],l4=[u,u,u,u],R=140,pl=(a,b,c,d)=>quad(mv,P(a,c),P(a,d),P(b,d),P(b,c),N,g,l4,3);pl(-R,xFundo,-R,R);pl(xFundo,xRua,-R,zDiv2);pl(xFundo,xRua,zDiv,R);pl(xRua+10.2,R,-R,R)}

function*monta(){mv=[];mg=[];DUR=[];sem=7;OC=[...EST,...DEG.map(d=>d.slice(0,6)),...Object.values(PORTA).filter(p=>!p.ext).map(p=>p.cx0)];
if(E.mCozinha)OC.push(mk(-1.6,1,.08,.9,-3.68,-3.1),mk(-1.6,1,1.5,2.15,-3.68,-3.34),mk(1.08,1.72,0,1.75,-3.68,-3.02));
if(E.mMesa)OC.push(mk(-.1,1.3,.72,.76,-1.9,-1.1));if(E.mSofa)OC.push(mk(-.85,1.1,.08,.82,1.38,2.17),mk(-.25,.55,.3,.35,.45,.9));if(E.mPlanta)OC.push(mk(2.75,3.1,0,.42,-3.45,-3.1));
if(E.mQuarto)OC.push(mk(-.75,1.15,LJ+.1,LJ+.52,1.15,2.6),mk(-1.9,-.5,LJ,LJ+1.9,.62,1.05));
if(E.mGav)OC.push(...GAVC());OA=new Float64Array(OC.flat());NO=OA.length;
yield*malhaCasa();
for(const d of DEG)caixa(d,d[6]===5?'#a3a19c':'#80573a',d[6]); // patamares de concreto, degraus de madeira
for(const l of LAMP){const y=l[1]-(l[1]===HB?0:.028);caixa(mk(l[0]-.16,l[0]+.16,y-.03,y-.001,l[2]-.16,l[2]+.16),'#fff4dc',6)}
// vidro entre a sala e o quarto de cima: da laje ao forro, do fim da porta do banheiro ate a coluna
yield 0;
if(E.ventA){const FE='#121214',LA=E.ventF?'#2e2e32':'#47474d';for(const[o,c,a,b,y0,y1]of VENT){if(y1-y0<.1)continue;const f=o==='x'?n:m,p=f(a),q=f(b),t=T+.012,bx=(a,b,y0,y1,e,c0)=>caixa(o==='x'?mk(c-e,c+e,y0,y1,a,b):mk(a,b,y0,y1,c-e,c+e),c0);bx(p,q,y0,y1,t-.008,'#040404');bx(p,q,y0,y0+.03,t+.012,FE);bx(p,q,y1-.03,y1,t+.012,FE);bx(p,p+.03,y0+.03,y1-.03,t+.012,FE);bx(q-.03,q,y0+.03,y1-.03,t+.012,FE);
const k=6,d=(y1-y0-.06)/k;for(let i=0;i<k;i++)bx(p+.03,q-.03,y0+.03+i*d+(E.ventF?.002:.012),y0+.03+(i+1)*d-(E.ventF?.002:.022),t+.004,LA)}
for(const s of[-1,1])caixa(mk(Rt+(s<0?-T-.02:T),Rt+(s<0?-T:T+.02),1.8,2.0,n(812),n(836)),'#f4f3f0');
const cz=n(824);caixa(mk(Rt+T,Rt+T+.11,1.85,H,cz-.055,cz+.055),'#e9e4da');caixa(mk(Rt+T,Rt+T+.11,H+.04,4.0,cz-.055,cz+.055),'#c9ccce');caixa(mk(Rt+T-.0,Rt+T+.2,4.06,4.09,cz-.12,cz+.12),'#c9ccce');caixa(mk(Rt+T+.05,Rt+T+.06,4,4.06,cz-.005,cz+.005),'#c9ccce')}
if(E.guarda)guardaCorpo();forros();telhado();if(E.led)fitaLed();luzInd();moveis();eletrica();TAB=[];if(E.mGav)gaveteiro();yield 0;externo();
// por ultimo, para cobrir os outros vidros que ficam atras
caixa(mk(L-.03,L+.03,LJ,JT,(B+F)/2-.02,(B+F)/2+.02),'#1d1d1d');caixa(mk(L-.006,L+.006,LJ,JT,B+.15,F-.15),'#15181a',12);caixa(mk(BX[1],Rt-T,LJ,H,B-.005,B+.005),'#15181a',12);
caixa(mk(Rt-.005,Rt+.005,LJ,H,B+T,F-T-1),'#15181a',12); // fumê inteiro, sem moldura
}

// ---------- WebGL ----------
const cv=$('tela'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
const falha=t=>{$('cmsg').textContent=t;$('cbar').parentNode.hidden=true};
if(!gl)falha('Este aparelho não abriu o 3D. Atualize o navegador ou abra no Chrome.');else{
const f=v=>v.toFixed(4),reg=(a,b,c,d,y)=>`(q.x>${f(a)}&&q.x<${f(b)}&&q.z>${f(c)}&&q.z<${f(d)}&&q.y<${f(y)})`;
const DEN=[reg(M,XD,Z0,ZE,H+.05),reg(Rt,XF,ZE,F,H+.05),reg(L,Rt,B,F,TOP+.05)].join('||');
const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 nn;layout(location=2)in vec3 c;layout(location=3)in vec3 l;layout(location=4)in float mt;
uniform mat4 uV,uM,uS;out vec3 vP,vN,vC,vL,vO;flat out int vT;out vec4 vS;
void main(){vec4 w=uM*vec4(p,1.);vP=w.xyz;vO=p;vN=mat3(uM)*nn;vC=c;vL=l;vT=int(mt+.5);vS=uS*vec4(w.xyz+vN*.03,1.);gl_Position=uV*w;}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
in vec3 vP,vN,vC,vL,vO;flat in int vT;in vec4 vS;out vec4 o;
uniform sampler2DShadow uSh;uniform sampler2D uFoto;uniform int uNat;uniform vec4 uLz;uniform vec3 uLf;uniform vec3 uSun,uSunC,uSky,uHor,uAmb,uLamp0,uWall,uOutC,uFac,uMur,uTl,uTf,uTi,uIndC,uInd,uLedC,uWood,uEye;uniform float uCut,uBoost,uOn,uFog,uLed;uniform int uOut,uFl,uGr;uniform float uVi;
float quadroLed(float u,float w,vec4 q){if(w<-.02||uVi<=0.)return 0.;vec2 p=vec2(u,vP.y),o=max(max(q.xz-p,p-q.yw),vec2(0.));float d=length(o),fd=mix(1.,smoothstep(0.,.8,w),smoothstep(0.,.4,o.x));if(d==0.){vec2 m=min(p-q.xz,q.yw-p);d=min(m.x,m.y);}d=length(vec2(d,w));return fd*uVi*.34/(d*1.9+.11)*exp(-d*1.5);}

float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float ln(float d,float w,float a){return 1.-smoothstep(w-a,w+a,d);}
vec3 wood(vec3 b,float g,float l);
vec3 chapa(vec2 w){vec3 a=uFac*(.94+.12*ns(vP.xz*.7+vP.y));float D=distance(uEye,vP),f=.0008+D*.0011;
if(vN.y<-.5){bool la=vP.y>4.?vP.z<${f(B-T)}:vP.z<${f(Z0-T)};float c=la?vP.z:vP.x,lg=1.-smoothstep(.012,.04,fwidth(c)),k=floor(c/.085),e=fract(c/.085)*.085;a=wood(vec3(.33,.165,.075)*(.98+(.4*h(vec2(k,3.))-.2)*lg),c+k,la?vP.x:vP.z);a=mix(a*.84,mix(a,vec3(.012),ln(min(e,.085-e),.007,f)),lg);}
else if(abs(vN.y)<.5){float e=fract(w.x/1.25+.3)*1.25;a=mix(a,a*.15,ln(min(e,1.25-e),.004,f)*.9);float t=min(abs(vP.y-${f(FT-.05)}),abs(vP.y-${f(FT2-.05)}));a=mix(a,a*.15,ln(t,.004,f)*.9);}return a;}
vec3 wood(vec3 b,float g,float l){float a=fb(vec2(g*22.,l*1.3)),r=sin(g*95.+fb(vec2(g*5.,l*.8))*11.)*.5+.5;return b*(.72+.38*a+.14*r);}
void main(){
bool casa=vT==0||vT==1||vT==2||vT==6||vT==7||vT==8||vT==9||vT==10||vT==11||vT==12;
#ifdef CORTE
if(casa&&vP.y>uCut&&vP.x<${f(XF+.8)}&&vP.x>${f(L-.8)}&&vP.z>${f(Z0-.8)})discard;
#endif
vec3 N=normalize(vN),V=normalize(uEye-vP);
if(!casa&&uCut<5.5&&vP.y<.05&&vP.z>${f(Z0-T)}&&vP.z<${f(F+T)}&&vP.x>${f(L-T)}&&vP.x<${f(XF+T)}&&(vP.x>${f(M-T)}||vP.z>${f(B-T)})&&(vP.x<${f(XD+T)}||vP.z>${f(ZE-T)})){o=vec4(.17,.12,.09,1.);return;}
if(!gl_FrontFacing){if(vT==0&&uCut<5.5){o=vec4(.17,.12,.09,1.);return;}N=-N;}
float D=distance(uEye,vP),det=1.-smoothstep(5.,16.,D);vec3 A=lin(vC),q=vP+vN*.2,zz=vP+vN*.1;
bool zAlto=(zz.x<${f(M)}&&zz.z>${f(B)})||(zz.x<${f(Rt)}&&zz.z>${f(B)}&&zz.y>${f(HB+.08)}),zBa=!zAlto&&zz.x<${f(Rt)}&&zz.z>${f(C)};float zq=smoothstep(${f(M-.7)},${f(M+.7)},vP.x);
float zL=zBa?uLz.y:zAlto?min(1.,mix(uLz.z+uLz.w*.3,uLz.w+uLz.z*.2,zq)):uLz.x,zF=zAlto?min(1.,mix(uLf.y+uLf.z*.25,uLf.z+uLf.y*.15,zq)):uLf.x;vec3 uLamp=uLamp0*mix(.04,1.,zL);
vec2 fw=vec2(.0008+D*.0011);float em=0.,al=1.,sp=0.;
if(vT==0){float u=abs(vN.x)>.5?vP.z:vP.x,y=vP.y;vec2 w=vec2(u,y);
if(!(${DEN})){
if(vP.y>${f(FT2-.02)}||(vN.y<.5&&vP.y>${f(F2-.002)}))A=chapa(w);
else if((vN.y<.5||vP.y>${f(FT-.01)})&&vP.y>2.945&&vP.y<${f(FT+.005)}&&((vP.y>${f(H+.045)}&&(vP.x>${f(FX-.101)}||vP.z<${f(LT+.101)}||(vP.x<${f(BK+.101)}&&vP.x>${f(BK-.01)}&&vP.z<${f(B-.085)})||(vP.z>${f(F-.03)}&&vP.x>${f(Rt+.085)})))||vP.x>${f(XF+.085)}||vP.z<${f(Z0-.085)}||(vP.x<${f(M-.085)}&&vP.z<${f(B-.085)})||(vP.x>${f(XD+.085)}&&vP.z<${f(ZE-.085)})))A=chapa(w);
else if(vP.z>${f(DM-.05)}&&((vP.x>${f(XF+T+.001)}&&y<${f(FB)})||(vP.x<${f(L-T-.001)}&&y<${f(F2)})||(vP.x>${f(Rt+T+.001)}&&vP.x<${f(Rt+T+MQ2+.02)}&&y>${f(FT-.1)}&&y<${f(F2)})||(vN.z>.5&&vP.z>${f(F+T-.003)}))){// lado do muro: alvenaria emassada, igual ao muro, que chega no tom da faixa la em cima
vec2 g=vec2(vP.x+vP.z,y);float tp=vP.x>${f(Rt+T)}&&y<${f(H+.05)}?${f(FB)}:${f(F2)};A=mix(lin(vec3(.212,.208,.208))*uMur*(.82+.3*fb(g*3.))*(1.+(ns(g*45.)-.5)*.16*det),uFac*(.94+.12*ns(vP.xz*.7+y)),uGr==1?smoothstep(tp-.9,tp-.05,y):1.)/mix(.78,1.,smoothstep(0.,.5,y));}
else if(abs(vN.y)>.5)A=vec3(.27,.26,.24)*(.8+.3*fb(vP.xz*2.));
else if(uOut==0){float r=floor(y/.3),uu=u/.6+mod(r,2.)*.5,k=h(vec2(floor(uu),r)),k2=h(vec2(floor(uu),r)+17.);vec2 e=vec2(fract(uu)*.6,fract(y/.3)*.3);float d=min(min(e.x,.6-e.x),min(e.y,.3-e.y));
A=mix(vec3(.30,.245,.18),vec3(.47,.40,.30),k);A=mix(A,vec3(.29,.275,.25),k2*.5);A*=.72+.5*fb(w*vec2(7.,11.)+k*30.);A*=1.-.09*(ns(w*70.)-.5)*det*4.*.5;A=mix(A,vec3(.12,.11,.10),ln(d,.005,fw.x+.001)*.85);}
else if(uOut==3){float r=floor(y/.07),uu=u/.24+mod(r,2.)*.5,k=h(vec2(floor(uu),r));vec2 e=vec2(fract(uu)*.24,fract(y/.07)*.07);float d=min(min(e.x,.24-e.x),min(e.y,.07-e.y));A=mix(vec3(.30,.10,.05),vec3(.46,.18,.09),k)*(.85+.3*ns(w*30.));A=mix(A,vec3(.48,.44,.38),ln(d,.005,fw.x+.001)*.8*smoothstep(26.,6.,D)+.0);}
else A=(uOut==1?vec3(.76,.70,.60):uOut==2?vec3(.045,.043,.042):lin(uOutC))*(.92+.14*fb(w*1.6))*(1.+(ns(w*60.)-.5)*.1*det);
A*=mix(.78,1.,smoothstep(0.,.5,y));}
else if(vN.y<-.5){A=vec3(1.46,1.50,1.56);if((abs(vP.y-${f(H)})<.004&&abs(vP.z-${f(B)})>${f(T)}&&abs(vP.x-${f(Rt)})>${f(T)})||vP.y>${f(TOP-.004)})A=vec3(.05,.048,.045);}
else if(vN.y>.5){vec2 g=vP.xz;if(uFl==0){vec2 e=fract(g/.8)*.8;e=min(e,.8-e);A=vec3(.72,.64,.52)*(.93+.12*fb(g*2.2+floor(g/.8)*3.));A=mix(A,vec3(.42,.37,.30),ln(min(e.x,e.y),.0018,fw.x)*.7);sp=.10;}
else if(uFl==3){vec2 e=fract(g/.8)*.8;e=min(e,.8-e);A=vec3(.262,.272,.292)*(.90+.18*fb(g*1.9+floor(g/.8)*3.));A=mix(A,vec3(.17,.175,.18),ln(min(e.x,e.y),.0018,fw.x)*.8);sp=.10;}
else if(uFl==1){float r=floor(g.y/.16),x=g.x+h(vec2(r,3.))*1.2,b=floor(x/1.2),k=h(vec2(r,b));A=wood(vec3(.36,.19,.09)*(.75+.5*k),g.y+k*3.,x*.8);vec2 e=vec2(fract(x/1.2)*1.2,fract(g.y/.16)*.16);A=mix(A,vec3(.08,.04,.02),ln(min(min(e.x,1.2-e.x),min(e.y,.16-e.y)),.0015,fw.x)*.8);sp=.07;}
else{A=vec3(.40,.39,.37)*(.7+.55*fb(g*1.4))*(.94+.12*fb(g*9.));sp=.10;}}
else{A=lin(uWall)*(.965+.06*fb(w*1.3))*(1.+(ns(w*48.)-.5)*.045*det);if((y>${f(H-.03)}&&y<${f(H+.001)}&&!(q.x<${f(Rt)}&&q.z>${f(B)}))||y>${f(TOP-.03)})A=vec3(.05,.048,.045);
if(y<.07||(y>${f(LJ)}&&y<${f(LJ+.07)}&&vP.x<${f(Rt)}&&vP.z>${f(B)}&&vP.x>${f(M)}))A*=.62;}}
else if(vT==1)A=wood(A,vO.x+vO.z,vO.y);else if(vT==7)A=wood(A,vO.z+vO.y,vO.x);else if(vT==8)A=wood(A,vO.x+vO.y,vO.z);
else if(vT==9)A=wood(lin(uWood),vO.x+vO.z,vO.y)*(uWood.r>.85?1.:1.05);
else if(vT==11){A=texture(uFoto,vC.xy).rgb;A=mix(vec3(dot(A,vec3(.3,.6,.1))),A,.8)*vec3(.56,.58,.72);if(uNat==0)A=lin(uWood)*(.25+.75*dot(A,vec3(.3,.6,.1))/0.150);}
else if(vT==3){float a=fb(vP.xz*.35),b=fb(vP.xz*3.),c=ns(vP.xz*vec2(55.,48.));A*=(.6+.6*a)*(.75+.4*b)*(1.+(c-.5)*.7*(1.-smoothstep(3.,14.,D)));A=mix(A,A*vec3(1.25,1.1,.8),b*.5);}
else if(vT==4)A*=.62+.75*ns(vP.xz*9.+vP.y*7.)*(.6+.8*ns(vec2(vP.x-vP.z,vP.y)*24.)*1.);
else if(vT==5||vT==13){if(vT==13)A*=uMur;vec2 g=abs(vN.y)>.5?vP.xz:vec2(vP.x+vP.z,vP.y);A*=(.82+.3*fb(g*3.))*(1.+(ns(g*45.)-.5)*.16*det);}
else if(vT==6){em=uOn;A=vec3(.8);}
float nl=dot(N,uSun),s=0.;if(nl>0.){vec3 c=vS.xyz/vS.w*.5+.5;if(c.x<.001||c.x>.999||c.y<.001||c.y>.999)s=1.;else{float b=.0009;for(int i=0;i<2;i++)for(int j=0;j<2;j++)s+=texture(uSh,vec3(c.xy+(vec2(i,j)-.5)*.0009,c.z-b));s*=.25;}s*=nl;}
float ao=vL.y*vL.y*.55+vL.y*.45;
vec3 E=uSunC*s+mix(uHor,uSky,.5+.5*N.y)*vL.x+uAmb*ao+uLamp*(vL.z+ao*.32*(1.-min(1.,vL.x*3.)))+vec3(uBoost)*ao*(.75+.25*N.y);
if(vT==4)E+=uSunC*.18*max(0.,-nl)+uSunC*.04;
if(uLed>0.&&vP.y<${f(F2+.006)}&&!(${DEN})){vec4 sg[9]=vec4[9](${LEDS.map(l=>`vec4(${l.slice(0,4).map(v=>v.toFixed(3)).join()})`).join()}),sn[9]=vec4[9](${LEDS.map(l=>`vec4(${l.slice(4).map(v=>v.toFixed(2)).join()})`).join()});float t=0.;
for(int i=0;i<9;i++){vec4 n=sn[i];if(vP.y>n.z+.006||vP.y<n.w)continue;vec2 a=sg[i].xy,b=sg[i].zw,e=b-a;if(dot(vP.xz-a,n.xy)<-.02)continue;float k=clamp(dot(vP.xz-a,e)/dot(e,e),0.,1.);vec3 c=vec3(a+e*k+n.xy*.035,0.).xzy;c.y=n.z-.01;vec3 l=c-vP;float d=length(l);t+=(.22+max(0.,dot(N,l/max(d,.001))))/(d*1.7+.16)*exp(-d*.42);}
E+=uLedC*t*uLed;}
if(!(${DEN}))E+=uIndC*uLf.y*quadroLed(vP.z,${f(L-T)}-vP.x,vec4(${IV[3].slice(3).map(v=>v.toFixed(3)).join()}));
if(uInd.x+uInd.y+uInd.z+uVi>0.&&(${DEN})){vec3 z=vP+vN*.1;bool es=z.x<${f(M)}&&z.z>${f(B)},ci=es||(z.x<${f(Rt)}&&z.z>${f(B)}&&z.y>${f(HB+.08)}),ba=!ci&&z.x<${f(Rt)}&&z.z>${f(C)};
if(!ba){vec4 sg[13]=vec4[13](${[...IA,...IB].map(l=>`vec4(${l.slice(0,4).map(v=>v.toFixed(3)).join()})`).join()}),sn[13]=vec4[13](${[...IA,...IB].map(l=>`vec4(${l.slice(4).map(v=>v.toFixed(3)).join()})`).join()});float t=0.;if(!ci){t+=quadroLed(vP.x,${f(B-T)}-vP.z,vec4(${IV[0].slice(3).map(v=>v.toFixed(3)).join()}))+quadroLed(vP.z,vP.x-(${f(Rt+T)}),vec4(${IV[1].slice(3).map(v=>v.toFixed(3)).join()}));}else if(es)t+=quadroLed(vP.z,vP.x-(${f(L+T)}),vec4(${IV[2].slice(3).map(v=>v.toFixed(3)).join()}));
for(int i=ci?${IA.length}:0;i<(ci?13:${IA.length});i++){vec4 n=sn[i];vec2 a=sg[i].xy,b=sg[i].zw,e=b-a;if(vP.y>n.z+.004||dot(vP.xz-a,n.xy)<-.02)continue;float k0=dot(vP.xz-a,e)/dot(e,e),k=clamp(k0,0.,1.),hp=dot(vP.xz-a,n.xy),fd=mix(1.,smoothstep(0.,.9,hp),smoothstep(0.,.4,abs(k0-k)*length(e)));if(n.w>.5&&vP.x>${f(Rt+T-.01)}&&vP.z>${f(B-T-.01)})continue;if(n.w>.5)fd*=mix(1.,smoothstep(0.,.8,n.z-vP.y),smoothstep(0.,.5,max(${f(B-T)}-vP.z,vP.x-${f(Rt-T)})));vec2 c=a+e*k+n.xy*.02;vec3 l=vec3(c.x,n.z-.01,c.y)-vP;float d=length(l);t+=fd*(n.w<.5?uInd.x:uInd.y)*(.20+max(0.,dot(N,l/max(d,.001))))/(d*1.9+.14)*exp(-d*.55);}
if(es&&uInd.z>0.){vec4 eg[${IE.length}]=vec4[${IE.length}](${IE.map(l=>`vec4(${l.slice(0,4).map(v=>v.toFixed(3)).join()})`).join()});float ey[${IE.length}]=float[${IE.length}](${IE.map(l=>l[6].toFixed(3)).join()});
for(int i=0;i<${IE.length};i++){if(vP.y>ey[i]+.004)continue;vec2 a=eg[i].xy,e=eg[i].zw-a;float k=clamp(dot(vP.xz-a,e)/dot(e,e),0.,1.);vec2 c=a+e*k;vec3 l=vec3(c.x,ey[i]-.008,c.y)-vP;float d=length(l);t+=uInd.z*(.15+max(0.,dot(N,l/max(d,.001))))/(d*2.6+.10)*exp(-d*3.2)*.55;}}
E+=uIndC*t*zF;}}
vec3 K=A*E;
if(sp>0.){vec3 R=reflect(-V,N);float fr=sp*pow(1.-max(dot(N,V),0.),3.);K+=(uAmb*1.3+uLamp*.8+uHor*vL.x)*fr;}
if(vT==10){float fr=pow(1.-abs(dot(N,V)),4.);K=A*(uAmb*.5+uHor*.35+uLamp*.12)+mix(uHor,uSky,.5)*(.10+.6*fr);al=mix(max(.36,1.-dot(vC,vec3(.333))*1.05),.95,fr);}
if(vT==12){vec3 R=reflect(-V,N);float fr=pow(1.-abs(dot(N,V)),4.);bool jan=vP.x<${f(L+.1)};bool cima=jan?(uEye.x>${f(L)}&&uEye.x<${f(XF)}&&uEye.z>${f(Z0)}&&uEye.z<${f(F)}&&uEye.y<${f(TOP+.05)}):uEye.y>${f(LJ+.05)}&&uEye.x<${f(Rt)}&&uEye.z>${f(B)};
vec3 am=(uAmb*1.1+uLamp*.45)*(.55+.45*smoothstep(-.5,.7,R.y));if(cima){K=am*.02+am*fr*.25;al=.26+.3*fr;}else{K=vec3(.010,.012,.014)+am*(.055+.5*fr);al=.985;if(jan)K=vec3(.012,.015,.018)+mix(uHor,uSky,clamp(R.y*1.6+.2,0.,1.))*(.13+.6*fr);}}
if(em>0.)K=vec3(1.9,1.65,1.25)*(vC.b<.6?uTi:vC.b<.75?uTf:uTl)*(vC.b<.6?max(zF,.05)*max(em,.75):vC.b<.75?max(em,.75):em*max(zL,.10));
float fg=uFog*(1.-exp(-max(0.,D-30.)*.009));K=mix(K,uHor*.9,fg);
K=(K*(2.51*K+.03))/(K*(2.43*K+.59)+.14);o=vec4(pow(clamp(K,0.,1.),vec3(1./2.2)),al);}`;
const VC=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,.99999,1.);}`;
const FC=`#version 300 es
precision highp float;uniform mat4 uI;uniform vec2 uR;uniform vec3 uSky,uHor,uSun,uSunC;uniform float uNo;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 a=uI*vec4(gl_FragCoord.xy/uR*2.-1.,1.,1.),b=uI*vec4(gl_FragCoord.xy/uR*2.-1.,-1.,1.);vec3 d=normalize(a.xyz/a.w-b.xyz/b.w);float y=max(d.y,0.);
vec3 K=mix(uHor*.9,uSky*.8,1.-exp(-y*3.2));vec2 c=d.xz/(y+.18)*1.1;float n=ns(c)*.5+ns(c*2.3)*.3+ns(c*5.1)*.2;K=mix(K,uHor*1.25+uSunC*.12,smoothstep(.52,.85,n)*smoothstep(.02,.25,y)*.75*(1.-uNo*.8));
float s=max(dot(d,uSun),0.);K+=uSunC*(pow(s,900.)*3.+pow(s,24.)*.12);if(uNo>.5){vec2 g=floor(d.xz/(y+.3)*170.);K+=step(.9965,h(g))*vec3(.6)*smoothstep(.05,.3,y);}
K=(K*(2.51*K+.03))/(K*(2.43*K+.59)+.14);o=vec4(pow(clamp(K,0.,1.),vec3(1./2.2)),1.);}`;
const VD=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=4)in float mt;uniform mat4 uV,uM;out vec3 vP;flat out int vT;void main(){vec4 w=uM*vec4(p,1.);vP=w.xyz;vT=int(mt+.5);gl_Position=uV*w;}`;
const FD=`#version 300 es
precision highp float;precision highp int;in vec3 vP;flat in int vT;uniform float uCut;void main(){if(vT!=3&&vT!=4&&vT!=5&&vT!=13&&vP.y>uCut)discard;}`;
const prog=(v,fr)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,fr]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}};
let P1,P1n,P1c,P2,P3,shT,shF,foto,fotoImg;const SM=2048;
const comCorte=()=>P1c||(P1c=prog(VS,FS.replace('es\n','es\n#define CORTE\n')));
function poeFoto(){gl.bindTexture(gl.TEXTURE_2D,foto);if(!fotoImg)return gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([176,96,36,255]));
gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,fotoImg);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameteri(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4)}
// madeira recortada da foto da porta
fetch('porta.jpg').then(r=>r.ok?r.blob():Promise.reject()).then(b=>createImageBitmap(b)).then(i=>{fotoImg=i;if(foto){poeFoto();acorda()}}).catch(()=>{});
function inicia(){foto=gl.createTexture();poeFoto();gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,fotoImg?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);P1c=null;P1n=prog(VS,FS);P2=prog(VC,FC);P3=prog(VD,FD);shT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,shT);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SM,SM);for(const[k,v]of[['MIN_FILTER',gl.LINEAR],['MAG_FILTER',gl.LINEAR],['WRAP_S',gl.CLAMP_TO_EDGE],['WRAP_T',gl.CLAMP_TO_EDGE],['COMPARE_MODE',gl.COMPARE_REF_TO_TEXTURE],['COMPARE_FUNC',gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],v);
shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
const malha=(a,old)=>{if(old){gl.deleteBuffer(old.b);gl.deleteVertexArray(old.v)}const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);let o=0;[3,3,3,3,1].forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,VT*4,o);o+=s*4});gl.bindVertexArray(null);return{v,b,n:a.length/VT}};
// matrizes (colunas)
const mul=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)r[i*4+j]+=b[i*4+k]*a[k*4+j];return r};
const persp=(fv,as,a,b)=>{const t=1/Math.tan(fv/2);return new Float32Array([t/as,0,0,0,0,t,0,0,0,0,(b+a)/(a-b),-1,0,0,2*a*b/(a-b),0])};
const nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const olha=(e,c,up)=>{const z=nz(e.map((v,i)=>v-c[i])),x=nz(cr(up,z)),y=cr(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,e),-dt(y,e),-dt(z,e),1])};
const orto=(s,a,b)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(b-a),0,0,0,-(b+a)/(b-a),1]);
const giraY=(x,y,z,a)=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,x,y,z,1])};
const inv=m=>{const a=Array.from({length:4},(_,i)=>[m[i],m[i+4],m[i+8],m[i+12],...[0,1,2,3].map(j=>+(i===j))]);for(let i=0;i<4;i++){let p=i;for(let j=i;j<4;j++)if(Math.abs(a[j][i])>Math.abs(a[p][i]))p=j;[a[i],a[p]]=[a[p],a[i]];const d=a[i][i];a[i]=a[i].map(v=>v/d);for(let j=0;j<4;j++)if(j!==i){const q=a[j][i];a[j]=a[j].map((v,k)=>v-q*a[i][k])}}const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)r[j*4+i]=a[i][4+j];return r};
const ID=giraY(0,0,0,0);

let casaM,vidroM,sujo=true,sombra=true;
function fazPorta(p){let dx=p.ox||0;const c=Math.cos(p.a0),s=Math.sin(p.a0),xf=(v,pt)=>{const x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c;return pt?[p.px+x+dx,p.y+v[1],p.pz+z]:[x,v[1],z]};
const guarda=[mv,mg,NO];// a própria folha não pode tapar a luz dela
const oa=OA;OA=new Float64Array(OC.filter(b=>b!==p.cx0).flat());NO=OA.length;
const go=l=>{mv=[];mg=[];l.forEach(b=>caixa(b,b[6],b[7],b[7]===10?mg:mv,xf));return[mv,mg]};
let g;if(p.ext)g=go(folhaPortao(p.w,p.h));else if(p.corre){const w=p.w+.08,h=p.h+.02,q=folha(E.portas[p.k][0],w,h).filter(b=>Math.max(-b[2],b[5])<.0315);q.push([.075,.75,.045,.1,1.35,.065,'#c9c9c6',2],[.078,.8,.02,.097,.83,.05,'#c9c9c6',2],[.078,1.27,.02,.097,1.3,.05,'#c9c9c6',2],[.105,.93,-.029,.145,1.09,-.02,'#0b0b0c',2]);for(const x of[.12,w-.16])q.push([x,h-.14,.026,x+.04,h+.05,.034,PR,2],[x-.015,h+.005,.014,x+.055,h+.065,.03,PR,2]);
g=go(q.map(b=>{b=[...b];b[0]-=.04;b[3]-=.04;return b}))}
else{const w=p.w-.07;g=go(folha(E.portas[p.k][0],w-.006,p.h-.04).map(b=>{b=[...b];b[0]+=.003;b[3]+=.003;return b}));}
p.mo=malha(g[0],p.mo);p.mv=malha(g[1],p.mv);
dx=0;if(!p.ext)p.mb=malha(go([...(p.corre?[[-.07,p.h+.03,-p.ox-.012,2*p.w+.12,p.h+.06,-p.ox+.012,PR,2],[-.06,p.h+.025,T,-.03,p.h+.065,-p.ox-.01,PR,2],[2*p.w+.07,p.h+.025,T,2*p.w+.1,p.h+.065,-p.ox-.01,PR,2]]:[]),...batente(p.w,p.h,(E.portas[p.k][0]===6||E.portas[p.k][0]===1)&&PR)])[0],p.mb);
[mv,mg,NO]=guarda;OA=oa;sujo=sombra=true}
const LZ=[{s:[.62,.62,-.48],sc:[2.0,1.8,1.5],sky:[.34,.50,.82],hor:[.66,.74,.84],amb:[.42,.40,.37],l:[.42,.37,.29],on:.55,no:0},
{s:[.80,.24,-.54],sc:[3.1,1.7,.75],sky:[.42,.48,.75],hor:[1.15,.72,.5],amb:[.26,.21,.18],l:[.75,.6,.42],on:.8,no:0},
{s:[.5,.7,-.5],sc:[.07,.09,.15],sky:[.022,.035,.08],hor:[.05,.065,.11],amb:[.06,.055,.055],l:[1.15,.86,.56],on:1,no:1}];

// ---------- câmera e caminhada ----------
let oy=0,modo='fora',th=2.5,ph=1.33,dist=16,andarP=0,zoomP=1,panX=0,panZ=0,corte=9,auto=null;
const J={x:7.9,z:-.05,y:0,yaw:PI/2,t:0,vx:0,vz:0};let olho=[0,0,0],VPm=ID;
const RP=.19;
function solidos(){SOL=[...EST.map(b=>[b,0]),...DEG.map(b=>[b,0]),...TAB.map(b=>[b,0]),...DUROK.map(b=>[b,1]),...Object.values(PORTA).filter(p=>p.t<.6).map(p=>[p.cx0,2,p]),[mk(L-.05,L+.05,LJ,JT,B,F),0],[mk(M+T,Rt-T,LJ,H,B-.04,B+.04),0],[mk(Rt-.04,Rt+.04,LJ,H,B+T,F-T-1),0]]}
function choque(x,z,y){let r=null;for(const s of SOL){const b=s[0],lo=y+(s[1]===1?.06:.5),hi=y+1.7;if(b[4]<=lo||b[1]>=hi)continue;const dx=x-Math.max(b[0],Math.min(x,b[3])),dz=z-Math.max(b[2],Math.min(z,b[5]));if(dx*dx+dz*dz<RP*RP){if(s[2])return s;r=s}}return r}
function chaoEm(x,z,y){let g=0;for(const l of[EST,DEG,TAB])for(const b of l)if(x>b[0]-.02&&x<b[3]+.02&&z>b[2]-.02&&z<b[5]+.02&&b[4]<=y+.5&&b[4]>g)g=b[4];return g}
function anda(dx,dz){const k=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05));for(let i=0;i<k;i++)for(const[a,b]of[[dx/k,0],[0,dz/k]]){if(!a&&!b)continue;const x=J.x+a,z=J.z+b;if(x<-17.9||x>14||z<-14||z>14)continue;const c=choque(x,z,J.g);if(c){if(c[2]&&!c[2].alvo){abre(c[2],1)}continue}const g=chaoEm(x,z,J.g);if(g<J.g-.5)continue;J.x=x;J.z=z;J.g=g}}
J.g=0;
const noVao=p=>{const b=p.cx0,g=RP+.06;return modo==='andar'&&Math.abs(p.y-J.g)<1&&J.x>b[0]-g&&J.x<b[3]+g&&J.z>b[2]-g&&J.z<b[5]+g};
const abre=(p,v)=>{const q=PORTA[p.par];if(!v&&(noVao(p)||q&&noVao(q))){aviso(p.ext?'Saia do meio do portão para fechar':'Saia do meio da porta para fechar');return}p.alvo=v;if(q)q.alvo=v;acorda()};
function coloca(x,z,y,yaw,t=0){J.x=x;J.z=z;J.g=J.y=y;J.yaw=yaw;J.t=t;J.vx=J.vz=0;J.voo=J.rod=false;auto=null;solidos();acorda()}
// caminhos prontos
const SOBE=[[-1.45,1.13],[-2.3,1.1],[-2.75,1.1],[-3.6,1.1],[-3.73,1.35],[-3.73,2.9],[-3.6,3.16],[-2.3,3.16],[-1.25,3.15]];
const PASSEIO=[[8.2,-.05],[6.2,-.05],[4.7,-.1],[4.03,-.1],[4.03,1.5],[2.5,1.7],[2.2,.1],[1.95,-1.5],[1.75,-2.55],[-.75,-2.6],[-.85,-1],[-1.4,.4],[-1.5,1.7],[-1.5,2.75],[-1.5,1.6],[-1.4,1.25],...SOBE.slice(1),[-1.2,3]];
function segue(P,vel=1.15,fim){auto={P,i:1,vel,fim};if(Math.hypot(P[0][0]-J.x,P[0][1]-J.z)>.5||P===PASSEIO)coloca(P[0][0],P[0][1],P[0][2]||J.g,Math.atan2(-(P[1][0]-P[0][0]),-(P[1][1]-P[0][1])));auto={P,i:1,vel,fim};acorda();ui()}
let fila=[],giro=null,guiado=false;
const livreSem=(x,z,y)=>{const S=SOL;SOL=SOL.filter(q=>q[1]!==2);const c=choque(x,z,y);SOL=S;return!c&&Math.abs(chaoEm(x,z,y)-y)<.25};
function rota(ax,az,bx,bz,y){const S=.15,X0=-9.5,Z0b=-5.2,W=125,HH=62,I=(x,z)=>Math.round((x-X0)/S)+W*Math.round((z-Z0b)/S),XY=i=>[X0+(i%W)*S,Z0b+(i/W|0)*S],SS=SOL;SOL=SOL.filter(q=>q[1]!==2);
const ok=new Int8Array(W*HH),lv=(x,z)=>!choque(x,z,y)&&Math.abs(chaoEm(x,z,y)-y)<.25,pode=i=>ok[i]?ok[i]>0:(ok[i]=lv(...XY(i))?1:-1)>0;
const perto1=(x,z)=>{let b=-1,d0=9;for(let i=0;i<W*HH;i++){const[u,v]=XY(i),d=Math.hypot(u-x,v-z);if(d<d0&&d<.8&&pode(i)){d0=d;b=i}}return b};
const a=perto1(ax,az),f=perto1(bx,bz);let R=null;if(a>=0&&f>=0){const pr=new Int32Array(W*HH).fill(-1),cu=new Float32Array(W*HH).fill(1e9);cu[a]=0;let ab=[a];
while(ab.length){let k=0,m=1e9;for(let j=0;j<ab.length;j++){const[u,v]=XY(ab[j]),c=cu[ab[j]]+Math.hypot(u-bx,v-bz);if(c<m){m=c;k=j}}const i=ab.splice(k,1)[0];if(i===f)break;const x=i%W,z=i/W|0;for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){if(!p&&!q||x+p<0||x+p>=W||z+q<0||z+q>=HH)continue;const j=i+p+q*W;if(!pode(j)||p&&q&&(!pode(i+p)||!pode(i+q*W)))continue;const c=cu[i]+Math.hypot(p,q)*S;if(c<cu[j]-1e-6){if(cu[j]>1e8)ab.push(j);cu[j]=c;pr[j]=i}}}
if(f===a||pr[f]>=0){const P=[[bx,bz]];for(let i=f;i!==a&&i>=0;i=pr[i])P.push(XY(i));P.push([ax,az]);P.reverse();R=[P[0]];let i=0;while(i<P.length-1){let j=P.length-1;for(;j>i+1;j--){const d=Math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1]),n=Math.ceil(d/.07);let l=true;for(let k=1;k<n&&l;k++)l=lv(P[i][0]+(P[j][0]-P[i][0])*k/n,P[i][1]+(P[j][1]-P[i][1])*k/n);if(l)break}R.push(P[j]);i=j}}}SOL=SS;return R}
const IRd=k=>IR.find(x=>x[0].toLowerCase()===String(k).toLowerCase());
function caminhoAte(k){const q=IRd(k);if(!q)return null;const[x,z,y]=q[1],alto=y>1;let P=[[J.x,J.z]],cx=J.x,cz=J.z,cy=J.g;
if(cy>.1&&cy<LJ-.1){let i=0,d0=9;SOBE.forEach((p,j)=>{const d=Math.hypot(p[0]-cx,p[1]-cz);if(d<d0){d0=d;i=j}});P.push(...(alto?SOBE.slice(i):SOBE.slice(0,i+1).reverse()));cy=alto?LJ:0;[cx,cz]=P[P.length-1]}
else if((cy>1)!==alto){const[a,L1]=alto?[SOBE[0],SOBE]:[SOBE[SOBE.length-1],[...SOBE].reverse()],r=rota(cx,cz,a[0],a[1],cy>1?LJ:0);if(!r)return null;P.push(...r.slice(1),...L1.slice(1));[cx,cz]=P[P.length-1];cy=y}
const r=rota(cx,cz,x,z,y);if(!r)return null;P.push(...r.slice(1));return P}
// passos: {vai:'Sala'} {gira:360} {olha:[ang,inclina]} {espera:2} {porta:'escada',abre:1} {modelo:['entrada',1]} {luz:2} {fora:1} {movel:'mSofa',liga:1}
function comanda(l){if(J.voo)pousa();fila=l.slice(0,60);guiado=true;auto=giro=null;if(painel)abrePainel('');prox();ui()}
function paraTudo(){fila=[];auto=giro=null;guiado=false;ui()}
function prox(){auto=null;const s=fila.shift();if(!s){giro=null;if(guiado){guiado=false;ui()}return}
if(s.fora){vaiSem('fora');giro={t:0,T:+s.fora||6,orb:1};return acorda()}
if(modo!=='andar'){vaiSem('andar');if(!J.ja){J.ja=1;coloca(7.9,-.05,0,PI/2)}}
if(s.comeca){const q=IRd(s.comeca);if(q){coloca(...q[1])}return prox()}
if(s.vai){const P=caminhoAte(s.vai);if(!P)return prox();const q=IRd(s.vai)[1];fila.unshift({olha:[q[3],q[4]||0]});auto={P,i:1,vel:s.vel||1.1,fim:prox};return acorda()}
if(s.gira)giro={t:0,T:Math.abs(s.gira)/48,y0:J.yaw,dy:s.gira*PI/180,t0:J.t,dt:-J.t};
else if(s.olha)giro={t:0,T:1.6,y0:J.yaw,dy:angd(J.yaw,+s.olha[0]||0),t0:J.t,dt:(+s.olha[1]||0)-J.t};
else if(s.espera)giro={t:0,T:+s.espera||1,y0:J.yaw,dy:0,t0:J.t,dt:0};
else{if(PORTA[s.porta])abre(PORTA[s.porta],s.abre?1:0);if(s.modelo&&E.portas[s.modelo[0]]){E.portas[s.modelo[0]][0]=(s.modelo[1]|0)%7;fazPorta(PORTA[s.modelo[0]]);salva()}if(s.luz!=null&&LUZ[s.luz]){E.luz=s.luz;sombra=true;salva()}if(MOB.some(m=>m[0]===s.movel)){E[s.movel]=!!s.liga;salva();constroi()}giro={t:0,T:1,y0:J.yaw,dy:0,t0:J.t,dt:0}}acorda()}
const vaiSem=k=>{const f=fila;vaiModo(k);fila=f;guiado=true};
const TOUR=[{vai:'Entrada'},{vai:'Sala'},{gira:360},{vai:'Cozinha'},{gira:180},{vai:'Banheiro'},{espera:1.5},{vai:'Escada'},{vai:'Quarto de cima'},{gira:360},{olha:[1.05,-.3]},{espera:2}];
// subir e descer: a camera vira um drone, com limite de forro, piso, parede e telhado
const bate=(x,y,z)=>{if(y<.3||y>16)return true;for(const q of SOL){const b=q[0];if(y+.16<=b[1]||y-.16>=b[4])continue;const dx=x-Math.max(b[0],Math.min(x,b[3])),dz=z-Math.max(b[2],Math.min(z,b[5]));if(dx*dx+dz*dz<RP*RP)return true}return false};
const debaixo=()=>COM.some(c=>J.x>c.b[0]-.2&&J.x<c.b[1]+.2&&J.z>c.b[2]-.2&&J.z<c.b[3]+.2&&J.ey<c.y+c.h&&J.ey>c.y);
function sobeDesce(s,dt){if(!J.voo){J.voo=true;J.ey=J.y+1.62}const den=debaixo(),n=Math.max(1,Math.ceil(dt*2.8/.04)),d=s*dt*(den?1.2:2.8)/n;for(let i=0;i<n;i++){if(bate(J.x,J.ey+d,J.z))break;J.ey+=d}
if(!den)J.t+=(-Math.max(-.1,Math.min(.75,(J.ey-1.62)*.075))-J.t)*Math.min(1,dt*1.6);J.y=J.ey-1.62;J.g=chaoEm(J.x,J.z,J.ey-.5)}
function voa(dx,dz){const k=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05));for(let i=0;i<k;i++)for(const[a,b]of[[dx/k,0],[0,dz/k]]){const x=J.x+a,z=J.z+b;if(Math.abs(x)>30||Math.abs(z)>26||bate(x,J.ey,z))continue;J.x=x;J.z=z}J.g=chaoEm(J.x,J.z,J.ey-.5)}
// do lado de fora, os botoes de lado rodeiam a casa: centro fixo, mesma distancia, sempre olhando para ela
const CXZ=[.45,-.26],RMIN=8.5;
const foraDaCasa=()=>!onde()&&!(J.x>L-.1&&J.x<XF+.1&&J.z>Z0-.1&&J.z<F+.1&&J.y<4&&(J.x<XD||J.z>ZE)&&(J.x>M||J.z>B));
function rodeia(l,dt){const dx=J.x-CXZ[0],dz=J.z-CXZ[1],r=Math.max(.5,Math.hypot(dx,dz)),y=J.voo?J.ey:1.62,al=y>6.5?r:Math.max(r,RMIN);let a=Math.atan2(dz,dx);
const r2=r+(al-r)*(1-Math.exp(-dt*1.8)),v=2.1;a-=l*v*dt/Math.max(5,r2);J.x=CXZ[0]+r2*Math.cos(a);J.z=CXZ[1]+r2*Math.sin(a);
J.yaw+=angd(J.yaw,Math.atan2(Math.cos(a),Math.sin(a)))*(1-Math.exp(-dt*5));if(!J.voo){J.g=0;J.t+=(.07-J.t)*Math.min(1,dt*1.5)}else J.g=chaoEm(J.x,J.z,J.ey-.5);J.vx=J.vz=0;J.rod=true}
function pousa(){const g=chaoEm(J.x,J.z,J.ey-.5);if(g>LJ+.5||Math.abs(J.x)>17||Math.abs(J.z)>13.5){coloca(8.3,-.05,0,PI/2,.08);return ui()}J.voo=false;J.g=g;J.t=0;sai();ui()}
const TEC={},angd=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
// sensibilidade do giro: puxou pouco, vai bem devagar; puxou tudo, vai rapido; comeca e para macio
const sens=v=>v*(.26+.74*Math.abs(v));let vg=0;
let vr=0,vx=0,vy=0,vox=0,voz=0,distA=dist,arX=0,arY=0;
let vo=0;const macioO=(v,dt)=>{vo+=(sens(v)-vo)*(1-Math.exp(-dt*(v?12:18)));if(!v&&Math.abs(vo)<.004)vo=0;return vo};
const macio=(v,dt)=>{vg+=(sens(v)-vg)*(1-Math.exp(-dt*(v?12:18)));if(!v&&Math.abs(vg)<.004)vg=0;return vg};
function voaFora(dt){const x=(TEC.r?1:0)-(TEC.l?1:0)+(TEC.jx||0),y=(TEC.b?1:0)-(TEC.f?1:0)+(TEC.jy||0),ox=TEC.gx||0,oz=TEC.ol||0;
if((x||y||ox||oz)&&guiado)paraTudo();const mc=(v,a)=>{const n=v+(sens(a)-v)*(1-Math.exp(-dt*(a?11:16)));return!a&&Math.abs(n)<.004?0:n};vx=mc(vx,x);vy=mc(vy,y);vox=mc(vox,ox);voz=mc(voz,oz);
const dd=distA-dist,volta=vx&&!ox&&oy;if(!vx&&!vy&&!vox&&!voz&&!dd)return false;th+=vx*dt*1.1;ph=Math.max(.12,Math.min(1.5,ph+vy*dt*.6));
oy=Math.max(-1.1,Math.min(1.1,oy-vox*dt*.8));if(volta)oy*=Math.exp(-dt*1.6*Math.abs(vx));
if(voz)dist=distA=Math.max(6,Math.min(25,dist*Math.exp(-voz*dt*.45)));else if(dd)dist=Math.abs(dd)<.01?distA:dist+dd*(1-Math.exp(-dt*5));return true}
// arrastar o dedo na tela: o olhar acompanha macio e desliza um pouquinho ao soltar
function arrasto(dt){if(!arX&&!arY)return false;const e=1-Math.exp(-dt*22),x=Math.abs(arX)<.3?arX:arX*e,y=Math.abs(arY)<.3?arY:arY*e;arX-=x;arY-=y;
if(modo==='andar'){J.yaw+=x*.0045;J.t=Math.max(-1.2,Math.min(1.2,J.t+y*.0038))}else if(modo==='fora'){th-=x*.006;ph=Math.max(.12,Math.min(1.5,ph-y*.0045))}return true}
function passo(dt){let mex=false;if(modo==='fora'&&voaFora(dt))mex=true;if(arrasto(dt))mex=true;if(soprando()){tAr+=dt;mex=true}
for(const k in PORTA){const p=PORTA[k];if(p.t!==p.alvo){if(!p.alvo&&noVao(p))p.alvo=1;const d=dt*.95;p.t=p.t<p.alvo?Math.min(p.alvo,p.t+d):Math.max(p.alvo,p.t-d);mex=true;solidos();if(p.t===p.alvo||modo!=='andar')sombra=true}}
if(giro){giro.t+=dt;const u=Math.min(1,giro.t/giro.T),m=u*u*(3-2*u);if(giro.orb)th+=dt*.32;else{J.yaw=giro.y0+giro.dy*m;J.t=giro.t0+giro.dt*m}if(u>=1){giro=null;prox()}return true}
if(modo!=='andar')return mex;
if(auto){const a=auto,q=a.P[a.i];if(!q){auto=null;if(a.fim)a.fim();if(!guiado)ui();return true}const dx=q[0]-J.x,dz=q[1]-J.z,d=Math.hypot(dx,dz),al=Math.atan2(-dx,-dz),g=angd(J.yaw,al);J.yaw+=g*Math.min(1,dt*3.2);J.t*=1-Math.min(1,dt*2);
let v=a.vel*(Math.abs(g)>1?.15:1-Math.abs(g)*.55);for(const k in PORTA){const p=PORTA[k];if(Math.abs(p.y-J.g)<1&&Math.hypot(p.cx-J.x,p.cz-J.z)<1.5&&Math.hypot(p.cx-(J.x+dx/d*.6),p.cz-(J.z+dz/d*.6))<1.1){if(!p.alvo)p.alvo=1;if(p.t<.8)v=0}}
const s=Math.min(d,v*dt);if(d>1e-3){J.x+=dx/d*s;J.z+=dz/d*s}J.g=chaoEm(J.x,J.z,J.g);if(d<.06)a.i++;mex=true}
else{const f=(TEC.f?1:0)-(TEC.b?1:0)-(TEC.jy||0),l0=(TEC.r?1:0)-(TEC.l?1:0)+(TEC.jx||0),gira=Math.abs(l0)>.3&&(J.rod||foraDaCasa()),l=gira?0:l0,g=macio((TEC.tl?1:0)-(TEC.tr?1:0)-(TEC.gx||0),dt);J.yaw+=g*dt*1.3;const ol=macioO(TEC.ol||0,dt);if(ol){J.t=Math.max(-1.2,Math.min(1.2,J.t+ol*dt*.8));mex=true}const q=Math.max(1,Math.hypot(f,l)),s=Math.sin(J.yaw),c=Math.cos(J.yaw),up=0,v=1.95,la=l*.75,ax=(-s*f+c*la)/q*v,az=(-c*f-s*la)/q*v,e=1-Math.exp(-dt*(f||l?11:14));J.vx+=(ax-J.vx)*e;J.vz+=(az-J.vz)*e;vr+=((gira?l0:0)-vr)*(1-Math.exp(-dt*(gira?8:12)));if(gira||J.rod&&Math.abs(vr)>.03){rodeia(vr,dt);mex=true}else if(J.rod){J.rod=false;if(!J.voo){solidos();sai()}mex=true}
if(up){sobeDesce(up,dt);mex=true}
if(f||l||g||Math.hypot(J.vx,J.vz)>.03){(J.voo?voa:anda)(J.vx*dt,J.vz*dt);mex=true}else J.vx=J.vz=0;
if(J.voo&&!up&&Math.abs(J.ey-J.g-1.62)<.12&&!choque(J.x,J.z,J.g))J.voo=false}
if(J.voo)return mex;if(Math.abs(J.y-J.g)>.002){J.y+=(J.g-J.y)*(1-Math.exp(-dt*9));mex=true}else J.y=J.g;return mex}

function camera(){const as=cv.width/cv.height;let e,c,up=[0,1,0],fv;corte=9;
if(modo==='andar'){e=[J.x,J.y+1.62,J.z];c=[e[0]-Math.sin(J.yaw)*Math.cos(J.t),e[1]+Math.sin(J.t),e[2]-Math.cos(J.yaw)*Math.cos(J.t)];fv=as<.8?1.36:as<1.3?1.15:1.0;VPm=mul(persp(fv,as,.04,220),olha(e,c,up))}
else if(modo==='fora'){const k=+$('fatia').value;corte=k>=5.55?9:k;const s=dist*(as<.8?2.05:1);c=[.6,as<.8?1.3-.1375*dist:1.7-.05*dist,-.7];e=[c[0]+s*Math.sin(ph)*Math.sin(th),c[1]+s*Math.cos(ph),c[2]+s*Math.sin(ph)*Math.cos(th)];if(oy){const dx=c[0]-e[0],dz=c[2]-e[2],C=Math.cos(oy),S=Math.sin(oy);c=[e[0]+dx*C+dz*S,c[1],e[2]-dx*S+dz*C]}VPm=mul(persp(.66,as,.3,260),olha(e,c,up))}
else{corte=andarP?LJ+1.3:1.95;fv=.35;const cx=andarP?-1.5:.18,cz=andarP?2.1:0,w=(andarP?6.6:10.2)/as,h=(andarP?4.4:9)*1.42,d=Math.max(w*1.02,h)/2/Math.tan(fv/2)/zoomP;c=[cx+panX,0,cz+panZ];e=[c[0],d+(andarP?LJ:0),c[2]+.001];up=[0,0,-1];VPm=mul(persp(fv,as,2,400),olha(e,c,up))}
olho=e}
const sua=t=>1-(1-t)**2*(1+2*t);
const lista=()=>Object.values(PORTA).map(p=>[p,p.corre?giraY(p.px+p.ox,p.y,p.pz+sua(p.t)*(p.w+.05),p.a0):giraY(p.px,p.y,p.pz,p.a0+(p.a1-p.a0)*(1-(1-p.t)**2*(1+2*p.t))),giraY(p.px,p.y,p.pz,p.a0)]);
// com batente, a folha gira 3,5 cm para dentro do vão
const mFolha=(p,m)=>p.ext||p.corre?m:mul(m,giraY(.035,0,0,0));
let escR=1,escM=1;
// a tela nunca muda de tamanho enquanto se mexe (isso dava corte no iPhone): quando precisa de velocidade,
// desenha menor numa folha a parte e so depois estica na tela inteira, de uma vez
let alvo=null,P4=null;
function preparaAlvo(w,h){if(alvo&&alvo.w===w&&alvo.h===h&&alvo.gl===P1n)return alvo;if(alvo&&alvo.gl===P1n){gl.deleteFramebuffer(alvo.f);gl.deleteFramebuffer(alvo.r);gl.deleteRenderbuffer(alvo.c);gl.deleteRenderbuffer(alvo.d);gl.deleteTexture(alvo.t)}else P4=null;
const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)),f=gl.createFramebuffer(),q=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),t=gl.createTexture();
gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);
gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);
gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v]of[['MIN_FILTER',gl.LINEAR],['MAG_FILTER',gl.LINEAR],['WRAP_S',gl.CLAMP_TO_EDGE],['WRAP_T',gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],v);gl.activeTexture(gl.TEXTURE0);
gl.bindFramebuffer(gl.FRAMEBUFFER,q);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
if(!P4)P4=prog(VC,`#version 300 es
precision highp float;uniform sampler2D uT;uniform vec2 uR,uE,uM;out vec4 o;void main(){o=vec4(texture(uT,min(gl_FragCoord.xy/uR*uE,uM)).rgb,1.);}`);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);return alvo={w,h,f,r:q,c,d,t,gl:P1n}}
let tAr=0,arP=null,arB=null,arA=null,arG=null;
const curva=(P,u)=>{const n=P.length-1,k=Math.min(n-1,u*n|0),t=u*n-k,q=i=>P[Math.max(0,Math.min(n,i))],a=q(k-1),b=q(k),d=q(k+1),e=q(k+2);return[0,1,2].map(i=>.5*(2*b[i]+(d[i]-a[i])*t+(2*a[i]-5*b[i]+4*d[i]-e[i])*t*t+(3*b[i]-a[i]-3*d[i]+e[i])*t*t*t))};
CAM.forEach(P=>{let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(...P[i].map((v,k)=>v-P[i-1][k]));P.l=l;P.n=Math.round(l*4.5)});
const FIO=new Float32Array(CAM.reduce((a,P)=>a+P.n,0)*4*6*7);
function ventar(){if(arG!==P1n){arG=P1n;arP=prog(`#version 300 es
in vec3 aP;in vec4 aC;uniform mat4 uV;out vec4 c;void main(){c=aC;gl_Position=uV*vec4(aP,1.);}`,`#version 300 es
precision highp float;in vec4 c;uniform float uA;out vec4 o;void main(){o=vec4(c.rgb,c.a*uA);}`);arA=gl.createVertexArray();arB=gl.createBuffer();gl.bindVertexArray(arA);gl.bindBuffer(gl.ARRAY_BUFFER,arB);gl.bufferData(gl.ARRAY_BUFFER,FIO.byteLength,gl.DYNAMIC_DRAW);for(const[k,n,o]of[['aP',3,0],['aC',4,12]]){const l=gl.getAttribLocation(arP.p,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,28,o)}}
const lg=modo==='andar'?1:3,cp=modo==='andar'?1:1.9;let j=0;const pt=(p,c,a)=>{FIO[j++]=p[0];FIO[j++]=p[1];FIO[j++]=p[2];FIO[j++]=c[0];FIO[j++]=c[1];FIO[j++]=c[2];FIO[j++]=a};
CAM.forEach((P,ci)=>{for(let i=0;i<P.n;i++){const u=(tAr*.62/P.l+i/P.n)%1,ea=((i*7919+ci*31)%97/97-.5),eb=((i*4391+ci*17)%89/89-.5),c=[.35+.65*u,.78-.3*u,1-.78*u],al=.85*Math.min(1,u*9,(1-u)*7),pp=[];
for(let g=0;g<=4;g++){const v=Math.max(0,u-g*.083*cp/P.l),q=curva(P,v),sp=ci===7?.05:.2;pp.push([q[0]+ea*sp*.8,q[1]+eb*sp*.9,q[2]+ea*sp*1.8])}
for(let g=0;g<4;g++){const a=pp[g],b=pp[g+1],d=a.map((v,k)=>v-b[k]),e=a.map((v,k)=>olho[k]-v),x=nzv([d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]]),w0=.018*lg*(1-g/4.6),w1=.018*lg*(1-(g+1)/4.6),A=al*(1-g/4),B2=al*(1-(g+1)/4),q=[[a,1,w0,A],[a,-1,w0,A],[b,-1,w1,B2],[a,1,w0,A],[b,-1,w1,B2],[b,1,w1,B2]];for(const[o,s,w,z]of q)pt(o.map((v,k)=>v+x[k]*s*w),c,z)}}});
gl.useProgram(arP.p);gl.bindVertexArray(arA);gl.bindBuffer(gl.ARRAY_BUFFER,arB);gl.bufferSubData(gl.ARRAY_BUFFER,0,FIO);gl.uniformMatrix4fv(arP.u.uV,false,VPm);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);
if(modo!=='andar'){gl.disable(gl.DEPTH_TEST);gl.uniform1f(arP.u.uA,.8);gl.drawArrays(gl.TRIANGLES,0,j/7);gl.enable(gl.DEPTH_TEST)}
gl.uniform1f(arP.u.uA,1);gl.drawArrays(gl.TRIANGLES,0,j/7);gl.depthMask(true);gl.disable(gl.BLEND)}
const soprando=()=>E.arV&&E.ventA&&!E.ventF;
function desenha(){const px=Math.min(devicePixelRatio||1,1.75),W=Math.max(1,Math.round((cv.clientWidth||innerWidth)*px)),H=Math.max(1,Math.round((cv.clientHeight||innerHeight)*px));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
const men=escR<1?preparaAlvo(W,H):null,w=men?Math.round(W*escR):W,h=men?Math.round(H*escR):H;
camera();const z=LZ[E.luz],S=nz(z.s),ps=lista(),cS=[-3.5,0,-1.5],sv=mul(orto(16,1,70),olha(cS.map((v,i)=>v+S[i]*35),cS,[0,1,0]));
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
if(sombra!==false){gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SM,SM);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P3.p);gl.uniform1f(P3.u.uCut,corte);gl.uniformMatrix4fv(P3.u.uV,false,sv);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
const d=(o,m)=>{if(!o||!o.n)return;gl.uniformMatrix4fv(P3.u.uM,false,m);gl.bindVertexArray(o.v);gl.drawArrays(gl.TRIANGLES,0,o.n)};d(casaM,ID);for(const[p,m1]of ps)d(p.mo,mFolha(p,m1));gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null);sombra=false}
gl.bindFramebuffer(gl.FRAMEBUFFER,men?men.f:null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
if(corte>=9){gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK)}
P1=corte<9?comCorte():P1n;const u=P1.u;gl.useProgram(P1.p);gl.bindTexture(gl.TEXTURE_2D,shT);gl.uniform1i(u.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,foto);gl.uniform1i(u.uFoto,1);gl.activeTexture(gl.TEXTURE0);gl.uniformMatrix4fv(u.uV,false,VPm);gl.uniformMatrix4fv(u.uS,false,sv);gl.uniform3fv(u.uSun,S);gl.uniform3fv(u.uSunC,z.sc);gl.uniform3fv(u.uSky,z.sky);gl.uniform3fv(u.uHor,z.hor);gl.uniform3fv(u.uAmb,z.amb);const q3=(a,b)=>a.map((v,i)=>v*b[i]),tl=TLAMP[E.tl]||TLAMP[0],ki=[.30,.75,1.0][E.luz]||.3,fc=E.fac&&CFAC[E.fac]?LINc(CFAC[E.fac][1]):[.026,.026,.027],mc0=LINc(CMUR[0][1]);gl.uniform3fv(u.uLamp0,q3(z.l,tl));gl.uniform4fv(u.uLz,[E.zSl,E.zBl,E.zEl,E.zQl].map(Number));gl.uniform3fv(u.uLf,[E.zSf,E.zEf,E.zQf].map(Number));gl.uniform3fv(u.uTl,tl);gl.uniform3fv(u.uTi,TLAMP[E.ti]||TLAMP[0]);gl.uniform3fv(u.uIndC,TLED[E.ti]||TLED[0]);gl.uniform3fv(u.uInd,[E.indF?ki:0,E.indL?ki:0,E.indE?ki:0]);gl.uniform1f(u.uVi,E.indV?ki:0);gl.uniform3fv(u.uTf,TLAMP[E.tf]||TLAMP[0]);gl.uniform3fv(u.uLedC,TLED[E.tf]||TLED[0]);gl.uniform3fv(u.uFac,fc);gl.uniform3fv(u.uMur,LINc((CMUR[E.mur]||CMUR[0])[1]).map((v,i)=>v/mc0[i]));gl.uniform1i(u.uGr,E.fac===E.mur?1:0);gl.uniform3fv(u.uWall,hex(DENTRO[E.dentro][1]));gl.uniform3fv(u.uOutC,hex((CFORA[E.fora-NF]||CFORA[0])[1]));gl.uniform3fv(u.uEye,olho);gl.uniform1f(u.uCut,corte);gl.uniform1f(u.uBoost,modo==='planta'?.12:corte<9?.22:0);gl.uniform1f(u.uOn,z.on);gl.uniform1f(u.uLed,E.led?[.18,.6,1.05][E.luz]:0);gl.uniform1f(u.uFog,modo==='planta'?0:1);gl.uniform1i(u.uOut,E.fora);gl.uniform1i(u.uFl,E.piso);gl.uniform3fv(u.uWood,[.5,.3,.2]);
const d=(o,m)=>{if(!o||!o.n)return;gl.uniformMatrix4fv(u.uM,false,m);gl.bindVertexArray(o.v);gl.drawArrays(gl.TRIANGLES,0,o.n)};
const cor=p=>{if(!p.ext){gl.uniform3fv(u.uWood,hex(MAD[E.portas[p.k][1]][1]));gl.uniform1i(u.uNat,E.portas[p.k][1]?0:1)}};cor(PORTA.escada);d(casaM,ID);
for(const[p,m1,m0]of ps){cor(p);d(p.mo,mFolha(p,m1));d(p.mb,m0)}
gl.disable(gl.CULL_FACE);gl.useProgram(P2.p);gl.depthMask(false);gl.uniformMatrix4fv(P2.u.uI,false,inv(VPm));gl.uniform2f(P2.u.uR,w,h);gl.uniform3fv(P2.u.uSky,z.sky);gl.uniform3fv(P2.u.uHor,z.hor);gl.uniform3fv(P2.u.uSun,S);gl.uniform3fv(P2.u.uSunC,z.sc);gl.uniform1f(P2.u.uNo,z.no);gl.bindVertexArray(casaM.v);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);gl.useProgram(P1.p);
gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);gl.depthMask(false);for(const[p,m1]of ps)d(p.mv,mFolha(p,m1));d(vidroM,ID);gl.depthMask(true);gl.disable(gl.BLEND);
if(soprando())ventar();
if(men){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,men.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,men.r);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.disable(gl.DEPTH_TEST);gl.useProgram(P4.p);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,men.t);gl.uniform1i(P4.u.uT,2);gl.activeTexture(gl.TEXTURE0);gl.uniform2f(P4.u.uR,W,H);gl.uniform2f(P4.u.uE,w/W,h/H);gl.uniform2f(P4.u.uM,(w-.5)/W,(h-.5)/H);gl.bindVertexArray(casaM.v);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)}
rotulos();if(modo==='andar')mapa()}

// ---------- rótulos, mapa e cômodo atual ----------
const RO=$('rotulos'),medC=c=>`${br(c.b[1]-c.b[0])} × ${br(c.b[3]-c.b[2])} m`;
const ROT=[...COM.map(c=>({x:(c.b[0]+c.b[1])/2,z:(c.b[2]+c.b[3])/2,y:c.y,c:'',t:`<b>${c.k}</b>${medC(c)}<br>altura ${br(c.h)} m`})),...Object.values(PORTA).filter(p=>!p.ext).map(p=>({x:p.cx,z:p.cz,y:p.y,p,c:'p',t:`<b>${p.nome.replace('Porta d','D').replace(/^D[eao] /,s=>'Porta ')}</b>${br(p.w)} × ${br(p.h)}`}))];
ROT.forEach(r=>{if(r.p)r.t=`${{entrada:'Entrada',cozinha:'Cozinha',escada:'Escada',banheiro:'Banheiro'}[r.p.k]} ${br(r.p.w)} × ${br(r.p.h)}`;r.e=document.createElement('span');r.e.className=r.c;r.e.innerHTML=r.t;RO.append(r.e)});
const proj=(x,y,z)=>{const m=VPm,w=m[3]*x+m[7]*y+m[11]*z+m[15];return[(m[0]*x+m[4]*y+m[8]*z+m[12])/w,(m[1]*x+m[5]*y+m[9]*z+m[13])/w,w]};
function rotulos(){for(const r of ROT){let v=E.rot,y=r.y+(r.p?r.p.h*.9:.02);if(modo==='planta'){v=v&&(andarP?r.y>1||/Escada/.test(r.t)&&!r.p:r.y<1);v=v&&(!r.p||innerWidth>800||zoomP>1.6);y=r.y}else if(modo==='andar'){const d=r.p?Math.hypot(r.x-J.x,r.z-J.z):9;v=v&&!!r.p&&Math.abs(r.y-J.g)<1&&d<3.4&&d>.7&&livreV(r)}else v=false;
if(v){const q=proj(r.x,y,r.z);if(q[2]<=0||Math.abs(q[0])>1.1||Math.abs(q[1])>1.1)v=false;else{let dy=0;if(modo==='planta'&&r.p)dy={entrada:-20,cozinha:0,escada:-6,banheiro:-12,quarto:20}[r.p.k];const dx=modo==='planta'&&r.p?{entrada:0,cozinha:-34,escada:-20,banheiro:20,quarto:0}[r.p.k]:0;r.e.style.transform=`translate(${((q[0]*.5+.5)*innerWidth+dx).toFixed(1)}px,${((.5-q[1]*.5)*innerHeight+dy).toFixed(1)}px) translate(-50%,-50%)`}}r.e.hidden=!v}}
function livreV(r){const e=[J.x,J.y+1.62,J.z],t=[r.x-e[0],r.y+1.5-e[1],r.z-e[2]],l=Math.hypot(...t);for(const b of EST){let lo=0,hi=1;for(let i=0;i<3;i++){const iv=1/(t[i]||1e-6);let a=(b[i]-e[i])*iv,c=(b[i+3]-e[i])*iv;if(a>c)[a,c]=[c,a];lo=Math.max(lo,a);hi=Math.min(hi,c)}if(lo<hi&&lo<1-.15/l)return false}return true}
const mc=$('mapa'),mx=mc.getContext('2d'),MP=v=>16+(v-L)*36,MZ=v=>22+(v-Z0)*36;
function mapa(){const g=mx,al=J.g>1.3;g.clearRect(0,0,372,318);g.lineCap='round';g.strokeStyle='#f6f4f1';g.lineWidth=8;const l=(a,b,c,d)=>{g.beginPath();g.moveTo(MP(a),MZ(b));g.lineTo(MP(c),MZ(d));g.stroke()};
g.globalAlpha=al?.22:1;l(M,Z0,XD,Z0);l(XD,Z0,XD,ZE);l(XF,ZE,XF,F);l(Rt,F,XF,F);l(M,Z0,M,DZ[0]);l(M,DZ[1],M,B);if(!al){l(M,SZ[1],M,F);l(BX[1],C,Rt,C)}if(!al){g.fillStyle='#f6f4f1';g.fillRect(MP(BX[1])-7,MZ(B)-5,9,10)}g.globalAlpha=1;l(L,B,M,B);l(L,B,L,F);l(L,F,Rt,F);l(Rt,B,Rt,F);if(al){l(M,B,Rt,B)}
g.lineWidth=5;g.strokeStyle='#e8a566';for(const k in PORTA){const p=PORTA[k];if(p.ext||(p.y>1)!==al)continue;if(p.corre){const z=p.pz+p.t*(p.w+.05);l(p.px-.12,z,p.px-.12,z+p.w);continue}const a=p.a0+(p.a1-p.a0)*p.t;l(p.px,p.pz,p.px+Math.cos(a)*p.w,p.pz-Math.sin(a)*p.w)}
const x=Math.max(14,Math.min(358,MP(J.x))),y=Math.max(14,Math.min(304,MZ(J.z)));g.save();g.translate(x,y);g.rotate(-J.yaw);g.fillStyle='#e8a56640';g.beginPath();g.moveTo(0,0);g.arc(0,0,60,-PI/2-.5,-PI/2+.5);g.fill();g.fillStyle='#e8a566';g.beginPath();g.moveTo(0,-20);g.lineTo(13,14);g.lineTo(0,7);g.lineTo(-13,14);g.fill();g.restore()}
const onde=()=>COM.find(c=>J.x>c.b[0]-.1&&J.x<c.b[1]+.1&&J.z>c.b[2]-.1&&J.z<c.b[3]+.1&&(J.voo?J.ey<c.y+c.h&&J.ey>c.y:c.k==='Escada'||(c.y>1)===(J.g>1.3)));
const perto=()=>{let b=null,d0=9;for(const k in PORTA){const p=PORTA[k],dx=p.cx-J.x,dz=p.cz-J.z,d=Math.hypot(dx,dz);if(Math.abs(p.y-J.g)>1)continue;const fr=(-Math.sin(J.yaw)*dx-Math.cos(J.yaw)*dz)/(d||1);if(d>2||(d>.6&&fr<.3))continue;const v=d*(1.15-fr);if(v<d0){d0=v;b=p}}return b};

// ---------- interface ----------
const ZAP='https://wa.me/?text='+encodeURIComponent('Entre na casa em 3D, é só tocar aqui: '+(window.MEU_LINK||'https://claude.ai/artifact/QESr1NwHLtKY45KHsLnDiA'));
let painel='',pSel='entrada',ultA='';
const nomeP=p=>p.nome.replace(/^P/,'p');
function ui(){for(const k of['fora','andar','planta'])$('m-'+k).setAttribute('aria-pressed',modo===k);$('ctl').hidden=modo==='planta'||(modo==='fora'?!!painel:!!auto||guiado||(!!painel&&innerHeight<900&&innerWidth<900));$('mapa').hidden=modo!=='andar';$('corte').hidden=modo!=='fora'||!!painel||!verCorte;$('andares').hidden=modo!=='planta'||!!painel;$('a0').setAttribute('aria-pressed',!andarP);$('a1').setAttribute('aria-pressed',!!andarP);
for(const k of['portas','cores','luz','ar','ir','med'])$('b-'+k).setAttribute('aria-pressed',painel===k);{const c=document.body.classList,j=!$('ctl').hidden&&!painel;if(painel||!j)menu=false;c.toggle('jo',j);c.toggle('menu',menu);c.toggle('pn',!!painel);$('menu').setAttribute('aria-expanded',menu)}ultA='';acoes();acorda()}
// luz de cada comodo: l = lampada, f = LED. Entrada e vao embaixo da laje sao abertos para a sala, entao contam como sala
const ZONAS=[{n:'Sala',l:'zSl',f:'zSf',art:'da sala'},{n:'Banheiro',l:'zBl',art:'do banheiro'},{n:'Escada',l:'zEl',f:'zEf',art:'da escada'},{n:'Quarto',l:'zQl',f:'zQf',art:'do quarto'}];
const zonaDe=k=>ZONAS[{Escada:2,Banheiro:1,'Quarto de cima':3}[k]??0];
function ligaZona(k){E[k]=!E[k];let g=false;if(k[2]==='f'&&E[k]){const q=k==='zSf'?['indF','indL']:k==='zEf'?['indE','indF']:['indF'];if(!q.some(x=>E[x])){for(const x of q)E[x]=true;g=true}}salva();ultL='';acoes();acorda();if(g)setTimeout(()=>constroi(),30)}
let ultL='';
function luzes(){const c=modo==='andar'&&!painel&&!guiado&&!auto?onde():null,z=c&&zonaDe(c.k),id=z?z.n+E[z.l]+(z.f?E[z.f]:''):'';if(id===ultL)return;ultL=id;const d=$('luzes');d.hidden=!z;if(!z)return;
const bt=(k,t,ic)=>`<button data-z="${k}" role="switch" aria-checked="${E[k]}" aria-label="${t} ${z.art}"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span>${t}</span><i></i></button>`;
d.innerHTML=`<b>${z.n}</b>`+bt(z.l,'Luz','<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.600 10.800c.7.6 1.100 1.300 1.100 2.200h5c0-.9.4-1.600 1.100-2.200A6 6 0 0 0 12 3z"/>')+(z.f?bt(z.f,'LED','<path d="M4 8h16v5H4zM7 17v2M12 17v3M17 17v2"/>'):'')}
function acoes(){luzes();let l=[];{const t=modo==='fora'?'Girar, subir e descer':foraDaCasa()?'Lados: rodear a casa':'Arraste para andar',n=$('joyt');if(n.textContent!==t)n.textContent=t}const o=$('onde');
if(modo==='andar'){const c=onde();const t=c?`<b>${c.k}</b>${medC(c)}, altura ${br(c.h)} m`:`<b>${J.x>xm?'Rua':J.x>XD?'Frente da casa':'Quintal'}</b>Terreno de 10 × 25 m`;if(o.innerHTML!==t)o.innerHTML=t;o.hidden=false;
if(auto||guiado)l=[['Parar o passeio','pri',paraTudo,'parar']];else{if(J.voo)l.push(['Voltar ao chão','pri',pousa,'chao']);const p=J.voo?null:perto();if(p){l.push([(p.alvo?'Fechar ':'Abrir ')+(p.ext?'portão':'porta'),'pri',()=>{abre(p,p.alvo?0:1);ui()},'a'+p.k+p.alvo]);if(!p.ext){l.push(['Trocar porta','',()=>troca(p),'t'+p.k]);const q=E.portas[p.k][0];if(q===6||q===1)l.push([q===6?'Pôr vidro':'Tirar vidro','',()=>{E.portas[p.k][0]=q===6?1:6;fazPorta(p);salva();ui();aviso(q===6?'Com vidro no meio':'Toda de madeira')},'v'+p.k+q])}}
const nx=(a,b,d,y)=>Math.hypot(J.x-a,J.z-b)<d&&Math.abs(J.g-y)<.5;if(c?.k==='Escada'&&J.g<.5||nx(-1.6,1.25,.8,0))l.push(['Subir a escada','',()=>segue([[J.x,J.z],...SOBE.slice(J.x<-2.1?2:0)],1),'s']);else if(nx(-1.4,3.2,1.1,LJ))l.push(['Descer a escada','',()=>segue([[J.x,J.z],...[...SOBE].reverse()],1),'d'])}}
else{o.hidden=true;if(modo==='fora'&&!painel)l=guiado?[['Parar','pri',paraTudo,'parar']]:[['Andar por fora','',andaFora,'af'],['WhatsApp','',null,'w']]}
const id=l.map(x=>x[3]).join()+modo;if(id!==ultA){ultA=id;const a=$('acao');a.replaceChildren(...l.map(([t,c,f])=>{const b=document.createElement(f?'button':'a');b.textContent=t;b.className=c;if(f)b.onclick=f;else{b.href=ZAP;b.target='_blank';b.rel='noopener'}return b}))}}
const calmo=matchMedia('(prefers-reduced-motion:reduce)');
function clareia(){if(!calmo.matches&&cv.animate)cv.animate([{opacity:.15},{opacity:1}],{duration:420,easing:'ease-out'})}
function vaiModo(k){arX=arY=vx=vy=vox=voz=vr=vg=vo=oy=0;clareia();joySolta();modo=k;auto=giro=null;fila=[];guiado=false;for(const q in TEC)TEC[q]=0;sombra=true;solidos();ui()}
function entrar(){vaiModo('andar');J.ja=1;coloca(2.6,-2.9,0,2.45,.08);abrePainel('')}
$('m-entrar').onclick=entrar;
$('luzes').onclick=e=>{const b=e.target.closest('button');if(b)ligaZona(b.dataset.z)};
function andaFora(){const e=[Math.sin(th),Math.cos(th)];vaiModo('andar');J.ja=1;const P=[[8.3,-.05,PI/2],[4.6,-5.5,2.6],[-6.6,-3.4,-2],[-7,1.5,-1.5]];let b=P[0],m=-9;for(const p of P){const q=((p[0]-.2)*e[0]+p[1]*e[1])/Math.hypot(p[0]-.2,p[1]);if(q>m){m=q;b=p}}coloca(b[0],b[1],0,b[2],.08);sai();ui()}
function passeio(){for(const k in PORTA)PORTA[k].alvo=0;comanda([{comeca:'Rua'},...TOUR])}
function troca(p){ultA='';const e=E.portas[p.k];e[0]=ORDEM[(ORDEM.indexOf(e[0])+1)%7];fazPorta(p);salva();if(painel==='portas')abrePainel('portas');acorda();aviso(`${p.nome}: ${MODELOS[e[0]]}`)}
let tAv;function aviso(t){const o=$('acao');let b=$('aviso');if(!b){b=document.createElement('div');b.id='aviso';b.setAttribute('role','status');b.style.cssText='justify-self:center;background:rgba(22,22,24,.86);color:#f6f4f1;border-radius:20px;padding:9px 18px;font-weight:600;font-size:14px';$('baixo').insertBefore(b,o)}b.textContent=t;b.hidden=false;clearTimeout(tAv);tAv=setTimeout(()=>b.hidden=true,1900)}
const mini=(i,c)=>{const p=folha(i,.8,2.1).filter(b=>b[5]>0).sort((a,b)=>a[5]-b[5]);return`<svg viewBox="-.03 -.03 .86 2.16" aria-hidden="true">${p.map(b=>`<rect x="${b[0].toFixed(3)}" y="${(2.1-b[4]).toFixed(3)}" width="${(b[3]-b[0]).toFixed(3)}" height="${(b[4]-b[1]).toFixed(3)}" fill="${b[7]===11?(c?MAD[c][1]:"#b5682c"):b[7]===9?MAD[c][1]:b[7]===10?'#8fa4ad':b[6]}"${b[7]===9?' stroke="#0005" stroke-width=".008"':''}/>`).join('')}</svg>`};
const bts=(id,l,s,cor,o=0)=>`<div class="op ${cor?'cor':''}">${l.map((x,i)=>`<button id="${id}${i+o}" data-a="${id}" data-i="${i+o}" aria-pressed="${i+o===s}">${cor?`<i style="background:${x[1]}"></i>${x[0]}`:x}</button>`).join('')}</div>`;
const CURTO={entrada:'Entrada',cozinha:'Cozinha',escada:'Escada',banheiro:'Banheiro'};
const IR=[['Rua',[7.9,-.05,0,PI/2]],['Sala',[2.6,.1,0,.75]],['Cozinha',[.4,-.1,0,.25]],['Entrada',[1.75,3.3,0,-.9]],['Banheiro',[-1.65,2.6,0,-2.35,-.32]],['Escada',[-1.05,1.22,0,PI/2]],['Quarto de cima',[-1.6,3.25,LJ,-.95,-.15]],['Quintal',[-8.2,-1.4,0,-1.75]],['Gaveteiro',[-2.5,1.85,LJ/14,2.25,-.5]]];
const ABAS=['Fachada','Por fora','Por dentro','Piso e telha','Móveis'];let aba=0;
// leva a pessoa para onde a cor aparece
const verDentro=()=>{if(modo==='fora'||modo==='andar'&&!onde()){vaiModo('andar');J.ja=1;coloca(2.6,.1,0,.75)}},verFora=()=>{if(modo==='andar'&&onde())vaiModo('fora')};
const FOLHA={
portas:()=>{const k=Object.keys(CURTO),e=E.portas[pSel],p=PORTA[pSel];return['Portas',`<h3>Qual porta</h3>${bts('qp',k.map(x=>CURTO[x]),k.indexOf(pSel))}<h3>Modelo, vão de ${br(p.w)} × ${br(p.h)} m</h3><div class="pt">${ORDEM.map(i=>[MODELOS[i],i]).map(([t,i])=>`<button id="mo${i}" data-a="mo" data-i="${i}" aria-pressed="${i===e[0]}">${mini(i,e[1])}${t}</button>`).join('')}</div><h3>Cor da madeira</h3>${bts('cm',MAD,e[1],1)}<h3>Repetir</h3><div class="op"><button data-a="todas">Usar este modelo em todas</button><button data-a="ab">${p.alvo?'Fechar':'Abrir'} esta porta</button></div>`]},
cores:()=>['Cores e acabamento',`${bts('ab2',ABAS,aba)}`+[
()=>`<h3>Cor da faixa da fachada</h3>${bts('fc',CFAC,E.fac,1)}<h3>Cor do muro por fora</h3>${bts('mu',CMUR,E.mur,1)}<h3>Luz embaixo da fachada</h3><div class="op"><button data-a="led" aria-pressed="${E.led}">LED ligado</button></div><p>A parte que desce no lado do muro acompanha a cor da fachada.</p>`,
()=>`<h3>Cores minimalistas</h3>${bts('fo',CFORA,E.fora,1,NF)}<h3>Revestimentos</h3>${bts('fo',FORA,E.fora)}`,
()=>`<h3>Cores minimalistas</h3>${bts('de',DENTRO.slice(ND),E.dentro,1,ND)}<h3>Outras cores</h3>${bts('de',DENTRO.slice(0,ND),E.dentro,1)}`,
()=>`<h3>Piso</h3>${bts('pi',PISO,E.piso)}<h3>Telha</h3>${bts('te',TELHAS,E.telha)}`,
()=>`<h3>Móveis de exemplo</h3><div class="op">${MOB.map(([k,t])=>`<button data-a="${k}" aria-pressed="${E[k]}">${t}</button>`).join('')}</div><h3>Mostrar na casa</h3><div class="op"><button data-a="guarda" aria-pressed="${E.guarda}">Cabos do quarto</button><button data-a="corr" aria-pressed="${E.corr}">Corrimão da escada</button><button data-a="jardim" aria-pressed="${E.jardim}">Plantas</button></div><p>Fora o gaveteiro da escada, a casa abre vazia. Os móveis são só para dar noção de espaço.</p>`][aba]()],
luz:()=>['Luz',`<h3>Hora do dia</h3>${bts('lu',LUZ,E.luz)}<h3>Lâmpadas da casa</h3>${bts('tl',TEMP,E.tl,1)}<div class="op" style="margin-top:7px">${ZONAS.map(z=>`<button data-a="zo" data-i="${z.l}" aria-pressed="${E[z.l]}">${z.n}</button>`).join('')}</div><h3>LED de cada cômodo</h3><div class="op">${ZONAS.filter(z=>z.f).map(z=>`<button data-a="zo" data-i="${z.f}" aria-pressed="${E[z.f]}">${z.n}</button>`).join('')}</div><h3>Luz indireta por dentro</h3><div class="op">${[['indF','Em volta do forro'],['indL','Embaixo da laje'],['indE','Degraus da escada'],['indV','Contorno dos vidros']].map(([k,t])=>`<button data-a="${k}" aria-pressed="${E[k]}">${t}</button>`).join('')}</div><h3>Cor da luz indireta</h3>${bts('ti',TEMP,E.ti,1)}<h3>LED da fachada</h3>${bts('tf',TEMP,E.tf,1)}<div class="op" style="margin-top:7px"><button data-a="led" aria-pressed="${E.led}">LED ligado</button></div><p>Dentro da casa, o botão de luz do cômodo aparece no canto da tela. Para ver melhor o LED, escolha Noite e apague as lâmpadas.</p>`],
ar:()=>['Entrada e saída de ar',`<div class="op"><button data-a="arV" aria-pressed="${E.arV&&E.ventA&&!E.ventF}">Ver o ar passando</button><button data-a="ventA" aria-pressed="${E.ventA}">Mostrar aberturas</button></div><p>Azul é ar fresco entrando embaixo. Laranja é ar quente saindo em cima.</p><h3>Dia de poeira</h3><div class="op"><button data-a="abr" aria-pressed="${!E.ventF}">Abertas</button><button data-a="fec" aria-pressed="${E.ventF}">Fechadas</button></div><h3>Ir ver de perto</h3><div class="op">${VER.map((v,i)=>`<button data-a="ver" data-i="${i}">${v[0]}</button>`).join('')}</div><table>${VER.map(v=>`<tr><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}</table><p>As de baixo ficam a 30 cm do chão. As duas do janelão ficam a 10 cm, por baixo da escada: o ar entra ali e sobe pela escada até o 2º andar.</p>`],
ir:()=>['Ir para',bts('ir',IR.map(x=>x[0]),-1)+'<h3>Sem mexer em nada</h3><div class="op"><button data-a="pas">Passeio automático pela casa</button><button data-a="cor">Abrir a casa por cima</button></div>'],
med:()=>['Medidas',`<div class="op"><button data-a="rot" aria-pressed="${E.rot}">Mostrar medidas na tela</button></div><table>${COM.map(c=>`<tr><td>${c.k}</td><td>${medC(c)}<br>altura ${br(c.h)} m</td></tr>`).join('')}${Object.keys(CURTO).map(k=>`<tr><td>${PORTA[k].nome}${PORTA[k].corre?', de correr':''}</td><td>${br(PORTA[k].w)} × ${br(PORTA[k].h)} m</td></tr>`).join('')}<tr><td>Portão do carro</td><td>${br(cz1-cz0)} m de passagem<br>duas folhas de ${br((cz1-cz0)/2)} m</td></tr><tr><td>Escada</td><td>14 espelhos de ${br(LJ/14*100,1)} cm<br>largura 1,00 m, dois patamares de concreto de 1 × 1 m<br>3, 4 e 4 degraus de madeira, piso de 26 a 27 cm</td></tr><tr><td>Vidro fumê entre a sala e o quarto</td><td>${br(Rt-T-BX[1])} × ${br(H-LJ)} m<br>da porta do banheiro até a coluna</td></tr><tr><td>Vidro fumê entre a entrada e o quarto</td><td>${br(F-B-2*T-1)} × ${br(H-LJ)} m<br>do pilar até 1 m do muro</td></tr><tr><td>Janelão fumê da escada</td><td>${br(F-B-.3)} × ${br(JT-LJ)} m<br>dois vidros, divisória no meio</td></tr><tr><td>Laje do quarto</td><td>a ${br(LJ)} m do chão</td></tr><tr><td>Guarda-corpo</td><td>em cima: cabos de aço em pé, a cada 10 cm,<br>da laje até a viga do teto<br>na escada: metalon preto, madeira no corrimão<br>e cabos de aço, 1,10 m de altura</td></tr><tr><td>Fachada</td><td>frente ${br(F-Z0+2*T+.5)} m, lateral ${br(FX-M+T+.4)} m, fundos ${br(B-Z0+.5)} m<br>de 2,95 a ${br(FT)} m de altura<br>50 cm para fora na rua e na lateral,<br>40 cm nos fundos,<br>${br(FX-XD-T)} m em cima da porta</td></tr><tr><td>Faixa do andar de cima</td><td>30 cm para fora, 90 cm de altura<br>${br(FT2)} m no ponto mais alto</td></tr><tr><td>Telhado</td><td>caída de 5% da frente para os fundos;<br>em cima da entrada, para a frente</td></tr><tr><td>Viga em cima das portas</td><td>${br((H-2.95)*100,0)} cm, de 2,95 a ${br(H)} m</td></tr><tr><td>Forro</td><td>junta de ${br(JD*100,1)} cm em volta</td></tr><tr><td>Pilar do corredor</td><td>15 × 15 cm, 2,50 m de altura<br>passagem com ${br(BX[1]-M-3*T)} m livres</td></tr><tr><td>Paredes</td><td>15 cm</td></tr><tr><td>Terreno</td><td>10 × 25 m<br>casa a 2 m da rua</td></tr></table><p>Medida livre, de parede a parede por dentro, tirada do modelo. Confira na obra antes de comprar ou cortar.</p>`]};
let menu=false;
function abrePainel(k){painel=k;const f=$('folha');f.hidden=!k;if(k){const[t,h]=FOLHA[k](),y=f.scrollTop;f.innerHTML=`<h2>${t}<button id="fecha">Fechar</button></h2>${h}`;f.scrollTop=f.dataset.k===k?y:0;f.dataset.k=k}ui()}
$('folha').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='fecha')return abrePainel('');const a=b.dataset.a,i=+b.dataset.i,p=PORTA[pSel];
if(a==='qp'){pSel=Object.keys(CURTO)[i];const q=PORTA[pSel];if(modo!=='andar')vaiModo('andar');q.alvo=0;coloca(q.ver[0],q.ver[1],q.y,q.ver[2])}
if(a==='mo'){E.portas[pSel][0]=i;fazPorta(p)}if(a==='cm'){E.portas[pSel][1]=i;acorda()}
if(a==='todas'){for(const k in E.portas){E.portas[k]=[...E.portas[pSel]];fazPorta(PORTA[k])}aviso('Todas as portas trocadas')}if(a==='ab')abre(p,p.alvo?0:1);
if(a==='ab2'){aba=i;abrePainel(painel);$('folha').scrollTop=0;return}if(a==='fc'){E.fac=i;verFora()}if(a==='mu'){E.mur=i;verFora()}if(a==='tl')E.tl=i;if(a==='ti'){E.ti=i;verDentro()}if(a==='zo'){ligaZona(b.dataset.i);return abrePainel(painel)}if(a==='tf')E.tf=i;if(a==='fo'){E.fora=i;verFora()}if(a==='de'){E.dentro=i;verDentro()}if(a==='pi')E.piso=i;if(a==='lu'){E.luz=i;sombra=true}if(a==='rot')E.rot=!E.rot;
if(a in E&&a[0]==='m'||a==='ventA'||a==='guarda'||a==='corr'||a==='led'||a==='jardim'||a.startsWith?.('ind')){E[a]=!E[a];if(a.startsWith('ind'))verDentro();salva();abrePainel(painel);aviso('Atualizando a casa');setTimeout(()=>constroi(),30);return}
if(a==='te'){E.telha=i;salva();abrePainel(painel);aviso('Trocando a telha');setTimeout(()=>constroi(),30);return}
if(a==='ver'){vaiModo('andar');coloca(...VER[i][2]);return abrePainel('')}
if(a==='arV'||a==='abr'||a==='fec'){const f0=E.ventF,m0=E.ventA;if(a==='arV'){E.arV=!soprando();if(E.arV){E.ventA=true;E.ventF=false}}else E.ventF=a==='fec';salva();abrePainel(painel);acorda();if(E.ventF!==f0||E.ventA!==m0){aviso(E.ventF?'Fechadas: a poeira fica lá fora':'Aberturas abertas');setTimeout(()=>constroi(),30)}return}
if(a==='ir'){const q=IR[i][1];vaiModo('andar');coloca(...q);if(IR[i][0]==='Escada'||IR[i][0]==='Gaveteiro')abre(PORTA.escada,1);painel='';return abrePainel('')}if(a==='pas')return passeio();if(a==='cor'){vaiModo('fora');verCorte=true;return abrePainel('')}
salva();abrePainel(painel)};
for(const k of['portas','cores','luz','ar','ir','med'])$('b-'+k).onclick=()=>{const p=modo==='andar'&&perto();if(k==='portas'&&p&&!p.ext)pSel=p.k;abrePainel(painel===k?'':k)};
for(const k of['fora','andar','planta'])$('m-'+k).onclick=()=>{if(k==='andar'&&modo!=='andar'&&!J.ja){J.ja=1;coloca(...[2.6,.1,0,.75])}vaiModo(k)};
$('menu').onclick=()=>{menu=!menu;ui()};$('a0').onclick=()=>{andarP=0;panX=panZ=0;sombra=true;ui()};$('a1').onclick=()=>{andarP=1;panX=panZ=0;sombra=true;ui()};$('fatiax').onclick=()=>{$('fatia').value=5.6;verCorte=false;sombra=true;ui()};$('fatia').oninput=()=>{sombra=true;acorda()};
$('mapa').onclick=e=>{if(J.voo)pousa();const r=mc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*372,y=(e.clientY-r.top)/r.height*318,wx=(x-16)/36+L,wz=(y-22)/36+Z0,g=J.g>1.3?LJ:0,q=chaoEm(wx,wz,g);if(Math.abs(q-g)<.3&&!choque(wx,wz,q))coloca(wx,wz,q,J.yaw);else aviso('Aí tem parede ou móvel. Toque num espaço livre.')};
document.querySelectorAll('[data-k]').forEach(b=>{if(b.tagName!=='BUTTON')return;const k=b.dataset.k,on=v=>{TEC[k]=v;b.classList.toggle('on',!!v);if(v)acorda()};b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}on(1)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>on(0);b.oncontextmenu=e=>e.preventDefault();b.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')on(1)};b.onkeyup=b.onblur=()=>on(0)});
// joystick: quanto mais longe do centro, mais rapido anda
function fazJoy(joy,bola,poe,lim){let jid=null,tl=0;const vigia=()=>{clearTimeout(tl);if(lim&&jid!==null)tl=setTimeout(solta,lim)};
const vai=(x,y)=>{const m=joy.clientWidth*.37;let d=Math.hypot(x,y),k=d>m?m/d:1;bola.style.transform=`translate(calc(-50% + ${(x*k*.62).toFixed(1)}px),calc(-50% + ${(y*k*.62).toFixed(1)}px))`;const f=Math.min(1,d/m),g=f<.14?0:(f-.14)/.86;poe(d?x/d*g:0,d?y/d*g:0);if(g)acorda()};
const mexe=e=>{const r=joy.getBoundingClientRect();vai(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)};
const solta=()=>{jid=null;clearTimeout(tl);joy.classList.remove('on');vai(0,0)};
joy.onpointerdown=e=>{e.preventDefault();jid=e.pointerId;vigia();try{joy.setPointerCapture(jid)}catch(x){}joy.classList.add('on');mexe(e)};
joy.onpointermove=e=>{if(e.pointerId!==jid)return;if(e.pointerType==='mouse'&&!e.buttons)return solta();vigia();mexe(e)};joy.onpointerup=joy.onpointercancel=joy.onlostpointercapture=e=>{if(e.pointerId===jid)solta()};joy.oncontextmenu=e=>e.preventDefault();
// o iPhone as vezes nao avisa que o dedo saiu: confere em todo toque da tela se ainda ha dedo neste joystick
const fim=e=>{if(e.pointerId===jid)solta()};for(const t of['pointerup','pointercancel'])addEventListener(t,fim,true);
const confere=e=>{if(jid!==null&&![...e.touches].some(t=>joy.contains(t.target)))solta()};for(const t of['touchstart','touchend','touchcancel'])addEventListener(t,confere,{capture:true,passive:true});
return solta}
// tela cheia de verdade, onde o navegador deixa (Android e computador)
if(document.fullscreenEnabled&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches){const c=$('cheia');c.hidden=false;c.onclick=()=>{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen({navigationUI:'hide'});p?.catch?.(()=>aviso('Este navegador não deixou'))};document.addEventListener('fullscreenchange',()=>{const f=!!document.fullscreenElement;c.setAttribute('aria-pressed',f);c.setAttribute('aria-label',f?'Sair da tela cheia':'Tela cheia');ajeita()})}
// tela limpa: some tudo, ficam so os joysticks clarinhos e o olho para voltar
$('olho').onclick=()=>{const l=document.body.classList.toggle('limpa');$('olho').setAttribute('aria-pressed',l);$('olho').setAttribute('aria-label',l?'Mostrar os botões':'Esconder os botões');if(l&&painel)abrePainel('');acorda()};
// a legenda dos joysticks some depois do primeiro uso
let usado=0;const usei=()=>{if(!usado)usado=setTimeout(()=>document.body.classList.add('usou'),2500)};
const solta1=fazJoy($('joy'),$('bola'),(x,y)=>{TEC.jx=x;TEC.jy=y;if(x||y)usei()});
// segundo joystick: so o olhar. Lados giram, para cima olha para cima, para baixo olha para baixo; a altura fica travada nos olhos
const solta2=fazJoy($('joy2'),$('bola2'),(x,y)=>{TEC.gx=Math.abs(x)<Math.abs(y)*.25?0:x;TEC.ol=Math.abs(y)<Math.abs(x)*.5?0:-y},8000);
const joySolta=()=>{solta1();solta2()};addEventListener('pagehide',joySolta);document.addEventListener('visibilitychange',()=>{if(document.hidden)joySolta()});
let verCorte=false;
const MAPK={KeyW:'f',ArrowUp:'f',KeyS:'b',ArrowDown:'b',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr',KeyQ:'tl',KeyE:'tr',KeyR:'su',KeyF:'de',PageUp:'su',PageDown:'de'};
addEventListener('keydown',e=>{const k=MAPK[e.code];if(!k||modo==='planta'||e.target.tagName==='INPUT')return;e.preventDefault();TEC[k]=1;acorda()});addEventListener('keyup',e=>{const k=MAPK[e.code];if(k)TEC[k]=0});addEventListener('blur',()=>{joySolta();for(const k in TEC)TEC[k]=0});
const PT=new Map();let pin=0;cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch(x){}if(guiado&&modo==='fora')paraTudo();PT.set(e.pointerId,[e.clientX,e.clientY]);pin=0};cv.onpointerup=cv.onpointercancel=e=>{PT.delete(e.pointerId);pin=0};
const zoom=k=>{if(modo==='fora')distA=Math.max(6,Math.min(25,distA*k));if(modo==='planta')zoomP=Math.max(.6,Math.min(4,zoomP/k));acorda()};
cv.onpointermove=e=>{const o=PT.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];PT.set(e.pointerId,[e.clientX,e.clientY]);
if(PT.size===2&&modo!=='andar'){const[a,b]=[...PT.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)zoom(pin/d);pin=d;return}
if(modo!=='planta'){arX+=dx;arY+=dy}else{const s=.0155/zoomP*(andarP?.6:1);panX=Math.max(-6,Math.min(6,panX-dx*s));panZ=Math.max(-6,Math.min(6,panZ-dy*s))}acorda()};
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.1:.9)},{passive:false});
// virar o celular: o iPhone avisa antes de terminar, entao confere de novo ate a tela assentar
const ajeita=()=>{ui();for(const t of[120,350,800])setTimeout(acorda,t)};addEventListener('resize',ajeita);addEventListener('orientationchange',ajeita);if(window.visualViewport)visualViewport.addEventListener('resize',ajeita);if(window.ResizeObserver)new ResizeObserver(()=>acorda()).observe(cv);

// só desenha quando algo muda; baixa a resolução se o aparelho for lento
let bons=0,subiu=false,teto=1,qps=60,rod=false,ant=0,lento=0,qd=0,bom=false;
function acorda(){sujo=true;if(!rod&&bom){rod=true;ant=0;requestAnimationFrame(loop)}}
function loop(t){const bruto=ant?(t-ant)/1000:.016,dt=Math.min(.05,bruto);ant=t;const mex=passo(dt);if(mex||sujo){sujo=false;desenha();if(modo==='andar')acoes()}
if(mex){qd++;if(bruto>.029)lento++;if(bruto<.5)qps+=(1/Math.max(bruto,.004)-qps)*.08;if(qd>=12){if(lento>6&&escM>.45){if(subiu)teto=Math.max(.45,escM*.86);escM=Math.max(.45,escM*.8);bons=0;subiu=false}else if(!lento&&++bons>=12&&escM<teto){escM=Math.min(teto,escM*1.15);bons=0;subiu=true}else if(lento)bons=0;qd=lento=0}escR=escM;requestAnimationFrame(loop)}else if(sujo)requestAnimationFrame(loop);else{rod=false;if(escR<1){escR=1;clearTimeout(tNit);tNit=setTimeout(()=>{if(!rod)desenha();},160)}}}
let tNit;
function termina(){DUROK=DUR;casaM=malha(mv,casaM);vidroM=malha(mg,vidroM);mv=mg=[];for(const k in PORTA)fazPorta(PORTA[k]);solidos()}
let vezC=0;
function constroi(){const v=++vezC,g=monta();(function parte(){if(v!==vezC)return;const t=performance.now();let q;do q=g.next();while(!q.done&&performance.now()-t<14);if(!q.done)return setTimeout(parte,4);termina();const p=PORTA;for(const k in p)if(!p[k].alvo&&modo==='andar'&&choque(J.x,J.z,J.g)&&noVao(p[k]))p[k].alvo=1;sai();acorda()})()}
// se um movel aparecer em cima da pessoa, leva para o espaco livre mais perto
function sai(){if(modo!=='andar'||auto||!choque(J.x,J.z,J.g))return;for(let d=.1;d<3;d+=.1)for(let a=0;a<16;a++){const x=J.x+d*Math.cos(a*.3927),z=J.z+d*Math.sin(a*.3927);if(!choque(x,z,J.g)&&Math.abs(chaoEm(x,z,J.g)-J.g)<.3){J.x=x;J.z=z;return}}}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();bom=false});cv.addEventListener('webglcontextrestored',()=>{casaM=vidroM=null;for(const k in PORTA){const p=PORTA[k];p.mo=p.mv=p.mb=null}inicia();for(const _ of monta());termina();bom=true;rod=false;sombra=true;acorda()});
const h=window.claude?.hot;h?.snapshot?.(()=>({E,J:[J.x,J.z,J.g,J.yaw],modo}));
function comeca(d){if(d?.E)aplica(d.E);if(d?.J&&d.modo==='andar'){modo='andar';J.ja=1;coloca(...d.J)}
try{inicia()}catch(e){console.error(e);return falha('Este aparelho não conseguiu abrir o 3D. Tente em outro celular ou no Chrome.')}
const g=monta(),t0=performance.now();let k=0;(function pedaco(){const t=performance.now();let r;do{r=g.next();if(r.value)k=r.value}while(!r.done&&performance.now()-t<40);$('cbar').style.width=Math.min(96,5+k/110)+'%';if(!r.done)return setTimeout(pedaco,0);termina();bom=true;$('carga').hidden=true;ui();setTimeout(comCorte,900);aoVivo();window.casaPronta={ms:performance.now()-t0,k}})()}
function olhandoPara(){if(modo!=='andar')return'';let m='',d0=.75;const f=[-Math.sin(J.yaw),-Math.cos(J.yaw)],v=(n,x,z,l)=>{const dx=x-J.x,dz=z-J.z,d=Math.hypot(dx,dz);if(d<.3||d>l)return;const c=(dx*f[0]+dz*f[1])/d;if(c>d0){d0=c;m=n}};
for(const k in PORTA){const p=PORTA[k];if(Math.abs(p.y-J.g)<1)v(p.nome,p.cx,p.cz,5)}if(J.g>1.3||onde()?.k==='Escada')v('Janelão',L,(B+F)/2,5);return m}
async function aoVivo(){try{const db=await window.claude?.use?.('db');if(!db)return;const ref=db.doc('controle/comando'),est=db.doc('controle/tela');let ult=null;
let foi='',tDiz=0,fazendo=false,extra={};
const est1=()=>({modo,lugar:modo==='andar'?(onde()?.k||(J.x>xm?'Rua':J.x>XD?'Frente da casa':'Quintal')):modo==='planta'?'Planta':'Por fora',x:+J.x.toFixed(1),z:+J.z.toFixed(1),olhando:olhandoPara(),painel,passeio:!!(guiado||auto),portasAbertas:Object.keys(PORTA).filter(k=>PORTA[k].alvo),visivel:!document.hidden,quadros:Math.round(qps),nitidez:+escM.toFixed(2)});
// grava uma coisa por vez, e so quando muda
const diz=async x=>{Object.assign(extra,x);if(fazendo)return;fazendo=true;try{const d=est1();foi=JSON.stringify(d);await est.set({...d,...extra,quando:Date.now()})}catch(e){}fazendo=false};
setInterval(()=>{if(ult===null)return;const agora=Date.now(),d=JSON.stringify(est1());if(!document.hidden&&(d!==foi||agora-tDiz>25000)){tDiz=agora;diz({})}},3000);
document.addEventListener('visibilitychange',()=>diz({}));
ref.onSnapshot(q=>{const d=q.exists?q.data():null,n=d?+d.n||0:0,prim=ult===null;if(n===ult)return;ult=n;if(prim){if(!d||Date.now()-n>90000)return diz({aberto:1})}
if(d&&Array.isArray(d.passos)){comanda(JSON.parse(JSON.stringify(d.passos)));if(d.aviso)aviso(String(d.aviso).slice(0,80));diz({recebido:n})}},()=>{})}catch(e){}}
window.casa={escala(v){escM=escR=v},erroGl:()=>gl.getError(),get orb(){return[th,ph,dist,oy]},rodeia,foraDaCasa,pousa,comanda,TOUR,rota,caminhoAte,PORTAS:PORTA,get guiado(){return guiado},IR,J,E,PORTA,TEC,coloca,anda,choque,chaoEm,segue,SOBE,PASSEIO,vaiModo,acorda,abre,get auto(){return auto},desenha,px(){const b=new Uint8Array(4);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b)}};
h?.ready?h.ready(comeca):comeca(h?.data);
}}
