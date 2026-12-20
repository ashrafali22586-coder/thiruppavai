/* view toggle, text size, today's panel */
(function(){
  var W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function todayISO(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  var now=todayISO();

  var btns=[].slice.call(document.querySelectorAll('.seg button'));
  function setView(v,save){
    document.body.setAttribute('data-view',v);
    btns.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.view===v));});
    if(save){try{localStorage.setItem('tp-view',v);}catch(e){}}
  }
  btns.forEach(function(b){b.addEventListener('click',function(){setView(b.dataset.view,true);});});
  try{var sv=localStorage.getItem('tp-view');if(sv==='ta'||sv==='tl'||sv==='both')setView(sv,false);}catch(e){}

  // mark today wherever a date is on the page
  [].forEach.call(document.querySelectorAll('[data-date]'),function(el){
    if(el.getAttribute('data-date')===now){
      el.classList.add('is-today');
      if(el.classList.contains('day')&&!el.querySelector('.flag')){
        var f=document.createElement('span');f.className='flag';f.textContent='Today';
        var h=el.querySelector('.head');if(h)h.appendChild(f);
      }
    }
  });

  // today's panel on the home page
  var panel=document.getElementById('todayPanel');
  if(panel){
    var card=document.querySelector('.day[data-date="'+now+'"]');
    if(card){
      var ta=card.querySelector('.v-ta .verse p');
      var tl=card.querySelector('.v-tl .verse p');
      var d=new Date(now+'T00:00:00');
      panel.innerHTML='<section class="today-panel"><p class="when">'+W[d.getDay()]+', '+d.getDate()+' '+M[d.getMonth()]+
        ' &middot; Margazhi '+card.id.split('-')[1]+'</p><h2>'+(ta?ta.textContent:'')+'</h2>'+
        '<p class="tl">'+(tl?tl.textContent:'')+'</p>'+
        '<a class="btn" href="#'+card.id+'">Read today\'s pasuram</a></section>';
    }
  }
  var go=document.getElementById('goToday');
  if(go) go.addEventListener('click',function(){
    var el=document.querySelector('[data-date="'+now+'"]');
    if(el) el.scrollIntoView({block:'start',behavior:'smooth'});
    else console.log('Today is outside Margazhi');
  });

  // newsletter: show thanks without leaving the page
  var f=document.getElementById('subscribe');
  if(f) f.addEventListener('submit',function(e){
    e.preventDefault();
    fetch(f.action,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}})
      .then(function(){f.reset();var m=document.getElementById('submsg');if(m)m.hidden=false;})
      .catch(function(){f.submit();});
  });
})();