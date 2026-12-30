const sports=['Football','Basketball','Individuel non précisé','Handball'],colors=['#07876e','#ea782e','#8862cc','#3877cc'],options=[['Campus','Plateau','Yopougon'],['Genre','Homme','Femme'],['Type de sport','Sport collectif','Sport individuel'],['Discipline',...sports]],$=q=>document.querySelector(q),form=$('form'),buttons=[...document.querySelectorAll('nav button')],sum=a=>a.reduce((s,r)=>s+r[4],0),only=(a,k,v)=>a.filter(r=>r[k]===v),count=(a,k,v)=>sum(only(a,k,v)),unique=(a,k)=>[...new Set(a.map(r=>r[k]))],dot=i=>'<i class="dot" style="background:'+colors[i]+'"></i>',box=(t,h)=>'<section><h2>'+t+'</h2>'+h+'</section>',pct=(v,n)=>n?(100*v/n).toLocaleString('fr',{maximumFractionDigits:1})+' %':'—'
let tab=0
form.innerHTML=options.map(([name,...values])=>'<label>'+name+'<select><option value="">Tous</option>'+values.map(v=>'<option>'+v+'</option>').join('')+'</select></label>').join('')+'<button type="reset">↺ Réinitialiser</button>'
form.onchange=render
form.onreset=()=>setTimeout(render)
buttons.forEach((b,i)=>b.onclick=()=>{tab=i;render()})
function bar(a,big=false){return '<div class="bar '+(big?'big':'')+'">'+sports.map((v,i)=>'<div title="'+v+' · '+count(a,2,v)+'" style="background:'+colors[i]+';width:'+100*count(a,2,v)/sum(a)+'%"></div>').join('')+'</div>'}
function grid(a,k,j,title,cols){
 if(!a.length)return '<p>Aucune réponse renseignée pour cette sélection.</p>'
 let chart=j===2,keys=unique(a,k).sort((x,y)=>count(a,k,y)-count(a,k,x))
 cols=cols||unique(a,j).sort()
 function line(name,b){return '<tr><th scope="row">'+name+'</th>'+cols.map(c=>'<td>'+count(b,j,c)+'</td>').join('')+'<th>'+sum(b)+'</th>'+(chart?'<td class="chart">'+bar(b)+'</td>':'')+'</tr>'}
 return '<div class="scroll"><table><thead><tr><th>'+title+'</th>'+cols.map(c=>'<th>'+(chart?dot(sports.indexOf(c)):'')+c+'</th>').join('')+'<th>Total</th>'+(chart?'<th>Répartition</th>':'')+'</tr></thead><tbody>'+keys.map(v=>line(v,only(a,k,v))).join('')+'</tbody><tfoot>'+line('Total',a)+'</tfoot></table></div>'
}
function timeline(a){
 let total=0,days=Array.from({length:30},(_,i)=>{
 let date=new Date(Date.UTC(2026,10,13+i)).toISOString().slice(0,10),n=count(a,3,date)
 return [date.slice(8)+'/'+date.slice(5,7),n,total+=n]})
 let y=n=>220-190*n/total
 return '<p>En vert, les envois du jour. En bleu, le cumul des préinscriptions.</p><div class="scroll"><svg style="min-width:680px;width:100%" viewBox="0 0 960 260" role="img" aria-label="Envois et cumul sur 30 jours">'+[0,Math.floor(total/2),total].map(v=>'<path stroke="#dde5ee" d="M40 '+y(v)+'h915"/><text x="3" y="'+y(v)+'">'+v+'</text>').join('')+days.map(([d,n,c],i)=>'<rect fill="#07876e" x="'+(45+i*30)+'" y="'+y(n)+'" width="20" height="'+(220-y(n))+'"><title>'+d+' · '+n+' envois · cumul '+c+'</title></rect>'+(i%4===0?'<text x="'+(34+i*30)+'" y="245">'+d+'</text>':'')).join('')+'<polyline fill="none" stroke="#3877cc" stroke-width="3" points="'+days.map((r,i)=>(55+i*30)+','+y(r[2])).join(' ')+'"/></svg></div><table><thead><tr><th>Date</th><th>Envois</th><th>Cumul</th></tr></thead><tbody>'+days.map(r=>'<tr><th>'+r.join('</th><th>')+'</th></tr>').join('')+'</tbody></table>'
}
function render(){
 let [camp,g,t,d]=[...form.querySelectorAll('select')].map(e=>e.value)
 let [a,f,c,m,h]=db.map(set=>set.filter(r=>(!camp||camp===r[0])&&(!g||g===r[1])&&(!t||t===(r[2]===sports[2]?'Sport individuel':'Sport collectif'))&&(!d||d===r[2])))
 let n=sum(a),valid=m.filter(r=>r[3]!=='Non précisé')
 $('.cards').innerHTML=[['Préinscriptions',n],['Femmes',count(a,1,'Femme')],['Campus Plateau',count(a,0,'Plateau')],['Football',count(a,2,'Football')]].map(([k,v],i)=>'<article>'+k+'<strong>'+v+'</strong><small>'+(i?pct(v,n):'sur 152 dossiers')+'</small></article>').join('')
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab))
 let html=''
 if(!n)html=box('Aucun dossier','Modifiez ou réinitialisez les filtres.')
 else if(tab===0)html=box('Disciplines',bar(a,true)+'<div class="legend">'+sports.map((v,i)=>'<span>'+dot(i)+v+' <b>'+count(a,2,v)+'</b> · '+pct(count(a,2,v),n)+'</span>').join('')+'</div>')+box('Par campus',grid(a,0,2,'Campus',sports))+box('Par genre',grid(a,1,2,'Genre',sports))+box('Catégories des sports collectifs',grid(c.filter(r=>r[2]!==sports[2]),2,3,'Discipline'))
 else if(tab===1)html=box('Filière et niveau par discipline','<input type="search" aria-label="Rechercher une filière" placeholder="Rechercher une filière, par exemple CF1"><div id="results">'+grid(f,3,2,'Filière',sports)+'</div>')
 else if(tab===2)html=box('Préinscriptions par jour',timeline(h))
 else html=box('Compétition souhaitée par genre','<p>'+sum(valid)+' réponses renseignées sur '+n+' dossiers sélectionnés.</p>'+grid(valid,3,1,'Compétition',['Homme','Femme']))
 $('#content').innerHTML=html
 if(n&&tab===1)$('input').oninput=e=>$('#results').innerHTML=grid(f.filter(r=>r[3].includes(e.target.value.trim().toUpperCase())),3,2,'Filière',sports)
}
render()
