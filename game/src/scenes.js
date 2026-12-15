(function (root) {
'use strict';
// All artwork is laid out in the same 640 × 480 chart coordinates as the cursor.
const ink='#19162f', umber='#482439', brass='#ecae53', sun='#ffe59a', ivory='#fff2c8',
  rose='#ef776c', moss='#66c39c', blue='#74cde1', deep='#193159', dusk='#514069';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const seed=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
const paint=c=>c[0]==='~'?'url(#'+c.slice(1)+')':c;
const style=(f,s,w)=>' fill="'+paint(f)+'" stroke="'+paint(s)+'" stroke-width="'+w+'"';
const P=(d,f='none',s=ink,w=2)=>'<path d="'+d+'"'+style(f,s,w)+'/>';
const L=(d,s=brass,w=1.5)=>P(d,'none',s,w);
const R=(x,y,b,h,f,s=ink,w=2,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" rx="'+r+'"'+style(f,s,w)+'/>';
const C=(x,y,r,f,s=ink,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+style(f,s,w)+'/>';
const E=(x,y,a,b,f,s=ink,w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+style(f,s,w)+'/>';
const G=(x,y,body,k=1,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+k+')">'+body+'</g>';
const fade=(a,b)=>'<g opacity="'+a+'">'+b+'</g>';
const T=(x,y,text,n=14,f=ivory)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+n+'" font-family="Georgia,serif" letter-spacing="1" font-weight="bold" fill="'+f+'">'+text+'</text>';
const dot=(x,y,r=2,f=sun)=>C(x,y,r,f,'none');
const gem=(x,y,r=7,c=sun)=>G(x,y,P('M0 -10Q1 -1 7 0Q1 1 0 10Q-1 1 -7 0Q-1 -1 0 -10',c,'none'),r/10);
const halo=(x,y,r,shade='~glow')=>dot(x,y,r,shade);
const gradient=(id,colors,axis='')=>{
  const tag=axis==='o'?'radialGradient':'linearGradient';
  return '<'+tag+' id="'+id+'" '+(axis==='o'?'cx="34%" cy="25%" r="78%"':axis==='x'?'':'x2="0%" y2="100%"')+'>'+
    colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>';
};
function defs(){
  return '<defs>'+
  gradient('sky','14163d 32357a 7660a7 d17794 ffbe79')+
  gradient('night','0d163b 263675 39669a 76afbb f6b792')+
  gradient('morning','4d5197 cb78a4 ff9976 ffe89e')+
  gradient('wall','171632 30325a 55416b 352543')+
  gradient('wood','bc6141 7e3940 4d2639 2f1d36')+
  gradient('table','ce764b 9c4540 542a3d')+
  gradient('gold','fff2ac f2ae4c b55029 f4a64d 81402e')+
  gradient('metal','773340 dda044 ffe699 c66d32 773243','x')+
  gradient('pole','201e3a 43628b 29365b 11142e','x')+
  gradient('tube','243257 5090ad 315881 25365d 14152f 38537d')+
  gradient('leaf','b7d778 419779 15556a')+
  gradient('green','81d8a8 25827e 113f57','o')+
  gradient('wine','ffbd71 e85554 a72c4b 53213f','o')+
  gradient('drape','721f47 d34d54 8f2548 521a40 b03953 521936','x')+
  gradient('glass','e6ffdc 69dbde 286ea0 203568','o')+
  gradient('moon','fffbd5 ffe296 ffbb56','o')+
  gradient('orb','fff5a4 fdc346 eb6b26 b93b45','o')+
  gradient('violet','ffe6ac da83c1 844a9a 402e76','o')+
  gradient('paper','fff2bd eec687 c67c4f')+
  gradient('porcelain','ffffdf b5e5da 6397b3')+
  gradient('lamp','ffffca ffd856 ff6a2e','o')+
  many(3,i=>'<radialGradient id="'+['glow','aura','mist'][i]+'"><stop stop-color="'+['#ffbf39','#80fff8','#ff9ecd'][i]+'" stop-opacity=".58"/><stop offset="1" stop-color="'+['#ff831a','#52c4ff','#bb77f3'][i]+'" stop-opacity="0"/></radialGradient>')+
  '<pattern id="line" patternUnits="userSpaceOnUse" width="7" height="7">'+L('M0 7L7 0','#34193955',1)+'</pattern>'+
  '<pattern id="tile" width="38" height="48" patternUnits="userSpaceOnUse">'+L('M0 0L38 48M0 48L38 0','#ef9e6533',1)+gem(19,24,5,'#ffca7880')+'</pattern>'+
  '<pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">'+L('M0 22V0H22','#99e2eb66',1.5)+'</pattern>'+
  '<pattern id="trim" width="32" height="12" patternUnits="userSpaceOnUse">'+L('M0 6L8 1L16 6L24 11L32 6M0 6L8 11L16 6L24 1L32 6',brass,1)+dot(8,6,1.4)+dot(24,6,1.4)+'</pattern></defs>';
}
function stars(n=90,h=280,initial=11){
  const a=seed(initial);
  return many(n,i=>{
    let x=Math.round(a()*640),y=Math.round(a()*h);
    return i%8 ? dot(x,y,.55+a()*1.15,[ivory,'#a6d6ff',sun][i%3]) : gem(x,y,3+a()*6,i%3?sun:ivory);
  });
}
function moon(x,y,r,full=false) {
  return G(x,y,halo(0,0,110)+C(0,0,60,'none','#ffe1a65c',1)+
    (full?C(0,0,46,'~moon',ivory,1.6)+fade(.25,dot(-17,14,7,brass)+dot(-7,23,4,brass)+dot(16,-15,8,brass)):
    P('M20 -42A46 46 0 1 0 44 10C-4 29 -27 -26 20 -42','~moon',sun,1)+gem(22,-14,10,ivory)),r/46);
}
function comet(x,y,k=1) {
  return G(x,y,fade(.45,P('M0 0Q45 -39 170 -47Q62 -29 4 5','#ffd8c7','none'))+L('M2 1Q58 -33 143 -42M13 1Q47 -15 74 -20',ivory,1.2)+halo(0,0,39)+gem(0,0,14,ivory)+dot(0,0,4,ivory),k);
}
function hills(y,light=false) {
  const a=seed(79);
  return G(0,y,P('M0 -31L60 -76L110 -47L164 -83L217 -46L255 -62L306 -26L370 -61L413 -44L499 -84L551 -51L620 -71L640 -53V170H0Z',light?'#bb6380':'#54457e','none')+
    P('M0 -22L86 -42L146 -14L193 -36L264 -9L324 -43L408 -22L472 -51L556 -19L640 -52V170H0Z',light?'#92476e':'#363567','none')+
    many(36,i=>{
      const h=~~(a()*44),col=i%3===0?'#393060':'#262652';
      return G(i*19-9,5-h+Math.round(Math.sin(i/3)*13),
        R(0,0,22,130,col,ink,1)+P('M-3 1L11 -'+(i%6?10:33)+'L25 1Z',col,ink,1)+
        (i%6?'':L('M11 -33V-46',ink,1)+dot(11,-47))+
        many(6,j=>R(4+10*(j%2),7+13*~~(j/2),4,6,a()>.37?'#ffb760':dusk,'none',0,1)));
    })+P('M0 27Q133 -15 290 39T640 8V190H0','#181936','none'));
}
function rosette(x,y,r,n=24) {
  return G(x,y,C(0,0,r,'none',brass,1)+C(0,0,r-6,'none',brass,1)+
    many(n,i=>G(0,0,L('M0 -'+r+'v'+(i%3?4:9),sun,1)+(i%3?'':gem(0,15-r,4)),1,360*i/n)));
}
function gear(x,y,r,n=14){
  return G(x,y,many(n,i=>G(0,0,R(-5,-49,10,14,'~gold',ink,2,1),1,360*i/n))+
    C(0,0,40,'~metal',ink,3)+C(0,0,31,umber)+C(0,0,27,deep)+
    many(6,i=>G(0,0,R(-4,-29,8,27,'~metal',ink,1,2)+dot(0,-35,2),1,i*60))+
    C(0,0,13,'~gold')+C(0,0,6,umber)+L('M-3 3L3 -3',sun,2),r/49);
}
function moth(x=0,y=0,k=1,color='~moon',angle=0) {
  let wing=P('M1 2Q10 1 25 5Q25 22 12 21L2 12Z',color)+
    P('M1 -4Q10 -23 34 -21Q36 -8 28 -1Q27 6 20 5L3 2Z',color)+
    P('M6 -2Q16 -16 31 -18Q30 -6 23 0Q14 6 6 -2',umber,'none')+
    L('M5 -2L29 -17M8 4L20 16M6 5L10 16',brass,1.2)+
    C(19,-7,5,color,brass,1)+dot(19,-7,2,ink)+dot(15,11,3,umber)+
    L('M1 -6Q5 -17 11 -16',ink,1.6);
  return G(x,y,wing+G(0,0,wing,'-1 1')+E(0,3,3.3,13,'~metal',ink,1.6)+C(0,-7,3.8,brass,ink,1.5),k,angle);
}
function lantern(x,y,k=1,h=145) {
  return G(x,y,L('M0 -'+h+'V-37',ink,4)+L('M1 -'+h+'V-37',brass,1)+
    halo(0,0,84)+C(0,-32,7,'none',ink,4)+C(0,-32,7,'none',brass,1.8)+
    P('M-21 -16Q-8 -20 -7 -28H7Q8 -20 21 -16L18 -12H-18Z','~gold')+
    P('M-17 -12H17L13 19H-13Z','~lamp',umber,3)+
    L('M-9 -12L-7 19M9 -12L7 19',umber,2)+gem(0,4,12,'#ffffde')+
    R(-21,-16,42,5,'~gold',ink,1.7,2)+R(-17,17,34,6,'~gold',ink,1.7,2)+
    P('M-12 23Q0 43 12 23','~metal')+dot(0,32,3),k);
}
function book(x,y,h=66,w=18,c='#3c7493',a=0) {
  return G(x,y,R(-w/2,-h,w,h,c,ink,2,2)+L('M'+(3-w/2)+' '+(4-h)+'V-2','#ffffff44',2)+
    [-6,-10,7-h,12-h].map(v=>L('M'+(2-w/2)+' '+v+'h'+(w-4),brass,1.5)).join('')+gem(0,-h/2,Math.min(7,h/6)),1,a);
}
const books=(x,y,n)=>many(n,i=>book(x+17*i,y,[63,77,56,71,70][i%5],17,['#ad3f50','#297277','#684375','#355792','#b6643c'][i%5]));
function ledge(y,h=18,x=0,w=640) {
  return G(x,y,R(0,0,w,h,'~wood',ink,2.5,2)+L('M2 3H'+(w-2),brass,2)+
    L('M0 '+(h-4)+'h'+w,umber,2)+many(~~(w/36),i=>dot(14+i*36,h/2+1,1.4,brass)));
}
function table(y=389){
  return R(0,y,640,500-y,'~table')+many(6,i=>L('M0 '+(y+10+i*16)+'h640','#54223999',1.3))+
    many(15,i=>L('M'+(i*137%620)+' '+(y+5+(i*17)%64)+'q18 -3 50 -1t48 0','#ffc97b66',1.3))+
    ledge(458,23)+R(0,464,640,12,'~trim','none');
}
function plaque(x,y,w,h,text,n=16,c=deep) {
  return G(x,y,R(-w/2,-h/2,w,h,'~gold',ink,2.5,5)+R(4-w/2,4-h/2,w-8,h-8,c,umber,1,4)+
    dot(9-w/2,0,1.6)+dot(w/2-9,0,1.6)+T(0,n*.34,text,n));
}
function paper(x,y,w,h,a=0) {
  return G(x,y,R(-w/2+3,5-h/2,w,h,'#180f2f66','none')+R(-w/2,-h/2,w,h,'~paper',umber,1.7,2)+
    R(5-w/2,5-h/2,w-10,h-10,'none','#a25c49',1)+
    many(5,i=>L('M'+(10-w/2)+' '+(11+i*5-h/2)+'q9 -2 14 0t'+(i*47%17+4)+' 0','#b87556',1)),1,a);
}
function compass(x,y,r=25,angle=0,col=umber) {
  return G(x,y,C(0,0,24,'none',col,1)+C(0,0,18,'none',col,1)+
    many(8,i=>G(0,0,P('M0 -28L-4 -4L0 0L4 -4Z',i%2?brass:col,col,1)+P('M0 -28V0L4 -4Z',sun,col,.6),i%2?.65:1,45*i))+
    dot(0,0,3,brass),r/25,angle);
}
function bottle(x,y,k=1,c='~glass',type=0){
  return G(x,y,E(0,0,23,5,'#23133377','none')+
    P(type?'M-6 -49H6V-32L22 -6Q24 0 16 0H-16Q-24 0 -22 -6L-6 -32Z':'M-7 -49H7V-38Q26 -27 14 -2Q0 4 -14 -2Q-26 -27 -7 -38Z',c)+
    R(-7,-57,14,11,'~wood',ink,1.5,2)+R(-10,-51,20,6,'~gold',ink,1.5,2)+
    L(type?'M-11 -19L-16 -9':'M-9 -31Q-16 -26 -13 -17',ivory,2.4)+C(1,-16,8,'~paper',umber,1)+gem(1,-16,6,umber),k);
}
function cup(x,y,k=1,c='~porcelain'){
  return G(x,y,E(0,0,38,8,'~porcelain')+E(0,-2,29,4,'none',brass,1.7)+
    C(25,-19,10,'none',ink,7)+C(25,-19,10,'none',sun,4)+
    P('M-26 -29Q-24 -5 -8 -3H8Q24 -5 26 -29Z',c)+
    E(0,-29,26,6,'~gold')+E(0,-28,21,3,umber,'none')+gem(0,-15,7,brass)+
    L('M-9 -39C-18 -52 4 -52 -5 -66M6 -38C-2 -47 16 -51 8 -60','#fff4d980',2),k);
}
function candle(x,y,h=59,k=1){
  return G(x,y,E(0,0,24,6,'~gold')+R(-11,-h,22,h-4,'~paper',umber,2,3)+
    G(0,-h,P('M-11 1Q-1 -6 11 1V16Q7 22 5 10Q2 3 -1 14V25Q-6 28 -6 17Q-6 10 -11 12Z',ivory,'#c7854f',1.2)+
    L('M0 0V-9',ink,2)+halo(0,-13,64)+P('M0 -7Q-12 -11 1 -32Q14 -11 0 -7','~lamp',brass,1)+gem(0,-14,6,ivory))+
    R(-15,-9,30,6,'~gold',ink,1.3,3),k);
}
function leaf(x,y,k=1,a=0,c='~leaf'){
  return G(x,y,P('M0 0Q-22 -15 -3 -44Q17 -29 12 -15Q10 -5 0 0Z',c,ink,1.5)+
    L('M0 -1L-3 -36M-1 -11L-9 -20M-2 -17L8 -28M-3 -25L-7 -30','#d9f9aa99',1.2),k,a);
}
function flower(x,y,k=1,c='~wine',n=6) {
  return G(x,y,many(n,i=>G(0,0,E(0,-9,5.5,10,c,umber,1.3),1,i*360/n))+C(0,0,6,'~moon',umber,1.2)+dot(0,0,2,brass),k);
}
function bush(x,y,k=1,flowers=false){
  return G(x,y,many(11,i=>leaf((i*7%13)-7,0,.8+(i*5%7)*.18,(i*68%190)-94,['~green','~leaf','#27817d'][i%3]))+
    (flowers?flower(19,-31,.76)+flower(-21,-48,.9,'~moon')+flower(-16,-21,.6,'~violet'):''),
  k);
}
function pot(x,y,k=1,flowers=false,c='~wood'){
  return G(x,y,E(0,-1,33,7,'#1a112c77','none')+bush(0,-42,1.03,flowers)+
    P('M-28 -38L-20 -3Q0 4 20 -3L28 -38Z',c)+R(-32,-46,64,13,'~gold',ink,2,3)+
    L('M-23 -27H23M-20 -8H20',brass,1.6)+gem(0,-18,9)+dot(-13,-18,2)+dot(13,-18,2),k);
}
function vine(x,y,k=1,angle=0){
  return G(x,y,L('M0 0C37 43 -37 77 5 135',ink,5)+L('M0 0C37 43 -37 77 5 135','#70a974',2)+
    many(10,i=>leaf(11*Math.sin(i*.6),13*i,.83-i*.035,135*(i%2?1:-1),i%3?'~green':'~leaf')),k,angle);
}
function scope(x,y,k=1,angle=-31){
  return G(x,y,
    P('M-116 -12H-53V12H-116Z','~metal')+R(-127,-18,21,36,'~tube',ink,3,4)+
    R(-105,-15,8,30,'~gold',ink,2,2)+R(-79,-20,85,40,'~tube',ink,3,3)+
    R(-80,-23,10,46,'~gold',ink,2,3)+R(-41,-25,75,50,'~gold',ink,3,2)+
    P('M-26 -24L139 -37V37L-26 24Z','~tube',ink,3)+
    L('M-17 -15L133 -25','#9be3ee99',3)+L('M-17 15L133 23',brass,1)+
    many(7,i=>G(3+i*18,0,i%2?dot(0,0,2,brass):gem(0,0,10,brass)))+
    many(3,i=>G([-27,18,108][i],0,R(-5,-[28,30,38][i],12,[56,60,76][i],'~gold',ink,2,3)+L('M-2 -21V20',sun,1.2)))+
    R(132,-41,24,82,'~gold',ink,3,4)+E(157,0,12,41,'~metal',ink,2.5)+E(159,0,8,34,'~glass')+
    E(161,-12,2.2,13,ivory,'none')+
    R(36,-47,8,19,'~metal')+R(79,-47,8,16,'~metal')+R(13,-57,85,15,'~tube',ink,2,3)+
    R(9,-59,10,19,'~gold',ink,2,2)+R(88,-61,13,23,'~gold',ink,2,3)+
    R(-68,21,9,11,'~gold')+C(-64,35,8,'~metal')+dot(-64,35,3,umber),k,angle);
}
function tripod(x,y,k=1){
  return G(x,y,many(3,i=>G(0,0,R(-10,33,20,141,'~metal',ink,3,3)+R(-11,67,22,78,'~wood',ink,2.5,3)+
    R(-13,134,26,12,'~gold',ink,2,2)+R(-13,161,26,13,'~tube',ink,2,3),1,(i-1)*29))+
    R(-26,9,52,46,'~metal',ink,3,8)+R(-33,41,66,13,'~gold',ink,2,3)+
    C(0,0,42,'~gold',ink,3)+C(0,0,34,deep)+rosette(0,0,32)+C(0,0,17,'~metal')+
    C(0,0,8,'~glass')+L('M-4 -3L-2 -5',ivory,2),k);
}
function chart(x,y,w,h,a=0) {
  return G(x,y,R(-w/2,-h/2,w,h,'~metal',ink,3,3)+R(5-w/2,5-h/2,w-10,h-10,deep,umber,2)+
    R(8-w/2,8-h/2,w-16,h-16,'~grid','none')+rosette(0,-1,Math.min(w,h)*.34)+
    G(0,0,L('M-35 9L-19 -8L-1 7L15 -17L30 -8M-1 7L6 21',ivory,1.3)+
    [[-35,9],[-19,-8],[-1,7],[15,-17],[30,-8],[6,21]].map(([x,y])=>gem(x,y,5)).join(''),w/106)+
    dot(12-w/2,12-h/2)+dot(w/2-12,12-h/2),1,a);
}
function clock(x,y,k=1) {
  return G(x,y,C(0,0,52,'~gold',ink,3)+C(0,0,44,'~paper',ink,2.5)+C(0,0,39,'none',umber,1)+
    many(24,i=>G(0,0,L('M0 -39v'+(i%2?4:8),umber,i%2?1:2.6),1,i*15))+
    T(0,-19,'XII',10,umber)+T(0,28,'VI',10,umber),k);
}
const hands=(a=28,k=1)=>G(0,0,G(0,0,L('M0 6V-28',ink,3),1,a)+L('M-16 -12L3 3',ink,4)+C(0,0,4,brass),k);
function cat(x,y,k=1) {
  return G(x,y,E(0,0,67,10,'#1c153b99','none')+
    P('M14 -4C100 13 36 -62 70 -64C88 -65 93 -33 80 -40C74 -45 81 -55 74 -53C68 -43 108 23 12 5Z','#34305a',ink,3)+
    P('M-27 -3Q-46 -21 -19 -57H18Q58 -11 30 -2Z','~tube',ink,3)+
    P('M-12 -45Q-30 -6 -13 0H10Q27 -16 7 -45Z','#ffe3b3',ink,1.5)+
    E(-15,-1,12,5,ivory)+E(12,-1,12,5,ivory)+
    R(-24,-51,45,12,'~wine',ink,2,4)+C(-2,-39,6,'~gold')+
    P('M-32 -63L-32 -93L-13 -80Q0 -84 12 -80L31 -94L30 -61Q27 -43 -1 -43Q-30 -44 -32 -63Z','#343459',ink,3)+
    P('M-26 -78L-26 -86L-18 -80M17 -79L26 -86L25 -76',rose,'none')+
    P('M-2 -70Q-3 -55 -22 -54Q0 -36 21 -55Q6 -54 -2 -70',ivory,'none')+
    E(-14,-64,6,7,sun)+E(13,-64,6,7,sun)+E(-14,-64,2,6,ink,'none')+E(13,-64,2,6,ink,'none')+
    P('M-5 -58H3L-1 -54Z',rose,umber,1)+L('M-38 -59L-19 -55M-36 -49L-17 -52M36 -59L19 -55M36 -49L17 -52',ivory,1.4),k);
}
function stripes(dots=false,c=brass) {
  return many(3,i=>dots?dot(i*12-12,0,3.7,c):L('M'+(i*12-16)+' 6l8 -12',c,4));
}
function flag(x,y,w,h,c) {
  return G(x,y,P('M-'+w+' 0H'+w+'V'+(h-20)+'L0 '+h+'L-'+w+' '+(h-20)+'Z',c)+
    L('M'+(6-w)+' 2V'+(h-24)+'L0 '+(h-8)+'L'+(w-6)+' '+(h-24)+'V2',brass,2)+
    R(-w-6,-3,w*2+12,8,'~gold',ink,2,3));
}
function drapes(){
  const side=P('M0 0H157Q119 126 31 216Q78 277 64 414H0Z','~drape',ink,3)+
    L('M150 0Q115 125 23 212Q68 277 55 391M135 0Q101 127 19 206',brass,2)+
    L('M102 0Q70 139 11 196M53 0Q54 112 6 184M12 233Q38 291 27 406','#521732',5)+
    R(-8,207,51,13,'~gold',ink,2,5)+L('M40 214Q56 217 49 239',brass,3)+
    P('M49 233L42 257L57 255Z','~metal');
  return side+G(640,0,side,'-1 1');
}
// A shift owns its centre, hit area and both states of its local drawing.
const shift=(x,y,r,kind,label,draw)=>({x,y,r,kind,label,
  apply({right,group}) { return group(x,y,draw(right)); }});
const scenes=[];
function add(name,log,diffs,draw){
  const i=scenes.length;
  const differences=diffs.map((d,j)=>({...d,id:(i+1)+'-'+(j+1)}));
  scenes.push({name,log,differences,draw});
}
function build(index,right=false,prefix=''){
  const scene=scenes[index];
  const item=n=>{
    const d=scene.differences[n];
    return d.apply({group:G,right:right===true || (Array.isArray(right)&&right.includes(d.id))});
  };
  const body=defs()+scene.draw(item);
  return '<svg viewBox="0 0 640 480" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">'+
    body.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)+'</svg>';
}

add('The Dome at Dusk','The first lantern wakes, and the great brass eye turns toward the returning comet.',[
  shift(116,111,31,'missing','Hanging star',b=>b?'':G(0,0,compass(0,0,22,0,brass)+dot(0,0,5,ivory))),
  shift(504,264,39,'colour','Curtain moth',b=>moth(0,0,.89,b?'~glass':'~moon',-18)),
  shift(213,421,31,'number','Chart number',b=>T(0,7,b?'09':'06',22,umber)),
  shift(413,72,27,'extra','Comet companion',b=>b?gem(0,0,14,ivory)+gem(12,8,6,sun):''),
  shift(68,299,33,'rotation','Small dial',b=>hands(b?130:32,.91)),
  shift(569,392,32,'size','Bottle label',b=>C(0,0,b?13:7,'~paper',umber,1.5)+gem(0,0,b?10:5,umber)),
  shift(204,253,34,'moved','Little moth',b=>moth(b?8:-8,b?-8:8,.52,'~moon',21)),
  shift(343,329,28,'pattern','Tripod inlay',b=>stripes(b,sun))
],d=>
  R(0,0,640,480,'~sky')+stars(139,312)+moon(255,94,44)+comet(341,68,.73)+hills(284)+
  many(5,i=>G(322,304,L('M0 -367V-318',brass,2),1,(i-2)*28))+
  P('M0 0H640V398H591V257C591 88 459 -7 324 -7C169 -7 49 95 49 257V398H0Z','~wall')+
  many(3,i=>L('M'+(44-i*20)+' 350V260A'+(278+i*20)+' '+(278+i*20)+' 0 0 1 '+(600+i*20)+' 260V350',i===1?ink:brass,i===1?27:4))+
  G(322,260,many(19,i=>G(0,0,C(0,-299,5,'~gold')+L('M0 -279V-272',brass,2),1,-90+i*10)))+
  R(0,305,640,100,'~wood')+R(0,313,640,76,'~tile','none')+ledge(299,15)+
  L('M153 0V321M489 0V315',ink,10)+L('M151 0V320M487 0V315',brass,2)+
  L('M48 220Q305 246 595 220',ink,9)+L('M48 218Q305 244 595 218',brass,2)+
  drapes()+L('M116 0V90M182 0V43M520 0V113',ink,3)+L('M117 0V90M183 0V43M521 0V113',brass,1)+
  d(0)+gem(182,49,12)+d(3)+lantern(563,116,1.34)+lantern(69,159,.87,230)+
  chart(108,232,109,92,-9)+books(12,385,8)+gear(165,355,47)+gear(100,342,28)+
  clock(68,299,.91)+d(4)+
  flag(507,210,36,111,'~drape')+d(1)+gear(557,320,51,16)+gear(608,280,32)+
  scope(341,220,1.25,-32)+tripod(343,263,1.18)+
  R(319,318,48,22,umber,brass,2,4)+d(7)+d(6)+
  table(388)+pot(15,405,.96,true)+
  G(162,425,paper(0,0,199,61)+compass(-46,0,25)+L('M-5 -16H24M-6 9H18M-6 14H22','#ad6246',2),1,-5)+
  d(2)+G(54,433,R(-12,-43,24,82,'~paper',umber,2.5,6)+E(0,-40,12,5,'~paper',umber)+E(0,-40,6,2,umber),1,-6)+
  candle(291,440,64,.76)+gear(432,425,31)+gear(467,442,16)+
  bottle(513,429,1,'~violet',1)+bottle(568,414,1.37,'~glass')+d(5)+books(609,407,3)+
  moth(386,397,.6,'~moon',-24)+fade(.6,stars(24,398,108))
);

function planet(x,y,r,color='~glass',tilt=0,ring=false){
  return G(x,y,(ring?E(0,0,49,11,'none',brass,6):'')+
    C(0,0,30,color,ink,2.3)+L('M-20 -13Q-14 -23 -4 -24',ivory,2.5)+
    fade(.32,L('M-26 12Q0 25 26 12M-21 19Q0 30 21 19',ink,2))+
    (ring?L('M-49 0C-49 16 49 16 49 0',umber,8)+L('M-49 0C-49 16 49 16 49 0',sun,5):''),r/30,tilt);
}
function pedestal(x,y,k=1){
  return G(x,y,E(0,-2,162,18,'#24163488','none')+
    R(-125,-53,250,52,'~wood',ink,3,14)+R(-131,-53,262,12,'~gold',ink,2.5,6)+
    R(-143,-11,286,13,'~gold',ink,3,6)+R(-110,-39,220,25,deep,ink,2,5)+
    many(9,i=>G(i*24-96,-26,i%2?dot(0,0,3):gem(0,0,11)))+
    P('M-88 -54Q-35 -65 -31 -84H31Q35 -65 88 -54Z','~metal')+
    R(-41,-90,82,12,'~gold',ink,2,6),k);
}
function cabinet(x,y,w,h){
  return G(x,y,R(0,0,w,h,'~wood',ink,3,5)+R(8,8,w-16,h-16,umber,brass,1.5,3)+
    R(10,10,w-20,h-20,'~tile','none')+C(w/2,h/2,9,'~gold')+dot(w/2,h/2,4,umber));
}
function astralSun(x,y){
  return G(x,y,halo(0,0,156)+many(24,i=>G(0,0,
    P('M-7 -49Q4 -64 0 -84Q18 -63 7 -49Z','~gold',umber,2),i%2?.86:1,i*15))+
    C(0,0,57,'~gold',umber,3)+C(0,0,51,'~orb',umber)+
    L('M-37 -15Q-25 -36 1 -37M-33 9Q-24 18 -14 8M14 8Q24 18 33 9M-9 26Q0 32 9 26',umber,2.5)+
    L('M-33 -24Q-18 -42 3 -41',ivory,3)+gem(1,-11,14,ivory)+
    fade(.55,dot(-29,20,4,rose)+dot(29,20,4,rose)));
}
add('The Clockwork Orrery','Eight small worlds resume their dance, each a heartbeat closer to dawn.',[
  shift(152,140,35,'colour','Inner planet',b=>planet(0,0,24,b?'~wine':'~green')),
  shift(518,285,33,'rotation','Saturn’s rings',b=>planet(0,0,18,'~moon',b?26:-26,true)),
  shift(300,380,28,'letter','Brass inscription',b=>T(0,6,b?'IV':'VI',19)),
  shift(453,90,31,'missing','Planet’s moon',b=>b?'':planet(0,0,12,'~moon')),
  shift(239,269,29,'size','Blue planet',b=>planet(0,0,b?21:13)),
  shift(72,242,30,'extra','Moth at the lamp',b=>b?moth(0,0,.62,'~moon',-31):''),
  shift(578,392,29,'pattern','Wax seal',b=>stripes(b,umber)),
  shift(338,61,30,'moved','Orbiting jewel',b=>planet(b?-11:11,0,10,'~violet'))
],d=>
  R(0,0,640,480,'~wall')+R(0,0,640,480,'~tile','none')+
  C(319,217,295,'~metal',ink,5)+C(319,217,278,'~night',ink,5)+
  fade(.8,rosette(319,217,267,96)+rosette(319,217,230,72))+
  stars(190,366,774)+comet(202,77,.68)+
  G(318,196,many(6,i=>G(0,0,E(0,0,244-i*16,103+i*7,'none','#fad88f88',1.2),1,i*30)))+
  many(2,i=>G(i*640,0,R(-14,0,46,388,'~pole')+R(29,0,6,386,'~metal')+
    gear(42,57,54,18)+gear(93,19,28)+lantern(51,167,.89,190),i?'-1 1':1))+
  table(363)+chart(72,337,119,128,-10)+gear(125,363,54,17)+gear(170,393,24)+
  gear(595,326,62,17)+gear(556,363,32)+
  R(303,197,30,152,'~metal',ink,3,8)+
  many(3,i=>G(318,191,E(0,0,241-i*39,99-i*11,'none',ink,6)+E(0,0,241-i*39,99-i*11,'none','~gold',3.3),1,[-12,29,-35][i]))+
  L('M152 140V247L316 310L519 285M318 283L402 258V112M318 292L239 269M317 294L460 242V176',ink,9)+
  L('M152 140V247L316 310L519 285M318 283L402 258V112M318 292L239 269M317 294L460 242V176',brass,4)+
  C(152,247,9,'~gold')+C(402,258,9,'~gold')+C(460,242,9,'~gold')+
  many(3,i=>R(288-i*4,270+i*17,60+i*8,13,'~gold',ink,2,5))+
  d(0)+d(7)+planet(402,106,34,'~violet',-22,true)+d(3)+planet(460,175,18,'~wine')+
  astralSun(318,185)+d(4)+d(1)+planet(187,297,30,'~glass',15,true)+
  planet(552,174,10,'~green')+planet(383,285,16,'~wine')+
  pedestal(318,410,1.12)+plaque(318,380,107,36,'')+T(337,386,'SOL',15)+d(2)+
  candle(52,426,97,1.16)+candle(94,431,76,.92)+candle(28,446,67,.91)+d(5)+
  paper(565,396,128,65,4)+d(6)+compass(531,397,22)+
  bottle(476,434,.95,'~green')+gear(381,438,19)+gear(416,427,17)+
  cup(577,454,1.07)+moth(223,36,.58,'~glass',17)
);

function jar(x,y,k=1,color='~glass',what=''){
  return G(x,y,E(0,0,38,8,'#140e2b88','none')+
    P('M-20 -82H20V-73Q32 -69 32 -56V-10Q32 0 22 0H-22Q-32 0 -32 -10V-56Q-32 -69 -20 -73Z',color,ink,3)+
    E(0,-11,30,8,'#162b55aa',deep,1)+R(-27,-91,54,12,'~wood',ink,2,4)+R(-28,-81,56,7,'~gold',ink,2,3)+
    what+L('M-21 -63Q-26 -60 -26 -48V-34M-26 -26V-22M26 -42V-15',ivory,2.8)+
    L('M-18 -5H8',blue,2),k);
}
function glasshouse(){
  return R(0,0,640,480,'~night')+stars(134,267,89)+moon(399,82,39,true)+hills(314)+
    many(7,i=>L('M320 -21L'+(160*i-160)+' 139V352',ink,12)+L('M320 -21L'+(160*i-160)+' 139V352','#488492',5))+
    many(8,i=>G(i*80,0,L('M0 310V193Q0 150 40 137Q80 150 80 193V310',deep,7)+L('M1 310V193Q1 150 40 137Q80 150 80 193V310','#7bb8bd',1.5)))+
    R(0,124,640,17,'~tube',ink,3)+R(0,127,640,12,'~trim','none')+
    fade(.15,many(6,i=>P('M'+(120*i)+' 142h25l-83 162h-25Z',ivory,'none')))+
    many(2,i=>R(i*570+26,0,18,412,'~metal'))+ledge(309,23);
}
add('The Moth Conservatory','A cloud of glasswing moths settles on the night-blooming jasmine.',[
  shift(103,189,33,'missing','Glasswing',b=>b?'':moth(0,0,.74,'~moon',-14)),
  shift(422,275,34,'colour','Star flower',b=>flower(0,0,1.42,b?'~moon':'~wine',8)),
  shift(251,418,29,'letter','Specimen tag',b=>T(0,6,b?'B7':'B3',21,umber)),
  shift(333,173,28,'pattern','Emperor’s eyespots',b=>G(0,0,stripes(b,ink),.87,-23)),
  shift(535,92,28,'size','Hanging crystal',b=>gem(0,0,b?22:11,ivory)),
  shift(171,311,31,'rotation','Fern frond',b=>leaf(0,19,.91,b?-34:34,'~moon')),
  shift(562,369,29,'extra','Visitor in the jar',b=>b?moth(0,0,.62,'~moon',21):''),
  shift(239,63,28,'moved','Firefly',b=>G(b?9:-8,b?-7:7,halo(0,0,13)+gem(0,0,9,ivory)))
],d=>
  glasshouse()+L('M535 0V76M139 0V62',brass,1.8)+d(4)+gem(139,70,13)+
  many(4,i=>vine([54,95,471,601][i],-18,[1.3,.72,.66,1.5][i],[8,-11,25,-5][i]))+
  vine(206,-20,.64,45)+vine(587,-20,.67,48)+lantern(177,111,.94)+lantern(480,156,.75,210)+d(7)+
  many(8,i=>bush(80*i+20,342,1.6+(i%3)*.4,i%2))+
  bush(9,277,2.1,true)+bush(626,284,2.36,true)+d(0)+
  R(0,333,640,88,'~wood')+R(0,335,640,80,'~tile','none')+
  G(320,213,halo(0,0,159,'~aura')+fade(.7,rosette(0,0,105,42))+
    moth(0,0,2.55,'~moon',-11))+
  G(333,173,P('M-19 -1Q-4 -12 16 -10L21 2L-13 14Z',brass,umber,1.4))+d(3)+
  G(245,222,gem(0,0,8,ivory))+moth(525,227,.73,'~glass',28)+
  many(5,i=>L('M338 404Q'+(429-50*i)+' 316 '+(448-54*i)+' '+(253+i*12),'#215456',6))+
  bush(335,391,1.73,true)+bush(198,391,1.03)+d(5)+
  flower(280,310,1.12,'~violet')+flower(244,327,.82,'~moon')+flower(372,293,.92,'~moon')+
  leaf(405,347,1.52,50)+leaf(390,320,1.11,-18)+d(1)+
  flower(470,289,.75,'~violet')+table(378)+
  pot(32,417,1.39,true,'~tube')+jar(119,433,1.28,'~green',moth(0,-41,.74,'~moon',-19))+
  bottle(180,441,1.16,'~violet')+pot(329,421,1.02,false)+
  L('M232 360L253 406',ink,4)+R(219,399,64,38,'~paper',umber,2,5)+d(2)+
  jar(441,437,1.16,'~violet',leaf(5,-9,1.1,-13)+flower(-6,-50,.76,'~moon'))+
  bottle(502,449,.88,'~green',1)+jar(562,418,1.14)+d(6)+bush(643,457,1.21,true)+
  moth(377,414,.69,'~moon',24)+fade(.8,stars(47,429,38))
);

function globe(x,y,k=1) {
  return G(x,y,E(0,105,62,11,'~gold')+P('M-43 103Q-9 92 -9 74H9Q9 92 43 103Z','~metal')+
    G(0,0,L('M0 -102V102',ink,10)+L('M0 -102V102',brass,6)+
    C(0,0,83,'none',ink,12)+C(0,0,83,'none','~gold',7)+
    C(0,0,73,'~glass',ink,3)+
    P('M-59 -31L-42 -51L-27 -50L-20 -58L-3 -46L-7 -34L-22 -24L-14 -17L-23 -8L-14 2L-2 -4L17 7L10 21L3 26L-9 45L-18 50L-23 25L-34 9L-33 -3L-49 -12Z M17 -58L35 -55L55 -39L61 -25L55 -8L40 -13L28 -29L13 -24L6 -31Z M40 29L54 23L59 35L44 47L34 41Z','~leaf','#265461',1.5)+
    fade(.48,E(0,0,36,73,'none',ivory,1.2)+E(0,0,58,73,'none',ivory,1.2)+L('M0 -72V72M-65 -31Q0 -11 65 -31M-65 32Q0 50 65 32',ivory,1.5))+
    L('M-77 0Q0 20 77 0',umber,7)+L('M-77 0Q0 20 77 0',brass,4)+C(0,-92,8,'~gold'),1,21),k);
}
function routes(){
  return P('M-132 -75L-55 -77L-52 -61L-24 -54L-38 -24L-59 -20L-65 -5L-88 5L-89 14L-110 7L-131 17Z M-131 36L-103 27L-97 39L-66 26L-36 41L-46 62L-53 76H-131Z M131 -74H108L96 -53L70 -56L68 -42L43 -31L57 -5L78 -2L84 9L94 7L104 19L131 25Z M131 42L105 32L86 45L47 44L32 70L55 76H131Z','#98a06a','#985b46',1.7)+
    many(7,i=>L('M-128 '+(i*20-61)+'q112 15 256 0','#99412e55',1))+
    many(10,i=>L('M'+(i*25-112)+' -74v150','#99412e55',1))+
    compass(5,-19,37,-12)+L('M-89 31Q-84 -29 -25 14T72 20',umber,1.2)+
    many(7,i=>dot(-74+i*19,11+14*Math.sin(i-2),3.1,rose))+
    many(5,i=>G(-118+i*12,-32+(i%2)*8,P('M-9 6L0 -9L9 6L2 3L0 6Z','~paper',umber,1.2)))+
    T(1,62,'L U N A',13,umber);
}
function quill(x,y,k=1,angle=0) {
  return G(x,y,P('M0 0Q-19 -32 9 -80L13 -64L17 -75Q24 -60 13 -39L21 -43Q18 -22 6 -17Z','~porcelain',ink,2)+
    L('M0 15Q-2 -16 12 -62M2 -18L-3 -37M5 -34L13 -46M6 -44L2 -55',deep,1.6),k,angle);
}
add('The Chart Room','The keeper’s cat has slept through three eclipses and most of the tea.',[
  shift(180,104,29,'extra','Map seal',b=>b?C(0,0,15,'~wine',umber)+gem(0,0,10):''),
  shift(497,275,30,'colour','Cat’s bell',b=>C(0,0,11,b?'~glass':'~gold',ink,2)+L('M-7 2H7M0 2V8',umber,2)),
  shift(123,401,29,'pattern','Teacup glaze',b=>stripes(b,deep)),
  shift(550,63,30,'number','Shelf label',b=>T(0,6,b?'XII':'XIV',17)),
  shift(297,155,32,'rotation','Compass needle',b=>G(0,0,P('M-5 0L0 -25L5 0L0 24Z','~wine',ink,1)+dot(0,0,4,umber),1,b?48:-24)),
  shift(374,332,28,'missing','Inkpot moth',b=>b?'':moth(0,0,.65,'~moon',15)),
  shift(72,262,28,'size','Eastern isle',b=>E(0,0,b?13:6,b?9:4,moss,deep,1.5)),
  shift(292,422,29,'moved','Bookmark',b=>G(b?-10:9,0,P('M-7 -17H7V17L0 11L-7 17Z','~wine',umber,1.5)))
],d=>
  R(0,0,640,480,'~wall')+R(0,0,640,480,'~tile','none')+
  many(2,i=>G(i?451:0,0,R(0,0,189,369,umber)+
    many(4,j=>G(0,8+j*88,books(9,69,9)+book(168,69,68,22,'#84456c',12)+ledge(69,18,0,189)))+
    R(0,0,10,363,'~metal')+R(179,0,10,363,'~metal')))+
  G(292,174,paper(0,0,286,175)+routes()+R(-149,-98,298,14,'~metal',ink,2,6)+
    R(-149,85,298,14,'~metal',ink,2,6))+d(0)+d(4)+
  chart(272,19,117,85,5)+chart(408,17,92,88,-5)+
  plaque(550,63,82,33,'')+d(3)+
  lantern(118,106,1.04)+lantern(465,132,.86,180)+
  cabinet(185,278,131,65)+cabinet(316,278,132,65)+ledge(336,28)+
  globe(110,225,1.18)+d(6)+pot(632,337,1.06,true)+
  G(502,340,book(12,-15,111,23,'#844575',-90)+book(12,-36,109,20,'#3e7283',-90))+
  cat(499,325,1.33)+d(1)+table(353)+
  G(275,400,P('M-102 -29Q-58 -54 0 -30Q44 -52 106 -29L112 41Q47 26 0 51Q-43 28 -111 41Z','~wood',ink,3)+
    many(2,i=>G(0,0,P('M0 -30Q45 -59 101 -36L107 33Q47 17 0 42Z','~paper',umber,2)+
    many(8,j=>L('M11 '+(j*7-24)+'q29 -15 '+(j%3?80:63)+' -5','#924938',1)),i?1:'-1 1'))+
    compass(-52,-7,23))+d(7)+quill(407,367,1.16,32)+d(5)+bottle(411,412,1.02,'~tube')+
  cup(123,423,1.44)+d(2)+candle(27,438,87,1.34)+
  G(531,412,paper(0,0,146,57)+compass(30,0,21),1,-11)+
  G(540,437,R(-79,-10,162,24,'~paper',umber,2,6)+R(-6,-11,12,28,'~wine',umber,1,3)+
    E(80,2,6,12,brass,umber)+E(80,2,3,6,'~wood'),1,-6)+moth(340,73,.57,'~glass',14)
);

function tower(x,y,k=1,c='~tube') {
  return G(x,y,R(-56,-76,112,111,'~wood',ink,2)+
    many(5,i=>G(-43+21*i,-63,P('M-6 28V8Q0 -6 6 8V28Z','~lamp',ink,2)+L('M0 1V28M-6 14H6',umber,1.6)))+
    P('M-60 -82A60 60 0 0 1 60 -82Z',c,ink,3)+
    L('M-32 -82Q-32 -125 0 -142Q32 -125 32 -82M0 -142V-85M0 -142V-162',brass,2)+
    R(-67,-87,134,13,'~gold',ink,2,4)+gem(0,-164,10)+
    R(-63,-32,126,11,'~gold',ink,2,2)+many(5,i=>R(-50+i*22,-20,12,43,'~pole')),k);
}
function railing(y){
  return G(0,y,many(10,i=>G(i*67,0,L('M0 0V110M0 49Q33 -10 67 49Q33 108 0 49',ink,9)+
    L('M-2 0V110M0 49Q33 -10 67 49Q33 108 0 49',brass,2)+
    gem(33,49,15,brass)+C(0,49,7,'~gold')))+
    R(-2,-8,645,18,'~gold',ink,3,4)+many(3,i=>G(22+i*298,0,R(-14,-16,28,127,'~pole')+
    R(-20,-14,40,11,'~gold')+C(0,-27,15,'~metal')+dot(-4,-33,4,ivory))));
}
function bird(x,y,k=1,c='~tube',flip=1){
  return G(x,y,L('M-3 -11V0M5 -11V0',ink,2)+
   P('M-9 -7L-32 -12L-28 -19L-14 -17Q-4 -21 0 -32C8 -47 25 -36 20 -24Q21 -7 8 -5Z',c,ink,2)+
   P('M-20 -13Q-5 -25 9 -20Q3 -7 -20 -13','~glass')+P('M19 -32L29 -29L19 -26Z',brass,ink,1.5)+
   C(12,-31,3,ivory,ink,1.3)+dot(13,-31,1.6,ink),k*flip+' '+k);
}
function pennants(y){
  return G(0,y,L('M-10 -20Q316 157 650 -20',ink,4)+L('M-10 -20Q316 157 650 -20',brass,1.6)+
   many(12,i=>G(18+i*55,69-.00082*(18+i*55-320)**2,
   P('M-16 0H16L0 38Z',['~wine','~gold','~green','~violet'][i%4],ink,2)+gem(0,11,6,ivory),1,(320-18-i*55)*.09)));
}
add('The Comet Balcony','A white thread draws itself across the valley, and even the bells fall silent.',[
  shift(96,129,33,'pattern','Silk banner',b=>stripes(b,sun)),
  shift(446,191,28,'missing','Trailing star',b=>b?'':gem(0,0,16,ivory)+dot(14,-11,2)),
  shift(565,341,35,'rotation','Balcony bird',b=>bird(0,18,.91,'~wine',b?-1:1)),
  shift(310,65,28,'colour','Pendant',b=>C(0,0,14,b?'~glass':'~wine',ink,2)+gem(0,0,10,ivory)),
  shift(107,428,34,'extra','Fallen feather',b=>b?quill(0,14,.5,34):''),
  shift(359,276,29,'number','Tower clock',b=>T(0,6,b?'II':'III',18,ink)),
  shift(52,355,33,'moved','Golden moth',b=>moth(b?-7:7,b?-7:5,.52,'~moon',-24)),
  shift(535,101,30,'size','Lunar star',b=>gem(0,0,b?17:7,ivory))
],d=>
  R(0,0,640,480,'~sky')+halo(315,97,262,'~mist')+stars(207,252,633)+
  moon(497,111,63)+d(7)+
  comet(251,161,1.48)+comet(381,186,.41)+d(1)+
  fade(.5,L('M148 139L177 108L209 111L230 82L257 104L275 85',ivory,1)+
    [[148,139],[177,108],[209,111],[230,82],[257,104],[275,85]].map(a=>gem(...a,6)).join(''))+
  hills(287)+tower(359,320,.72)+C(359,276,20,'~paper',ink,2)+d(5)+tower(569,302,.58,'~violet')+
  tower(56,311,.71)+pennants(-21)+L('M310 0V51',brass,2)+d(3)+
  many(2,i=>G(i*640,0,R(-8,0,38,400,'~pole')+R(-10,0,47,59,'~metal')+R(-12,66,48,18,'~gold'),i?'-1 1':1))+
  flag(96,25,38,139,'~drape')+compass(96,85,25,0,sun)+d(0)+
  lantern(598,151,1.18,139)+lantern(44,209,.89,241)+
  railing(295)+
  P('M0 394H640V480H0Z','~wood')+many(12,i=>L('M'+(64*i)+' 394l'+(i-5)*24+' 90',ink,2))+
  L('M0 416H640M0 460H640','#e79d6288',2)+
  scope(216,254,.91,-22)+tripod(217,286,.79)+
  scope(442,283,.63,-28)+tripod(442,302,.62)+
  pot(30,434,1.14,true)+d(6)+pot(619,422,.96)+
  cabinet(501,360,110,70)+ledge(352,14,499,113)+d(2)+
  bottle(515,443,.8,'~violet')+d(4)+
  paper(317,432,119,56,-7)+compass(333,430,22)+cup(392,451,.85)+
  bush(638,483,1.02,true)+bush(-2,489,1.29)
);

function lens(x,y,r=78){
  return G(x,y,C(0,0,86,'~metal',ink,4)+C(0,0,79,'~tube',ink,2)+
    C(0,0,71,'~glass',brass,3)+C(0,0,64,'none','#b9fff4',1)+
    fade(.5,P('M-59 18Q-75 -26 -28 -58L25 -59L-57 25Z M-47 43L45 -45L52 -36L-39 51Z',ivory,'none'))+
    L('M-50 -16Q-42 -40 -21 -46M-15 -50L-9 -51',ivory,5)+
    many(12,i=>G(0,0,dot(0,-76,2,sun),1,30*i)),r/86);
}
function shears(x,y,k=1,a=0){
  return G(x,y,many(2,i=>G(0,0,P('M-2 0L-4 -65L5 -55L4 11L-2 20L-8 14Z','~porcelain')+
    E(0,27,10,14,'none',ink,8)+E(0,27,10,14,'none',brass,4),1,i?18:-18))+C(0,0,6,'~metal'),k,a);
}
function tool(x,y,k=1,angle=0){
  return G(x,y,P('M-3 -5V-47L-6 -52L-3 -62H3L6 -52L3 -47V-5','~porcelain')+
    R(-8,-8,16,47,'~wood',ink,2,6)+R(-9,-8,18,9,'~gold',ink,2,2)+L('M0 7V31',brass,1.5),k,angle);
}
function ruler(x,y,w,a=0){
  return G(x,y,R(-w/2,-11,w,22,'~paper',ink,2,3)+
    many(~~(w/6)-1,i=>L('M'+(6+i*6-w/2)+' -10v'+(i%4?7:14),umber,1.4)),1,a);
}
add('The Lens Workshop','Through the freshly polished glass, a single star resolves into a pair.',[
  shift(114,173,31,'number','Lens gauge',b=>T(0,6,b?'48':'42',22)),
  shift(603,64,31,'missing','Small cog',b=>b?'':gear(0,0,23,11)),
  shift(400,400,30,'colour','Lens cloth',b=>C(0,0,19,b?'~wine':'~violet')+gem(0,0,11,ivory)),
  shift(292,198,32,'rotation','Reflected moth',b=>moth(0,0,.75,'~moon',b?-34:18)),
  shift(70,344,27,'pattern','Toolbox trim',b=>stripes(b,sun)),
  shift(555,304,30,'extra','Bottle charm',b=>b?compass(0,0,17,0,ivory):''),
  shift(191,398,27,'size','Loose screw',b=>G(0,0,C(0,0,14,'~metal')+L('M-7 6L7 -6',umber,3),b?1.16:.68)),
  shift(322,66,28,'moved','Pinned note',b=>G(b?-8:8,0,R(-11,-15,22,31,'~paper',umber,1.3,2)+gem(0,2,8,umber)+C(0,-10,3,'~wine',umber,1.2),1,12))
],d=>
  R(0,0,640,480,'~wall')+R(0,0,640,480,'~tile','none')+
  R(8,0,204,322,'~wood',ink,4)+R(17,2,186,311,umber,ink,2)+
  books(29,81,8)+book(167,81,81,24,'#577096',14)+ledge(81,19,10,200)+
  bottle(49,199,1.39,'~violet')+bottle(106,201,1.39,'~green',1)+bottle(167,202,1.65)+
  ledge(200,22,10,200)+plaque(114,173,63,38,'')+d(0)+
  G(321,136,chart(0,0,209,245)+
    G(7,46,scope(0,0,.49,-29),1)+compass(53,-72,26,0,sun)+T(-33,-91,'OPTICA',13),1,-6)+d(7)+
  R(446,0,185,230,'~wood',ink,3)+R(454,6,169,205,'~line',umber,2)+
  many(4,i=>G(469+i*43,28,C(0,0,7,'~metal')+L('M0 5V21',brass,3)+
    [gear(0,35,21),shears(0,59,.79,175),tool(0,54,.8,176),tool(1,89,.67,178)][i]))+
  gear(449,148,35)+d(1)+gear(520,155,43)+gear(592,170,27)+ledge(211,19,442,194)+
  R(0,308,640,40,'~wood')+table(339)+
  E(555,343,67,15,'~gold')+R(568,192,16,145,'~metal')+L('M575 205L494 122L421 173',ink,18)+L('M575 205L494 122L421 173',brass,9)+
  C(576,204,15,'~metal')+C(494,122,14,'~metal')+
  G(423,188,halo(0,29,96)+C(0,16,20,'~lamp',umber)+P('M-54 13Q-46 -27 -12 -28V-39H12V-28Q46 -27 54 13Z','~green',ink,3)+
    R(-59,7,118,12,'~gold',ink,2.5,5)+gem(0,-7,12),1,29)+
  E(285,357,83,20,'~metal')+R(272,242,26,112,'~metal')+R(245,295,80,15,'~gold',ink,2,4)+
  P('M194 191V245Q198 304 288 321Q381 304 382 248V195H364V245Q362 288 287 303Q216 284 214 242V191Z','~gold',ink,3)+
  lens(289,190,91)+d(3)+C(198,197,14,'~metal')+C(379,197,14,'~metal')+gear(361,284,27)+
  cabinet(12,278,147,87)+R(15,329,140,29,deep,ink,2,4)+d(4)+
  many(3,i=>tool(40+i*41,269,.84,-16+i*16))+ledge(275,17,9,154)+
  bottle(555,326,1.56,'~green')+d(5)+bottle(603,342,1.28,'~wine',1)+
  bottle(470,354,1.21,'~violet')+bottle(514,362,.95)+
  G(100,408,chart(0,0,154,72)+T(45,20,'A-7',12),1,-7)+ruler(72,436,147,6)+
  d(6)+shears(266,403,1.09,73)+gear(335,434,19)+
  G(423,413,R(-60,-34,120,69,'~drape',ink,2,4)+R(-53,-27,106,55,'~tile',brass,1),1,-8)+d(2)+
  G(518,411,lens(0,0,34)+R(29,-7,75,14,'~wood',ink,3,7)+R(36,-8,12,16,'~gold'),1,19)+
  moth(172,230,.52,'~moon',-17)
);

function suitcase(x,y,w,h,c='~wood',a=0){
  return G(x,y,R(-15,-h-12,30,18,'none',ink,9,6)+R(-15,-h-12,30,18,'none',brass,4,6)+
    R(-w/2,-h,w,h,c,ink,3,7)+R(5-w/2,5-h,w-10,h-10,'~line',brass,1,4)+
    L('M'+(-w/2)+' '+(-h*.65)+'h'+w,ink,2)+many(2,i=>G((i?1:-1)*w*.32,0,
    R(-5,-h,10,h,'~metal',ink,1.6,2)+R(-7,-h*.68,14,12,'~gold',ink,2,3)))+
    R(-8,-h*.74,16,15,'~gold',ink,1.6,3)+dot(0,5-h*.74,2,ink),1,a);
}
function car(){
  return G(290,245,
   P('M-184 -82L-115 -124H155L185 -83V92L131 120H-181Z','~wood',ink,4)+
   R(-180,-84,320,187,'~wine',ink,3,7)+
   P('M138 -88L181 -97V69L138 105Z','~wood',ink,3)+
   P('M148 -61L172 -68V-5L148 7Z','~lamp',ink,3)+
   R(-189,-97,337,22,'~tube',ink,3,8)+P('M-183 -96L-138 -120H155L192 -99L146 -92Z','~tube',ink,3)+
   L('M-176 -79H142M-178 -65H138M-178 22H137M-178 73H138',brass,4)+
   many(4,i=>G(-164+i*76,-58,R(0,0,65,73,'~metal',ink,2,8)+
     R(5,5,55,63,'~lamp',ink,2,5)+
     P('M8 49L38 6H52L8 61Z','#fff7cb99','none')+L('M6 22H59M33 6V67',umber,3)+
     (i===1?G(33,66,P('M-21 0Q-19 -16 -9 -16Q-15 -19 -11 -30L-13 -42L-3 -35L7 -34L14 -43L13 -20L7 -14Q20 -11 22 0Z',ink)):'')+
     R(2,89,61,37,'~wood',umber,2,5)+gem(32,108,12)))+
   R(-188,80,331,21,'~tube',ink,3,4)+
   many(2,i=>G(-126+i*204,104,C(0,0,24,ink,ink,2)+gear(0,0,21)))+
   halo(161,34,66)+C(161,34,18,'~gold')+C(161,34,12,'~lamp',umber,2)+gem(161,34,9,ivory));
}
add('The Night Train Platform','The last hill car arrives with one sleepy passenger and a suitcase full of starlight.',[
  shift(83,99,34,'rotation','Departure clock',b=>hands(b?119:9,1)),
  shift(381,292,29,'number','Car number',b=>T(0,7,b?'18':'13',23)),
  shift(515,407,30,'missing','Luggage sticker',b=>b?'':G(0,0,R(-16,-9,32,18,'~paper',umber,1.5,2)+T(0,4,'L',12,umber),1,-21)),
  shift(550,182,29,'pattern','Station post',b=>stripes(b,ivory)),
  shift(204,101,29,'extra','New star',b=>b?gem(0,0,14,ivory):''),
  shift(64,298,30,'colour','Signal light',b=>C(0,0,17,b?'~green':'~wine')+dot(-5,-6,4,ivory)),
  shift(232,408,28,'size','Parcel bow',b=>moth(0,0,b?.61:.37,'~moon',-12)),
  shift(387,218,29,'moved','Window sign',b=>G(b?-6:5,0,R(-14,-9,28,18,deep,brass,1.3,2)+gem(0,0,7),1,b?-15:14))
],d=>
  R(0,0,640,480,'~night')+stars(142,227,89)+moon(377,85,31)+d(4)+
  hills(257)+tower(513,225,.82)+
  L('M0 282L640 122M0 310L640 150',ink,7)+L('M0 281L640 121M0 309L640 149',brass,1.6)+
  many(2,i=>L('M0 '+(51+i*21)+'L640 '+(135+i*21),ink,3))+
  L('M222 125L281 79L356 129M234 128L281 89L344 130',ink,6)+L('M258 82H304',brass,4)+
  car()+plaque(381,292,63,36,'')+d(1)+d(7)+
  R(0,353,640,127,'~wood')+many(8,i=>L('M0 '+(354+i*i*2.1)+'h640',ink,2))+
  many(13,i=>L('M'+(i*58)+' 353l'+(i-5)*31+' 128','#ffc07188',1.5))+
  R(0,371,640,10,brass,ink,1)+
  many(2,i=>G(i*640,0,R(3,0,40,410,'~pole')+R(0,338,54,76,'~metal',ink,2,5)+
    L('M43 160Q52 60 181 28',ink,15)+L('M43 160Q52 60 181 28',brass,2)+
    R(-3,313,52,29,'~gold')+R(0,54,52,21,'~gold'),i?'-1 1':1))+
  ledge(0,37)+R(0,15,640,13,'~trim','none')+clock(83,99,1)+d(0)+
  plaque(273,41,241,43,'HILL  FUNICULAR',17)+lantern(450,93,.99,57)+
  R(53,192,22,198,'~metal')+R(37,212,54,114,'~tube',ink,3,13)+
  C(64,242,19,'~gold')+C(64,242,13,umber)+C(64,298,21,'~metal')+d(5)+
  R(539,122,23,275,'~metal')+plaque(551,122,139,45,'SUMMIT',18)+R(524,164,52,36,'~wood',ink,2,3)+d(3)+
  lantern(575,268,1.13,109)+pot(612,418,.99)+
  suitcase(512,439,129,66,'~green')+d(2)+suitcase(524,371,94,47,'~wood',-5)+
  suitcase(124,454,118,67,'~wood')+suitcase(123,388,96,49,'~tube',5)+
  R(188,401,86,47,'~paper',ink,2,4)+L('M232 404V445M188 417H274',umber,3)+d(6)+
  cat(353,445,.87)+moth(472,321,.55,'~moon',-12)+bush(628,478,.94,true)
);

function cloud(x,y,k=1) {
  return G(x,y,fade(.6,P('M-104 5Q-95 -4 -67 0Q-63 -14 -37 -12Q-10 -42 16 -14Q45 -19 50 -3Q81 -8 97 6Z','#ffe8b4','none')+
   L('M-120 13H-58M-30 12H37M51 14H115',ivory,2)),k);
}
function bread(x,y,k=1){
  return G(x,y,E(0,1,62,13,'~porcelain')+E(0,0,53,7,'none',brass,2)+
    P('M-48 -4C-42 -38 -12 -44 13 -36Q41 -35 48 -4Q2 6 -48 -4Z','~orb',umber,2.3)+
    many(4,i=>G(-29+15*i,-23+(i-1.7)**2*2,L('M0 -9L-4 7',umber,5)+L('M3 -9L-1 7',sun,3),1,15)),k);
}
function teapot(x,y,k=1){
  return G(x,y,E(0,-1,43,9,'~porcelain')+E(44,-37,21,23,'none',ink,14)+E(44,-37,21,23,'none',sun,8)+
    P('M-34 -11C-77 -18 -57 -47 -85 -61L-64 -61C-51 -31 -45 -46 -30 -41Z','~porcelain',ink,3)+
    P('M-23 -70Q-72 -23 -25 -3Q0 0 25 -3Q72 -23 23 -70Z','~porcelain',ink,3)+
    L('M-43 -22Q0 -7 43 -22M-36 -54Q0 -44 36 -54',brass,3)+
    P('M-29 -67Q0 -94 29 -67Q0 -59 -29 -67Z','~gold')+C(0,-83,7,'~gold'),k);
}
const flying=(x,y,k=1)=>G(x,y,L('M-16 -4Q-3 -5 0 4Q6 -5 16 -4',ink,3),k);
add('The Dawn Roof','All sixty-four shifts are in the book as the comet slips behind the sun.',[
  shift(135,83,34,'rotation','Weather arrow',b=>G(0,0,P('M-26 -8L-14 -8L-6 0L-14 8H-26L-20 0Z M-16 -2H11V-8L27 0L11 8V2H-16Z','~gold'),b?'-1 1':1)),
  shift(478,225,32,'colour','Roof finch',b=>bird(0,19,.96,b?'~wine':'~green')),
  shift(316,402,30,'pattern','Teapot motif',b=>stripes(b,deep)),
  shift(379,78,27,'extra','Morning swallow',b=>b?flying(0,0,1.13):''),
  shift(92,344,28,'missing','Garden rose',b=>b?'':flower(0,0,1.1,'~wine')),
  shift(584,117,28,'letter','Roof flag',b=>T(0,7,b?'N':'S',23)),
  shift(213,213,33,'moved','Last moth',b=>moth(b?6:-6,b?7:-7,.52,'~moon',19)),
  shift(528,395,28,'size','Strawberry',b=>G(0,0,P('M0 17Q-27 -8 -10 -14Q0 -18 11 -13Q26 -7 0 17Z','~wine')+
    leaf(0,-9,.26,-55)+leaf(0,-9,.26,57)+dot(-4,-2)+dot(4,-4)+dot(1,6),b?1.15:.72))
],d=>
  R(0,0,640,372,'~morning')+stars(54,143,188)+
  G(315,175,many(32,i=>G(0,0,P('M-6 -59L0 -300L6 -59Z','#ffe8ab66','none'),1,i*11.25))+
    halo(0,0,193)+C(0,0,65,'~moon',ivory,3)+C(0,0,75,'none',ivory,1.2)+C(0,0,82,'none',sun,1))+
  cloud(113,136,1.4)+cloud(460,146,1.02)+cloud(268,183,.95)+cloud(9,84,.75)+
  comet(236,85,.9)+flying(445,84,.9)+flying(493,115,1.28)+d(3)+
  hills(257,true)+tower(44,245,.73,'~violet')+tower(536,269,.59)+
  L('M133 255V36',ink,10)+L('M135 256V36',brass,4)+C(134,39,9,'~gold')+
  L('M98 119H172',ink,5)+T(102,112,'W',16,ink)+T(168,112,'E',16,ink)+
  C(134,146,13,'~metal')+d(0)+d(6)+
  flag(584,48,36,108,'~drape')+d(5)+vine(632,0,.95)+vine(39,0,1.06,18)+
  railing(252)+bird(423,244,.78,'~tube',-1)+d(1)+
  R(0,345,640,135,'~wood')+R(0,345,640,135,'~tile','none')+
  bush(16,342,1.62,true)+bush(636,304,1.87,true)+
  pot(90,417,1.32,false)+pot(566,390,1.38,true,'~tube')+d(4)+
  G(329,425,R(-205,-3,410,61,'~drape')+R(-205,6,410,12,'~trim','none')+
    E(0,0,229,52,'~gold',ink,4)+E(0,-6,224,50,'~table',ink,2.5)+E(0,-6,202,40,'none',brass,1.5))+
  bread(431,415,.97)+teapot(316,436,1.03)+d(2)+cup(206,432,1.17)+
  jar(132,408,.64,'~wine',flower(0,-32,.73,'~moon'))+
  E(499,418,47,9,'~porcelain')+many(4,i=>C(474+i*13,406+(i%2)*5,9,'~wine'))+d(7)+
  paper(366,449,105,33,-5)+quill(358,448,.81,58)+
  bush(17,469,1.42,true)+bush(634,470,1.42,true)+moth(243,321,.68,'~glass',-18)
);
const api={scenes,build};
Object.assign(root.Mothlight ||= {},api);
if(typeof module!=='undefined' && module.exports) module.exports=api;
})(typeof window==='undefined'?globalThis:window);
