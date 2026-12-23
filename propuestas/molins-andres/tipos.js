(()=>{
 const root=document.documentElement,url=new URL(location.href)
 const options={lora:'Lora',dm:'DM Sans',original:'Original'}
 let key=url.searchParams.get('tipo')
 if(!Object.hasOwn(options,key))key='lora'
 root.dataset.tipo=key
 if(!url.searchParams.has('comparar'))return
 addEventListener('DOMContentLoaded',()=>{
  const panel=document.createElement('aside')
  panel.id='comparador'
  panel.setAttribute('aria-label','Comparar titulares')
  for(const [id,title] of Object.entries(options)){
   const btn=document.createElement('button')
   btn.type='button';btn.textContent=title
   btn.setAttribute('aria-pressed',String(id===key))
   btn.onclick=()=>{
    root.dataset.tipo=id
    const u=new URL(location.href)
    u.searchParams.set('tipo',id)
    history.replaceState(history.state,'',u)
    panel.querySelectorAll('[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)))
   }
   panel.append(btn)
  }
  const exit=document.createElement('button')
  exit.textContent='×';exit.setAttribute('aria-label','Cerrar comparador')
  exit.onclick=()=>{panel.remove();const u=new URL(location.href);u.searchParams.delete('comparar');history.replaceState(history.state,'',u)}
  panel.append(exit);document.body.append(panel)
 })
})()
