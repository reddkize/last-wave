// Unlockables: one list, one look. Anything not yet earned shows as a blacked-out silhouette and the word LOCKED, never a name, colour or feature.
// To add one: give it an entry here (kind, how to earn it, a test for 'earned', and a silhouette picture if it has one), then use UNLOCK.tile(id) / UNLOCK.locked(id) where it is listed.
const UNLOCK=(()=>{
 const LIST={
  amethyst:{kind:'chief',name:'Amethyst',alias:'???',pic:'boss8e.jpg',lockPic:'boss8lock.jpg',earned:()=>typeof hasChief==='function'&&hasChief('amethyst'),
   how:'Complete the Special Event: beat the mystery boss in Original mode. Solo she comes in wave 9, a duo meets her in wave 12 and a trio in wave 16. Beat her to unlock her as a playable survivor.'},
  bazooka:{kind:'gun',name:'Big Top Bazooka',alias:'???',earned:()=>false,
   how:'Earned inside a Free For All match with a 5 elimination streak. It is not a loadout pick.'}};
 const get=id=>LIST[id],locked=id=>!!LIST[id]&&!LIST[id].earned();
 // a grid tile for a loadout or character list
 const tile=id=>{const u=LIST[id];return`<button class="alt lk" disabled title="${u.how.replace(/"/g,'&quot;')}">LOCKED<small>${u.kind==='gun'?'weapon':'survivor'}</small></button>`};
 return{LIST,get,locked,tile,name:id=>locked(id)?LIST[id].alias:LIST[id].name,how:id=>LIST[id].how}})();
