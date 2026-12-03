export type Entry = { id: string; type: 'expense' | 'income'; date: string; description: string; category: string; amount: number; hours?: number; dailyRate?: number; notes: string }
export const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const months = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
export function number(value: unknown): number {
 if (typeof value === 'number') return value
 const text = String(value ?? '').replace(/R\$|\s/g, '')
 return Number(text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text)
}
function date(value: unknown): string {
 if(typeof value === 'number') { const d = new Date(Date.UTC(1899,11,30)+value*86400000); return Number.isFinite(d.getTime()) ? d.toISOString().slice(0,10) : '' }
 if(value instanceof Date) return `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,'0')}-${String(value.getDate()).padStart(2,'0')}`
 const s=String(value ?? '').trim(); if(/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.slice(0,10); if(/^\d{4}-\d{2}-\d{2}$/.test(s)) return s
 const m=s.match(/^(\d{2})\/(\d{2})\/(\d{2}|\d{4})$/); return m ? `${m[3].length===2?'20':''}${m[3]}-${m[2]}-${m[1]}` : ''
}
export async function importWorkbook(data: ArrayBuffer, type: Entry['type']): Promise<{ entries: Entry[]; skipped: number }> {
 const XLSX = await import('xlsx')
 const book=XLSX.read(data,{type:'array',cellDates:false,raw:true}); const name=book.SheetNames.find(n=>n.toLowerCase()===(type==='expense'?'gastos':'ganhos')) ?? book.SheetNames[0]
 const rows=XLSX.utils.sheet_to_json<unknown[]>(book.Sheets[name],{header:1,defval:''}); const entries:Entry[]=[]; let skipped=0
 const add=(d:string,description:unknown,amount:unknown,category:unknown,notes:unknown='',hours?:unknown,rate?:unknown)=>{ const a=number(amount); if(!d||!String(description).trim()||!Number.isFinite(a)||a===0) {skipped++;return} entries.push({id:crypto.randomUUID(),type,date:d,description:String(description),amount:a,category:String(category||'Outros'),notes:String(notes),hours:number(hours)||undefined,dailyRate:number(rate)||undefined}) }
 // Backup: repeated monthly blocks, with a header on row 3.
 if(rows[2]?.some(c=>String(c)==='Custo') && type==='expense') {
 let month=0, year=2026
 for(let c=0;c<rows[2].length;c++){ const raw=rows[0]?.[c]; const label=String(raw??''); const parsedDate=date(raw); if(parsedDate){month=Number(parsedDate.slice(5,7));year=Number(parsedDate.slice(0,4))} const mm=label.match(/^(\d{2})\/(\d{4})$/); const en=label.match(/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\/(\d{2})$/i); if(mm){month=Number(mm[1]);year=Number(mm[2])} if(en)month=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(en[1].toLowerCase())+1
 if(String(rows[2][c])==='Tipo'&&month) for(const row of rows.slice(3)){if(!row[c]||/total|soma|sobra/i.test(String(row[c])))continue; add(`${year}-${String(month).padStart(2,'0')}-01`,row[c],row[c+1],rows[1]?.[c]||'Outros','Importado do backup; dia não informado na planilha.')}
 }
 } else if(rows[2]?.some(c=>String(c)==='Total dia')&&type==='income') {
 let dateCol=-1
 for(let c=0;c<rows[2].length;c++) {
 if(String(rows[2][c])==='Dias')dateCol=c
 if(String(rows[2][c])==='Total dia'&&dateCol>=0) {
 const hasOwnDate=String(rows[2][c-3])==='Dias'; const start=hasOwnDate?c-3:c-2
 for(const row of rows.slice(3)){const d=date(row[dateCol]);if(d)add(d,rows[1]?.[start]||'Trabalho',row[c],rows[1]?.[start]||'Trabalho',row[c+1],row[c-2],hasOwnDate?row[c-1]:undefined)}
 }
 }
 } else {
 const norm=(v:unknown)=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
 const headers=(rows[0]??[]).map(norm); const col=(names:string[])=>headers.findIndex(h=>names.includes(h)); const dc=col(['data','date','dias']), ac=col(['valor','amount','custo','total dia']), tc=col(['descricao','title','tipo','description']), cc=col(['categoria','category']), nc=col(['observacoes','obs','notes'])
 if(dc<0||ac<0||tc<0)throw new Error('Colunas necessárias: data, descrição e valor. Você também pode importar o backup original de gastos ou ganhos.')
 for(const row of rows.slice(1))if(row.some(Boolean))add(date(row[dc]),row[tc],row[ac],row[cc],row[nc],row[col(['horas','horas trabalhadas'])],row[col(['diaria','valor diaria'])])
 }
 return {entries,skipped}
}
