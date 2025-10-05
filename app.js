const DATA = window.SWARNIM_DATA;
const fmt = n => '₹' + Number(n).toLocaleString();

document.addEventListener('DOMContentLoaded',()=>{
  document.getElementById('kpi-income').textContent=fmt(DATA.totals.income);
  document.getElementById('kpi-expenses').textContent=fmt(DATA.totals.expenses);
  document.getElementById('kpi-balance').textContent=fmt(DATA.totals.balance);
  renderIncome();
  renderExpenses();
  renderCharts();
  document.getElementById('income-filter').addEventListener('change',renderIncome);
});

function renderIncome(){
  const tbody=document.querySelector('#income-table tbody');
  tbody.innerHTML='';
  const filter=document.getElementById('income-filter').value;
  const rows=[];
  DATA.income.forEach(i=>{
    if(filter==='contribution' && i.contribution===0)return;
    if(filter==='donation' && i.donation===0)return;
    const total=i.contribution+i.donation;
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${i.from}</td><td>${i.flat}</td><td>${i.contribution?fmt(i.contribution):''}</td><td>${i.donation?fmt(i.donation):''}</td><td>${fmt(total)}</td>`;
    tbody.appendChild(tr);
  });
  const tfoot=document.querySelector('#income-table tfoot');
  const sumC=DATA.income.reduce((s,r)=>s+r.contribution,0);
  const sumD=DATA.income.reduce((s,r)=>s+r.donation,0);
  const sumT=sumC+sumD;
  tfoot.innerHTML=`<tr><td colspan="2"><strong>Total</strong></td><td>${fmt(sumC)}</td><td>${fmt(sumD)}</td><td>${fmt(sumT)}</td></tr>`;
}

function renderExpenses(){
  const tbody=document.querySelector('#expense-table tbody');
  tbody.innerHTML='';
  DATA.expenses.forEach(e=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${e.from}</td><td>${e.flat}</td><td>${fmt(e.amount)}</td><td>${e.desc}</td>`;
    tbody.appendChild(tr);
  });
  const total=DATA.expenses.reduce((s,e)=>s+e.amount,0);
  document.querySelector('#expense-table tfoot').innerHTML=`<tr><td colspan="2"><strong>Total</strong></td><td colspan="2">${fmt(total)}</td></tr>`;
}

function renderCharts(){
  const pieCtx=document.getElementById('pieChart').getContext('2d');
  new Chart(pieCtx,{type:'doughnut',data:{
    labels:['Contributions','Donations'],
    datasets:[{data:[DATA.totals.contributions,DATA.totals.donations],
    backgroundColor:['#4f7f61','#c9b97e'],hoverOffset:6}]
  },options:{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:(ctx)=>ctx.label+': '+fmt(ctx.parsed)}}},cutout:'65%'}});

  const wfCtx=document.getElementById('waterfallChart').getContext('2d');
  const labels=['Total Income','Total Expenses','Balance'];
  const values=[DATA.totals.income,-DATA.totals.expenses,DATA.totals.balance];
  const bg=['#5d8f70','#c9b97e','#93b59b'];
  new Chart(wfCtx,{type:'bar',data:{labels,datasets:[{data:values,backgroundColor:bg,borderColor:'#0b3d2e',borderWidth:1}]
  },options:{plugins:{legend:{display:false},tooltip:{callbacks:{label:(ctx)=>fmt(ctx.parsed.y)}}},
  scales:{y:{ticks:{callback:(v)=>fmt(v)}},x:{grid:{display:false}}},
  animation:{duration:1200,easing:'easeOutQuart'}}});
}

function exportTableCSV(id,name){
  const rows=[...document.querySelectorAll(`#${id} tr`)].map(r=>[...r.cells].map(c=>`"${c.innerText}"`).join(','));
  const blob=new Blob([rows.join('\n')],{type:'text/csv'});
  saveAs(blob,name+'.csv');
}
function exportTablePDF(id,name){
  const {jsPDF}=window.jspdf;const doc=new jsPDF({unit:'pt'});let y=30;
  doc.setFontSize(12);doc.text(name,40,y);y+=20;
  [...document.querySelectorAll(`#${id} tr`)].forEach(r=>{doc.text(r.innerText,40,y);y+=14;});
  doc.save(name+'.pdf');
}
