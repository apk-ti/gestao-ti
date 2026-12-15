const NOW = Date.now(), DAY = 86400000
const people = [
 {username:'Cleberson Silva',initials:'CS'},{username:'Eduardo Santos',initials:'ES'},{username:'Clarissa Oliveira',initials:'CO'},
 {username:'Cristopher Nascimento Albuquerque',initials:'CN'},{username:'Valdinei',initials:'V'}]
const st = {fila:['fila','open'],backlog:['backlog','unstarted'],pendente:['pendente','unstarted'],exec:['em execução','custom'],ai:['aguardando interno','custom'],ae:['aguardando externo','custom'],rd:['retorno datapar','custom'],rs:['retorno solicitante','custom'],canc:['cancelado','done'],conc:['concluido','closed']}
const tags=['gr','manifesto','ciot','relatório','geral','outros','integração fiscal']
const titles=['Erro ao emitir MDF-e para carga com múltiplos destinatários e CIOT pendente de averiguação','Ajuste relatório','Cadastro de motorista','Integração GR com seguradora não retorna protocolo após envio do manifesto eletrônico']
const out=[]
let i=0
const add=(k,n,closed)=>{for(let j=0;j<n;j++){i++;const [s,t]=st[k];const created=NOW-(i*2.1%90)*DAY-DAY
 out.push({id:'t'+i,name:titles[i%4]+(i%3?'':' — urgente para operação'),status:{status:s,type:t},priority:{priority:['urgent','high','normal','low'][i%4]},
 tags:Array.from({length:1+(i%4)},(_,x)=>({name:tags[(i+x)%tags.length]})),assignees:k==='fila'?[]:[people[i%5],...(i%7===0?[people[(i+1)%5]]:[])],
 date_created:String(created),start_date:String(created),date_closed:closed?String(created+((i%9)+1)*DAY):null,date_updated:String(NOW-(i%6)*DAY)})}}
add('fila',6);add('backlog',9);add('pendente',14);add('exec',17);add('ai',7);add('ae',8);add('rd',5);add('rs',4);add('canc',5,true);add('conc',90,true)
// concluídos nesta semana
out.filter(t=>t.status.type==='closed').slice(0,14).forEach((t,x)=>{t.date_closed=String(NOW-(x%4)*DAY)})
export default out
