// traducción completa: toda la pantalla, textos de ayuda incluidos
Object.assign(EN,{"WhatsApp oscuro": "WhatsApp dark", "WhatsApp claro": "WhatsApp light", "Telegram claro": "Telegram light", "Telegram oscuro": "Telegram dark", "Instagram claro": "Instagram light", "Instagram oscuro": "Instagram dark", "X claro": "X light", "X oscuro": "X dark", "Facebook claro": "Facebook light", "Facebook oscuro": "Facebook dark", "Violeta": "Violet", "Azul": "Blue", "Rosa": "Pink", "🙂 Stickers": "🙂 Stickers", "🔤 Texto": "🔤 Text", "✂️ Imagen": "✂️ Image", "📋 Plantillas": "📋 Templates", "💾 Exportar": "💾 Export", "🕘 Historial": "🕘 History", "Plantillas": "Templates", "Imagen": "Image", "Exportar": "Export", "Historial": "History", "Mis stickers": "My stickers", "Recortar": "Crop", "Rotar 90°": "Rotate 90°", "Volver al original": "Restore original", "Procesar varios con esta plantilla": "Batch with this template", "Copiar": "Copy", "Copiar y abrir WhatsApp": "Copy and open WhatsApp", "Borrar historial": "Clear history", "Volver a copiar": "Copy again", "Historial vacío": "No history yet", "Borrar": "Delete", "Aplicar": "Apply", "Guardar plantilla": "Save template", "Aplicar sola al cargar": "Apply automatically on load", "Exportar pack": "Export pack", "Importar pack": "Import pack", "Desinstalar Stickerador": "Uninstall Stickerador", "Tocá, arrastrá o pegá tu comprobante acá": "Tap, drag or paste your receipt here", "Nombre de la plantilla": "Template name", "Número (opcional): 549223…": "Number (optional): 549223…", "Número de WhatsApp": "WhatsApp number", "Escribí algo": "Type something", "Color del texto": "Text color", "Color del lápiz": "Pencil color", "Otro emoji": "Another emoji", "Achicar sticker": "Shrink sticker", "Agrandar sticker": "Enlarge sticker", "Ajustes": "Settings", "Idioma": "Language", "Colores": "Colors", "Quitar recuadro": "Remove box", "Arrastrá sobre la parte que querés conservar.": "Drag over the part you want to keep.", "Ese archivo no es un pack válido.": "That file is not a valid pack.", "No se pudo borrar.": "Could not delete.", "No se pudo copiar.": "Could not copy.", "No se pudo copiar. Probá de nuevo.": "Could not copy. Try again.", "No se pudo descargar el pack.": "Could not download the pack.", "No se pudo guardar la plantilla en este navegador.": "Could not save the template.", "Pack descargado. Mandaselo a tus compañeros.": "Pack downloaded. Send it to your coworkers.", "Plantilla aplicada. Revisá que los datos queden tapados.": "Template applied. Check that data is hidden.", "Primero cargá un comprobante y armalo a tu gusto.": "Load a receipt and set it up first.", "Primero cargá un comprobante.": "Load a receipt first.", "Primero guardá una plantilla.": "Save a template first.", "Todavía no hay stickers ni plantillas para compartir.": "No stickers or templates to share yet.", "Plantilla guardada.": "Template saved.", "Plantilla borrada.": "Template deleted.", "Pack importado.": "Pack imported.", "Copiado. Pegalo con Ctrl+V.": "Copied. Paste with Ctrl+V.", "Imagen copiada. En el chat: Ctrl+V y Enter.": "Image copied. In the chat: Ctrl+V, then Enter."});
RX.push([/^Listos (\d+) de (\d+) .*/,'$1 of $2 saved in Downloads/Stickerador. Check each one before sending.']);
const tr=t=>{if(EN[t])return EN[t];const r=RX.find(r=>r[0].test(t));return r?t.replace(r[0],r[1]):null};
translate=function(){
  const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let n;n=walk.nextNode();){
    if(/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName)) continue;
    if(lang==='es'){if(n._es!==undefined){n.data=n._es;delete n._es}continue}
    const t=n.data.trim(), out=n._es===undefined&&tr(t);
    if(out&&out!==t){n._es=n.data;n.data=n.data.replace(t,()=>out)}
  }
  document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e=>{
    for(const a of ['placeholder','title','aria-label']){
      const v=e.getAttribute(a); if(v===null) continue;
      const k='es_'+a; if(e[k]===undefined) e[k]=v;
      const out=lang==='en'&&EN[e[k]]||e[k];
      if(v!==out) e.setAttribute(a,out);
    }
  });
  const code=lang==='en'?'ES':'EN'; if(langBtn.textContent!==code) langBtn.textContent=code;
  document.documentElement.lang=lang;
};
new MutationObserver(translate).observe(document.body,{childList:true,subtree:true});
translate();
