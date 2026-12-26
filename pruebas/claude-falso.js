// Servidor de mentira con la forma de la API de Claude: cada pedido consume un paso del guion y queda anotado
module.exports=()=>{const pedidos=[],f={pedidos,guion:[],clave:'sk-ant-prueba-'+'a'.repeat(30),pausa:0};
 const sse=(m)=>{const o=[],e=(t,d)=>o.push(`event: ${t}\ndata: ${JSON.stringify({type:t,...d})}\n\n`),c=m.content;
  e('message_start',{message:{id:'msg_'+pedidos.length,type:'message',role:'assistant',model:'claude-sonnet-5-6',content:[],stop_reason:null,stop_sequence:null,usage:{input_tokens:1000,output_tokens:1,cache_creation_input_tokens:4000,cache_read_input_tokens:0}}});
  c.forEach((b,i)=>{if(b.type=='text'){e('content_block_start',{index:i,content_block:{type:'text',text:''}});for(const p of b.text.match(/[\s\S]{1,12}/g))e('content_block_delta',{index:i,delta:{type:'text_delta',text:p}})}
   else if(b.type=='thinking'){e('content_block_start',{index:i,content_block:{type:'thinking',thinking:'',signature:''}});e('content_block_delta',{index:i,delta:{type:'signature_delta',signature:b.signature}})}
   else if(b.type=='tool_use'){e('content_block_start',{index:i,content_block:{type:'tool_use',id:b.id,name:b.name,input:{}}});const j=JSON.stringify(b.input);for(const p of j.match(/[\s\S]{1,20}/g))e('content_block_delta',{index:i,delta:{type:'input_json_delta',partial_json:p}})}
   e('content_block_stop',{index:i})});
  e('message_delta',{delta:{stop_reason:m.stop||'end_turn',stop_sequence:null},usage:{output_tokens:200}});e('message_stop',{});return o};
 /* las reglas de la API que más fácil se rompen */
 const revisa=q=>{const m=q.messages;if(m[0].role!='user')return'empieza con assistant';if(m.at(-1).role!='user')return'termina con assistant';for(const x of m)if(!x.content.length||x.content.some(c=>c.type=='text'&&!c.text.trim()))return'texto vacío';
  for(let i=0;i<m.length;i++)if(m[i].role=='assistant'){const u=m[i].content.filter(c=>c.type=='tool_use').map(c=>c.id),r=(m[i+1]?.content||[]).filter(c=>c.type=='tool_result').map(c=>c.tool_use_id);if(u.join()!=r.join())return'tool_use sin tool_result'}
  if(q.temperature!==undefined||q.tool_choice)return'parámetro que ya no va';for(const x of['model','max_tokens','system','tools'])if(!q[x])return'falta '+x;return''};
 f.atiende=(metodo,ruta,cab,cuerpo)=>{if(cab['x-api-key']!=f.clave&&cab.authorization!='Bearer '+f.clave)return{s:401,j:{type:'error',error:{type:'authentication_error',message:'invalid x-api-key'}}};if(metodo=='GET')return{s:200,j:{id:'claude-sonnet-5-6',type:'model'}};
  const q=JSON.parse(cuerpo);q.beta=cab['anthropic-beta'];pedidos.push(q);const mal=revisa(q);if(mal){f.roto=mal;return{s:400,j:{type:'error',error:{type:'invalid_request_error',message:mal}}}}
  const p=f.guion.shift()||{content:[{type:'text',text:'Sin guion'}]};if(p.s)return{s:p.s,j:{type:'error',error:{type:p.tipo,message:p.tipo}}};return{s:200,sse:sse(p)}};
 f.usa=(name,input,id)=>({content:[{type:'thinking',signature:'firma-'+id},{type:'tool_use',id:'toolu_'+id,name,input}],stop:'tool_use'});f.dice=text=>({content:[{type:'thinking',signature:'f'},{type:'text',text}]});return f};
