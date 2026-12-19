/* TIPOS handoff v1: open an existing setup, never start or change progress. */
(function(){
 const params=new URLSearchParams(location.hash.slice(1));
 if([...params.keys()].length!==2||params.getAll('coach').length!==1||params.getAll('context').length!==1)return;
 const id=params.get('coach'),requested=params.get('context'),p=TIP9_PRACTICES.find(x=>x.id===id);
 if(!p||!p.contexts.includes(requested))return;
 let active=true;
 const originalShow=show,originalBack=$('setupBack').onclick;
 function dismiss(){
  active=false;
  if(location.hash.startsWith('#coach='))history.replaceState(null,'',location.pathname+location.search);
 }
 show=function(id,heading){
  originalShow(id,heading);
  if(active&&['home','welcome','library','recommend'].includes(id))dismiss();
  $('coach9Intro').hidden=!(active&&id==='setup');
  $('coach9ReturnSetup').hidden=!(active&&id==='setup');
  $('coach9ReturnComplete').hidden=!(active&&id==='complete');
 };
 $('setupBack').onclick=function(){
  if(active){dismiss();if(state.seen)home();else show('welcome');return;}
  originalBack();
 };
 context=requested;
 openPractice(p.id,'coach');
})();
