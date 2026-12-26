// ---------- raider styles: -1 = the hooded scavenger (wave 1), 0..7 = scavengers dressed like a beaten boss.
// Looks only: same skeleton, gun, hit boxes and behaviour as every raider ----------
const RAIDERS=(()=>{const{ball,box,cone,lathe,ring,limb}=CHARS.kit,{sheet,strap,drape,vest,disc,glasses,paint}=BODY;
 const C=new THREE.Color(),D=new THREE.Color();
 const keep=p=>(p.far=true,p),as=(kind,p)=>(p.kind=kind,p);
 // boss colours pulled toward dirt, so a look-alike never reads as the boss himself
 const grime=(c,k=.3)=>C.setHex(c).lerp(D.setHex(0x4a382c),k).getHex();
 const BONE=0xb8ac94,METAL=0x78746e,RUST=0x663a26,LEATHER=0x4a3426,DARK=0x1d1917;
 // ----- what each style wears. hair/hat/face are [list builders]; everything stays inside head ±.25 up to 1.06, body ±.45 -----
 const S={
  '-1':{skin:0x989084,top:0x4a3426,arm:0x4a3426,fore:0x3a2a20,pants:0x332b28,boot:0x211915,armor:0x34302e,
   extra:()=>[as('leather',ball(0x3a2a20,.19,.07,.17,0,.6,.045)),ring(0x8a8884,.06,.009,.1,.43,-.19),ball(BONE,.022,.03,.016,.1,.37,-.2),...[-.11,.11].map(x=>ball(METAL,.02,.02,.014,x,.77,-.132))],
   head:()=>[ball(0x4a3426,.18,.17,.19,0,.87,.035),ball(0x4a3426,.12,.2,.09,0,.7,.13),ring(0x5a402e,.15,.022,0,.9,-.02),as('leather',box(LEATHER,.24,.085,.055,0,.748,-.128)),...[-.05,0,.05].map(x=>box(METAL,.012,.055,.012,x,.748,-.16))],body:()=>[]},
  0:{skin:0xb8846a,top:grime(0x8fa878),arm:grime(0x8fa878),fore:grime(0x6f855c),pants:grime(0x4a403a),legKind:'jean',boot:grime(0x5a3418),armor:0x4a3426,
   extra:()=>[ring(0xc0983a,.152,.008,0,.975,0),...[-.175,.175].flatMap(x=>[.19,.29,.39].map(y=>ball(0xc0983a,.012,.012,.01,x,y,-.188))),cone(0x6a2a20,.018,.11,.12,1.0,.07,[.5,0,-.7])],
   head:()=>[ball(0x3a2416,.146,.12,.12,0,.845,.045),keep(lathe(grime(0x4a3a30),[[.001,0],[.235,0],[.235,.018],[.001,.02]],0,.928,0)),keep(lathe(grime(0x4a3a30),[[.001,0],[.15,0],[.12,.11],[.001,.1]],0,.945,0)),ring(DARK,.148,.016,0,.955,0),box(0x4a2a14,.11,.026,.022,0,.757,-.148),box(DARK,.035,.05,.01,.09,.99,-.11,[0,.5,.3])],
   body:t=>[...[-.24,.24,2.55,3.73,3.14].map(a=>strap(grime(0x3f5a30),[[a,.02],[a,.54]],.026,{round:true,up:.003,under:true})),...vest(grime(0x6a3a1c)).map(p=>as('leather',p)),ring(t,.105,.04,0,.665,0,.9),cone(t,.1,.17,0,.57,-.13,[Math.PI,0,0])],
   thigh:o=>[as('leather',sheet(grime(0x8a5a2c),[[.5,-.06],[2.6,-.06],[2.3,-.44],[.75,-.44]].map(([a,y])=>[o*a,y]),{round:true}))],shin:o=>[as('leather',sheet(grime(0x8a5a2c),[[.7,-.06],[2.4,-.06],[2.2,-.27],[.9,-.27]].map(([a,y])=>[o*a,y]),{round:true})),cone(0xc0983a,.03,.055,0,-.5,.14,[Math.PI/2,0,0])]},
  1:{skin:0xb98a6c,top:grime(0x6a6a34),arm:grime(0x6a6a34),fore:grime(0x6a6a34),pants:grime(0x454524),boot:0x141012,armor:grime(0x4c4c28),
   extra:()=>[ball(0x9a9894,.026,.026,.012,.11,.43,-.196),...[0,1,2,3].map(i=>ball(0x9a9894,.008,.008,.006,.11-i*.028,.39-i*.018,-.2)),box(0xd9d5cc,.05,.028,.008,-.1,.37,-.2),box(DARK,.1,.012,.09,0,.9,-.165)],
   head:()=>[ball(0x3a2416,.146,.12,.12,0,.845,.045),keep(ball(grime(0x4c4c28),.165,.125,.17,0,.935,0)),ring(grime(0x4c4c28),.175,.022,0,.915,0),ball(0xc89a30,.035,.045,.018,0,.975,-.158),ball(0xc89a30,.022,.03,.022,0,1.055,0),box(0x3a2416,.19,.055,.05,0,.752,-.148),...[-1,1].map(s=>box(0x3a2416,.048,.085,.04,s*.095,.728,-.142))],
   body:()=>[as('leather',sheet(grime(0x4c4c28),[[-.15,.19],[.15,.19],[.18,.36],[.14,.5],[-.14,.5],[-.18,.36]],{up:.01})),ball(0xc89a30,.038,.048,.018,-.12,.44,-.198),...[.12,.23,.34].map(y=>ball(0xc89a30,.017,.017,.016,0,y,-.196)),ring(DARK,.19,.038,0,-.04,0,.7),box(0xc89a30,.075,.055,.028,0,-.04,-.148),{...box(0xc89a30,.1,.022,.11,.2,.56,0,[0,0,-.3]),drop:.004},box(DARK,.09,.14,.08,.22,-.09,0)],
   thigh:o=>[box(0x7a8298,.018,.46,.028,o*.105,-.25,0)],shin:o=>[box(0x7a8298,.018,.27,.028,o*.075,-.15,0)]},
  2:{skin:0xc49880,top:grime(0x2f8c88),arm:grime(0x2f8c88),fore:grime(0x24726f),pants:grime(0x9a7a6a),boot:grime(0x3a2630),armor:grime(0x1f5f5c),
   extra:()=>[...[-1,1].map(q=>box(grime(0xe8dcef,.35),.075,.13,.014,q*.06,.56,-.17,[0,0,q*.5])),ball(0xc8a040,.024,.028,.014,0,.55,-.19),ball(0xa83a48,.012,.014,.01,0,.55,-.202)],
   head:()=>[keep(ball(0x8e8c88,.17,.13,.17,0,.91,.035)),keep(ball(0x8e8c88,.08,.065,.08,0,1.0,.08)),...[-1,1].map(s=>ball(0x8e8c88,.055,.09,.065,s*.135,.83,.05)),...glasses(0xc8a040,.036),box(0x8a3a48,.075,.02,.018,0,.738,-.142)],
   under:()=>[drape(grime(0x2f8c88),[[.03,0],[-.05,0],[-.14,.225,.86],[-.26,.27,.88],[-.38,.315,.9]],0,6.2832,{skirt:true,fold:7,gap:.008,cols:28,net:[8,[-.1,-.24,-.39]]}),drape(grime(0xe8dcef,.35),[[-.345,.312,.9],[-.39,.326,.9]],0,6.2832,{skirt:true,fold:7,cols:28,on:0})],skirt:.76,
   body:()=>[ring(grime(0xe8dcef,.35),.11,.028,0,.645,0,.9),...[.18,.29,.4].map(y=>ball(0xcfc8ba,.02,.02,.02,0,y,-.19))]},
  3:{skin:0xa87052,top:0x2c2624,arm:0xa87052,fore:grime(0x6a4a7a),pants:grime(0x3a3a38),legKind:'jean',boot:0x17120f,armor:0x5e1c1c,
   extra:()=>[...[-1,1].flatMap(q=>[.12,.24,.36,.46].map(y=>ball(0x9a9894,.012,.012,.01,q*.085,y,-.19))),...[0,1,2,3,4,5,6].map(i=>ball(0x9a9894,.011,.011,.009,-.16+i*.028,-.07-Math.sin(i/6*3.14)*.06,-.165)),box(0xd09a22,.05,.035,.008,-.13,.4,-.192)],
   head:()=>[keep(ball(grime(0xd09a22),.16,.095,.165,0,.935,0)),box(grime(0xd09a22),.18,.022,.12,0,.915,-.17),ball(0x4a2c18,.145,.105,.088,0,.73,-.08),box(0x4a2c18,.17,.036,.038,0,.772,-.152),ball(0x4a2c18,.155,.12,.13,0,.84,.075),ball(0x4a2c18,.12,.19,.09,0,.68,.125)],
   body:()=>[...vest(0x5e1c1c).map(p=>as('leather',p)),sheet(0xd9d5cc,[[-.095,.3],[.095,.3],[.095,.44],[-.095,.44]],{back:true,up:.005}),sheet(grime(0xd09a22),[[-.06,.33],[.06,.33],[.06,.41],[-.06,.41]],{back:true,up:.004,line:false}),ring(0x8a8884,.17,.022,0,-.05,0,.7)],
   thigh:o=>[as('leather',sheet(0x5e1c1c,[[.6,-.18],[2.4,-.18],[2.2,-.44],[.8,-.44]].map(([a,y])=>[o*a,y]),{round:true}))]},
  4:{skin:0xc99c84,top:grime(0xd8aa3a),arm:grime(0xd8aa3a),fore:grime(0xb08a2c),pants:grime(0x3c4a52),boot:grime(0x2a7a74),armor:grime(0x4a3a5a),
   extra:()=>[...[0,1,2].map(i=>box([0x2a5ca8,0xb02c24,0xd9d5cc][i],.012,.085,.012,.06+i*.022,.36,-.19)),...[-.12,.12].map(x=>box(0x9a9894,.04,.03,.012,x,.5,-.178)),{...ball(0xd9d5cc,.03,.03,.014,.09,.37,.374),on:'chest'},{...ball(0x6a9a4a,.024,.024,.014,-.15,.33,.352),on:'chest'}],
   head:()=>[ball(0x8a4a22,.146,.12,.12,0,.845,.045),keep(ball(0x8a4a22,.155,.08,.16,0,.945,.01)),box(0x8a4a22,.18,.048,.06,.03,.945,-.125),...glasses(0xc8dae0,.046,true),box(0x6a3a2a,.06,.015,.02,0,.73,-.142)],
   body:()=>[sheet(grime(0x4a3a5a),[[-.15,.02],[.15,.02],[.17,.3],[.1,.47],[0,.38],[-.1,.47],[-.17,.3]],{mid:[0,.25],up:.009}),strap(grime(0xb02c24),[[0,.52],[0,.3]],.045,{up:.009}),...[as('leather',ball(grime(0x8a2c34),.22,.24,.15,0,.28,.25)),as('leather',ball(grime(0x6e2028),.14,.11,.07,0,.19,.38)),ball(0xc89a30,.022,.032,.018,0,.23,.452)].map(p=>({...p,on:'chest'})),...[-.1,.1].map(x=>strap(DARK,[[x*1.1,.57],[x*1.25,.4],[x*1.45,.2]],.036))],
   shin:()=>[as('sneaker',ball(grime(0x2a7a74),.115,.08,.2,0,-.5,-.09)),as('sneaker',CHARS.kit.sole(0xc8c2b4,-.578,.042,CHARS.kit.outline([0,0,.096],[0,-.09,.115,.2])))]},
  5:{skin:0xb89078,top:grime(0x8c2230),arm:grime(0x8c2230),fore:grime(0x6e1a26),pants:grime(0x2e1a1c),boot:grime(0x3a1a20),armor:grime(0x6e1a26),
   extra:()=>[...[-.15,-.05,.06,.16].map((x,i)=>cone(BONE,.014,.075,x,-.075,-.17+Math.abs(x)*.25,[Math.PI,0,0])),ball(0xe0a848,.028,.034,.016,0,.4,-.196),box(grime(0x4a2a14),.075,.06,.008,-.06,1.0,-.105,[.3,0,.3])],
   head:()=>[keep(lathe(grime(0x8c2230),[[.001,0],[.22,0],[.22,.016],[.001,.018]],0,.93,0)),keep(cone(grime(0x8c2230),.135,.19,0,1.02,.025,[.3,0,0])),ring(0xc0983a,.14,.017,0,.957,0),{...limb(0xb4b0a6,[0,.4,-.2],[0,.7,-.09],.018,.09),on:'head'},ball(0xb4b0a6,.108,.065,.08,0,.715,-.055),...[-1,1].map(q=>limb(0xc4c0b6,[q*.01,.775,-.156],[q*.105,.725,-.12],.02,.01)),...[-1,1].map(s=>box(0xb4b0a6,.058,.018,.018,s*.055,.87,-.148)),ball(0x9a968e,.16,.19,.11,0,.77,.085)],
   under:()=>[drape(grime(0x8c2230),[[.03,0],[-.05,0],[-.14,.222,.86],[-.3,.275,.88],[-.48,.33,.9]],0,6.2832,{skirt:true,fold:7,gap:.008,cols:28,net:[8,[-.1,-.23,-.36,-.49]]}),drape(0xa8852e,[[-.44,.327,.9],[-.49,.342,.9]],0,6.2832,{skirt:true,fold:7,cols:28,on:0})],skirt:.76,
   body:()=>[ring(0xa8852e,.19,.024,0,-.04,0,.7),...[-.105,.105].map(x=>strap(0xa8852e,[[x*.75,.55],[x,.3],[x*.9,0]],.028,{up:.005})),...[[-.16,.42],[.05,.2],[-.05,.12],[.165,.3]].map(([x,y])=>ball(0xe0a848,.02,.02,.01,x,y,-.178))]},
  6:{skin:0xae7a56,top:grime(0x3a5ac0),arm:0xae7a56,fore:0xae7a56,pants:grime(0x9a4a28),boot:grime(0x8a6a40),armor:grime(0x8a5a30),
   extra:()=>[...[...Array(9)].map((_,i)=>{const a=-.95+i*.24;return ball(i&1?0xd9d5cc:0x6a4a2a,.015,.02,.012,Math.sin(a)*.15,.52-Math.cos(a)*.13,-.195)}),cone(0x7ab83a,.02,.12,-.15,.97,.06,[.4,0,.6]),cone(0xe8842a,.016,.1,-.17,.95,.03,[.2,0,.9])],
   head:()=>[keep(ball(grime(0x8a5a26),.168,.12,.17,0,.9,.035)),...[-1,1].map(s=>ball(0x8a5a26,.068,.21,.075,s*.142,.7,.035)),ball(0x8a5a26,.14,.2,.075,0,.68,.115),ball(0x8a5a26,.095,.075,.065,0,.728,-.1),ring(grime(0xe8842a),.155,.019,0,.918,0),cyl(0xd9d5cc,.038,.03,.07,.05,1.0,0),ball(grime(0xc8342a),.095,.05,.095,.05,1.045,0),...[[.02,1.068,-.055],[.09,1.075,.015]].map(p=>ball(0xe8e4da,.016,.012,.016,...p))],
   body:()=>[disc(grime(0x7ab83a),.13,0,.31,{up:.004}),disc(grime(0xe8842a),.088,0,.31,{up:.003}),disc(grime(0xf0d23a),.043,0,.31,{up:.003}),...[-.12,-.07,-.025,.025,.07,.12].map((x,i)=>ball(grime([0xb02c24,0xf0d23a,0xe8842a,0xd9d5cc][i%4],.12),.024,.024,.024,x,.55-.07*(1-Math.abs(x)*5),-.18)),...[-.16,-.055,.055,.16].map((x,i)=>({...box(grime([0x7ab83a,0xe8842a][i%2]),.085,.27,.024,x,-.2,-.155,[0,0,x*.6]),flap:true}))],
   shin:()=>[ring(grime(0xf0d23a),.08,.018,0,-.36,0),ring(grime(0xe8842a),.084,.016,0,-.12,0)]},
  7:{skin:0x74462e,top:grime(0xb4522c),arm:0x74462e,fore:0x74462e,pants:grime(0x3a3a40),shinCol:0x74462e,legKind:'jean',boot:grime(0x9a3428,.2),armor:0x34302e,
   extra:()=>[box(0xc89a30,.07,.048,.016,0,.015,-.14),...[-1,1].map(q=>box(0x74462e,.03,.01,.008,q*.07,-.075,-.14,[0,0,q*.2])),ring(0xc89a30,.06,.007,0,.618,0,.8)],
   head:()=>[keep(ball(0x140f0c,.205,.15,.2,0,.915,.045)),...[-1,1].map(s=>ball(0x140f0c,.09,.11,.12,s*.14,.855,.05)),box(DARK,.19,.034,.016,0,.842,-.166),box(0x140f0c,.07,.02,.02,0,.752,-.148),box(0xc89a30,.012,.045,.012,.148,.79,-.04)],
   body:()=>[...[...Array(9)].map((_,i)=>{const a=-.9+i*.225;return ball(0xc89a30,.02,.02,.017,Math.sin(a)*.13,.6-Math.cos(a)*.16,-.165)}),ball(0xc89a30,.042,.05,.022,0,.4,-.188)],
   shin:()=>[CHARS.kit.sole(grime(0x2a2624),-.548,.028,CHARS.kit.outline([0,0,.096],[0,-.066,.1,.175]))]}};
 function cyl(c,r0,r1,h,x,y,z){return lathe(c,[[.001,-h/2],[r0,-h/2],[r1,h/2],[.001,h/2]],x,y,z)}
 // small finishing pieces; anything this small is dropped from the far model, so range costs nothing
 const STITCH=0xc8b48c,SOOT=0x241c18;
 const stud=(c,x,y,z,r=.011)=>ball(c,r,r,r*.7,x,y,z);
 const patch=(c,x,y,z,w,h,rz=0)=>[as('leather',box(c,w,h,.012,x,y,z,[0,0,rz])),...[-1,1].map(q=>box(STITCH,w*.8,.006,.004,x+Math.sin(-rz)*q*h*.34,y+Math.cos(rz)*q*h*.34,z-.008*Math.sign(-z||1),[0,0,rz]))];
 const pouch=(x,y,z,c=LEATHER)=>[as('leather',box(c,.075,.095,.05,x,y,z)),as('leather',box(DARK,.08,.032,.056,x,y+.042,z)),stud(METAL,x,y+.028,z+(z<0?-.031:.031))];
 const torsoTrim=s=>[
  // belt: buckle, studs, pouches and a canteen
  box(METAL,.085,.065,.02,.0,-.04,-.128),box(DARK,.05,.035,.022,0,-.04,-.132),...[-.11,-.07,.07,.11].map(x=>stud(BONE,x,-.04,-.108+Math.abs(x)*.12)),
  ...pouch(-.15,-.075,-.075),...pouch(.14,-.075,.085,s.armor),as('metal',ball(0x5a6458,.055,.075,.042,-.13,-.085,.095)),cyl(DARK,.018,.018,.03,-.13,-.005,.095),
  // bandolier rounds along the chest strap
  ...[0,1,2,3,4,5].map(i=>{const t=-.2+i*.085;return box(0xc8982e,.026,.064,.022,-.02-t*.5,.28+t*.83,-.205+Math.abs(t)*.05,[0,0,.55])}),
  // back harness, a rolled bedroll and patches
  ...[-1,1].map(q=>as('strap',strap(LEATHER,[[q*.13,.56],[q*.1,.36],[q*.055,.05]],.042,{back:true}))),
  as('drape',limb(s.armor,[-.15,.1,.17],[.15,.1,.17],.048,.048)),...[-.08,.08].map(x=>box(DARK,.022,.11,.11,x,.1,.17)),
  ...patch(grime(s.armor,.1),.1,.17,-.158,.075,.085,.25),
  // collar, stitched seams and rivets on the shoulder plate
  ring(s.armor,.092,.016,0,.612,0,.82),...[[-.3,.585,-.075],[-.23,.585,-.075],[-.345,.545,-.075]].map(p=>({...stud(BONE,...p),free:true,on:'clavL'})),
  // ears, brow, war paint and a scar
  ...[-1,1].map(q=>paint(SOOT,[[q*.05,.8],[q*.11,.812]],.016)),paint(0x7a3a30,[[.085,.825],[.06,.755]],.01)];
 const legTrim=(s,o)=>[...pouch(o*.098,-.34,-.02,s.armor),as('strap',box(DARK,.035,.02,.19,o*.09,-.33,0)),ring(DARK,.094,.012,0,-.4,0),...patch(grime(s.armor,.05),-o*.02,-.3,-.098,.07,.08,o*.2),stud(METAL,o*.1,-.19,-.06)];
 const shinTrim=(s,o)=>[...[-.45,-.485,-.52].map((y,i)=>box(STITCH,.07,.008,.008,0,y,-.098-i*.028,[.5*i,0,i&1?.3:-.3])),as('metal',ball(METAL,.062,.038,.045,0,-.548,-.188)),
  ...[-1,1].flatMap(q=>[stud(METAL,q*.052,-.02,-.11),stud(METAL,q*.048,-.07,-.104)]),as('strap',ring(DARK,.086,.011,0,-.035,0)),
  ...(o>0?[as('leather',box(DARK,.03,.16,.05,.08,-.24,0)),box(METAL,.022,.07,.028,.082,-.13,0),box(LEATHER,.028,.02,.06,.082,-.163,0)]:[])];
 // wrist guard with studs, knuckle plate and finger wraps
 const armTrim=(s,e,w)=>{const at=t=>e.map((v,k)=>v+(w[k]-v)*t);return[as('leather',limb(LEATHER,at(.42),at(.74),.062,.056)),...[.48,.58,.68].map(t=>{const q=at(t);return stud(BONE,q[0],q[1]+.059,q[2],.012)}),
  ring(DARK,.054,.009,...at(.9)),box(DARK,.078,.03,.05,w[0],w[1]+.045,w[2]),...[-1,0,1].map(q=>stud(METAL,w[0]+q*.025,w[1]+.064,w[2],.009)),
  as('leather',ball(s.armor,.05,.05,.05,e[0]+(e[0]>0?.028:-.028),e[1]-.012,e[2]+.022))]};
 // ----- what every scavenger wears over the smooth body -----
 const thigh=(s,o)=>s.skirt?[]:[ring(LEATHER,.106,.017,0,-.19,0),as('leather',box(s.armor,.07,.16,.13,o*.1,-.22,0)),...legTrim(s,o),...(s.thigh?s.thigh(o):[])];
 const shin=(s,o)=>[as('leather',ball(s.armor,.078,.095,.05,0,-.03,-.06)),ring(LEATHER,.086,.013,0,-.24,0),...shinTrim(s,o),...(s.shin?s.shin(o):[])];
 const torso=(s,tag)=>[...(s.under?s.under():[]),
  as('leather',ring(LEATHER,.158,.028,0,-.04,0,.68)),box(METAL,.06,.05,.025,.02,-.04,-.115),
  // one strap, one spiked plate and a patch of scrap: the marks of a raider whatever he wears
  as('strap',strap(LEATHER,[[-.19,.55],[-.1,.4],[.0,.24],[.13,.0]],.055)),box(METAL,.08,.065,.035,.035,.33,-.196),
  as('metal',{...ball(s.armor,.125,.085,.125,-.262,.525,0),free:true}),{...cone(BONE,.03,.13,-.3,.625,0,[0,0,.45]),free:true,on:'clavL'},{...cone(METAL,.026,.1,-.37,.565,.05,[0,0,1]),free:true,on:'clavL'},
  ...(s.skirt?[]:[[-.15,-.12,.11],[.14,-.13,.1],[-.08,-.15,-.11],[.11,-.17,-.11]]).map(([x,y,z],i)=>as('leather',{...box(i&1?s.top:LEATHER,.1,.24+i%3*.06,.028,x,y-.04,z*1.3,[0,0,(i-1.5)*.1]),flap:true})),
  ball(0x2a0e0c,.034,.012,.012,0,.757,-.131),
  ...torsoTrim(s),...s.head(),...s.body(tag),...(s.extra?s.extra():[])];
 const eyes=()=>[-.054,.054].map(x=>({...ball(0xc9761a,.017,.011,.01,x,.836,-.151),size:1}));
 const scarf=tag=>[ring(tag,.108,.036,0,.648,0,.9),box(tag,.08,.19,.028,.095,.52,-.17,[0,0,.2])];
 const GRIP=BODY.GRIP[0],specs={};
 // builds: from wiry to heavy, so a crowd does not look cloned from one body
 const BUILD={'-1':{arm:.96,leg:.96},0:{leg:.95},1:{belly:1.12,wide:1.05,arm:1.06},2:{belly:1.18,waist:1.12,arm:.92},3:{arm:1.12,wide:1.05,belly:1.05},4:{arm:.78,leg:.8,wide:.86,waist:.86,neck:.88,shoeK:1.2},5:{wide:.98},6:{arm:.9,leg:.92},7:{arm:1.08,baggy:.004}};
 const GAIT={'-1':{hunch:.08,wide:1.15},0:{hunch:.025,wide:1.35},1:{hunch:.015,wide:1.2},2:{hunch:.07,wide:1.1},3:{hunch:.06,wide:1.3},4:{hunch:.05,wide:.8},5:{hunch:.035},6:{hunch:.02,wide:1.1},7:{hunch:.04,wide:1.2}};
 function spec(k,tag){const id=k+'/'+tag;if(specs[id])return specs[id];const s=S[k],bare=s.arm===s.skin,skin=BODY.human({skin:s.skin,top:s.top,sleeve:bare?0:1.86,sleeveC:s.arm===s.top?undefined:s.arm,fore:bare&&s.fore!==s.skin?s.fore:undefined,pants:s.pants,pants_len:s.shinCol?.62:1,pants_top:s.skirt,shinC:s.shinCol,shoe:s.boot,sole:0x1d1917,boot:s.legKind==='jean'?.24:.34,scowl:.4,brow:0x1d1410,...BUILD[k]}),l={},m={};
  return specs[id]={res:2.1,crowd:true,gait:GAIT[k],skin,wear:skin,thigh:o=>l[o]||(l[o]=thigh(s,o)),shin:o=>m[o]||(m[o]=shin(s,o)),arm:(a,e,h)=>armTrim(s,e,h),
   // no whites in their eyes, only a dull amber shine in dark sockets
   body:[...torso(s,tag),...scarf(tag),...eyes().map(p=>({...p,on:'head',far:true,size:.2,glow:.3,line:false})),...[-1,1].map(q=>({...ball(0x1d1512,.032,.02,.016,q*.054,.834,-.137),size:.2,far:true,on:'head',line:false}))]}}
 function make(style,team){const k=S[style]?style:-1,tag=tagOf(team),o=BODY.actor('k'+k+'/'+tag,()=>spec(k,tag),0,[0],null,true);
  o.crowd=true;BODY.pose(o,.016,0,{hands:GRIP,crowd:true});return o}
 // build a look ahead of time (while the last boss is falling), so the next wave arrives without a hitch
 const tagOf=team=>{const h={};C.setHex(team).getHSL(h);return C.setHSL(h.h,h.s*.55,h.l*.62).getHex()};
 // build a look ahead of time, in the background
 const warm=(style,team,now)=>{const k=S[style]?style:-1,tag=tagOf(team);BODY.prepare('k'+k+'/'+tag,()=>spec(k,tag),0,now)};
 return{make,warm,S,spec}})();
