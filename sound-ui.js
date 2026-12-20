'use strict';
(()=>{
 const audio=typeof worldAudio==='undefined'?null:worldAudio;
 const toggle=document.getElementById('sound-toggle'),panel=document.getElementById('sound-panel');
 if(!audio||!toggle||!panel)return;
 function open(value){panel.hidden=!value;toggle.setAttribute('aria-expanded',String(value));if(value)audio.unlock()}
 for(const [key,label,mute] of [['music','music','mute-music'],['effects','effects','mute-effects']]){
   const slider=document.getElementById(label+'-level'),value=document.getElementById(label+'-value'),check=document.getElementById(mute);
   slider.value=Math.round(audio.prefs[key]*100);value.textContent=slider.value+'%';check.checked=audio.prefs[key+'Muted'];
   slider.addEventListener('input',()=>{audio.set(key,Number(slider.value)/100);value.textContent=slider.value+'%'});
   slider.addEventListener('change',()=>{audio.unlock().then(()=>{if(key==='effects')audio.play('star')})});
   check.addEventListener('change',()=>audio.set(key+'Muted',check.checked));
 }
 toggle.onclick=()=>open(panel.hidden);document.getElementById('sound-close').onclick=()=>open(false);
})();
