
"use strict";
var $=function(id){return document.getElementById(id)};
var KEY="tousi087_draft",letters=[],idx=0;
var SAMPLE_T=$("template").value,SAMPLE_C=$("csv").value;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function placeholders(t){var out=[],m,re=/\{([A-Za-z0-9_]+)\}/g;while((m=re.exec(t))){if(out.indexOf(m[1])<0)out.push(m[1])}return out}
function parseCSV(text){
 var rows=[],row=[],cur="",q=false,i,c;
 text=text.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
 for(i=0;i<text.length;i++){c=text[i];
  if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=c}
  else if(c==='"')q=true;
  else if(c===","){row.push(cur.trim());cur=""}
  else if(c==="\n"){row.push(cur.trim());cur="";if(row.some(function(x){return x!==""}))rows.push(row);row=[]}
  else cur+=c;
 }
 row.push(cur.trim());if(row.some(function(x){return x!==""}))rows.push(row);
 if(q)throw new Error("Unclosed quote in CSV.");
 if(rows.length<2)throw new Error("CSV needs a header row plus at least one recipient row.");
 var head=rows[0];
 if(head.some(function(h){return !/^[A-Za-z0-9_]+$/.test(h)}))throw new Error("Header names must use letters, numbers or underscore (no spaces).");
 if(new Set(head).size!==head.length)throw new Error("Duplicate header names in CSV.");
 var recs=rows.slice(1).map(function(r,n){
  if(r.length!==head.length)throw new Error("Row "+(n+2)+" has "+r.length+" fields, expected "+head.length+".");
  var o={};head.forEach(function(h,j){o[h]=r[j]});return o;
 });
 return{head:head,recs:recs};
}
function merge(template,rec){
 return template.replace(/\{([A-Za-z0-9_]+)\}/g,function(m,k){return rec[k]!==undefined?rec[k]:m});
}
function renderChips(){
 var ph=placeholders($("template").value);
 $("chips").innerHTML=ph.length?("Fields in template: "+ph.map(function(p){return '<span class="chip" data-ins="{'+p+'}">{'+p+'}</span>'}).join("")):"No {placeholders} detected yet.";
 Array.prototype.forEach.call(document.querySelectorAll("[data-ins]"),function(ch){ch.onclick=function(){var t=$("template");t.value+=ch.getAttribute("data-ins");renderChips()}});
}
function renderPreview(){
 if(!letters.length){$("previewWrap").innerHTML='<div class="empty">No letters yet. Generate from a template and recipient list to preview them here.</div>';$("pos").textContent="";return}
 $("previewWrap").innerHTML='<div class="letter"><span class="stamp">LOCAL COPY</span>'+esc(letters[idx])+"</div>";
 $("pos").textContent=" Letter "+(idx+1)+" of "+letters.length+" ";
}
function generate(){
 $("tErr").textContent="";$("cErr").textContent="";$("status").textContent="";
 var t=$("template").value;
 if(t.trim().length<10){$("tErr").textContent="Template is too short (at least 10 characters).";letters=[];renderPreview();return}
 var parsed;
 try{parsed=parseCSV($("csv").value)}catch(e){$("cErr").textContent=e.message;letters=[];renderPreview();return}
 var ph=placeholders(t),missing=ph.filter(function(p){return parsed.head.indexOf(p)<0});
 if(missing.length){$("tErr").textContent="Template uses field(s) not in CSV header: "+missing.map(function(m){return "{"+m+"}"}).join(", ");letters=[];renderPreview();return}
 var emptyCells=[];
 parsed.recs.forEach(function(r,n){ph.forEach(function(p){if(!r[p])emptyCells.push("row "+(n+2)+" {"+p+"}")})});
 if(emptyCells.length){$("cErr").textContent="Empty value(s) for used fields: "+emptyCells.join(", ");letters=[];renderPreview();return}
 letters=parsed.recs.map(function(r){return merge(t,r)});idx=0;
 $("tableWrap").innerHTML="<table><tr>"+parsed.head.map(function(h){return "<th>"+esc(h)+"</th>"}).join("")+"</tr>"+
  parsed.recs.map(function(r){return "<tr>"+parsed.head.map(function(h){return "<td>"+esc(r[h])+"</td>"}).join("")+"</tr>"}).join("")+"</table>";
 try{localStorage.setItem(KEY,JSON.stringify({template:t,csv:$("csv").value}))}catch(e){}
 renderPreview();
 $("status").innerHTML='<span class="ok">Generated '+letters.length+' letter(s) locally. Draft saved in localStorage. Nothing was emailed.</span>';
}
function download(name,text){
 var blob=new Blob([text],{type:"text/plain"});
 if(window.URL&&URL.createObjectURL){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click()}
}
$("generate").onclick=generate;
$("template").addEventListener("input",renderChips);
$("prevBtn").onclick=function(){if(letters.length){idx=(idx-1+letters.length)%letters.length;renderPreview()}};
$("nextBtn").onclick=function(){if(letters.length){idx=(idx+1)%letters.length;renderPreview()}};
$("dlOne").onclick=function(){if(!letters.length){$("status").textContent="Generate letters first.";return}download("letter-"+(idx+1)+".txt",letters[idx])};
$("dlAll").onclick=function(){if(!letters.length){$("status").textContent="Generate letters first.";return}download("all-letters.txt",letters.join("\n\n------------------------------\n\n"))};
$("copyBtn").onclick=function(){
 if(!letters.length){$("status").textContent="Generate letters first.";return}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(letters[idx]).then(function(){$("status").textContent="Letter copied."}).catch(function(){$("status").textContent="Copy blocked by the browser. Select the letter text and copy it manually."});}
 else $("status").textContent="Clipboard unavailable in this browser — use Download instead.";
};
$("sampleBtn").onclick=function(){$("template").value=SAMPLE_T;$("csv").value=SAMPLE_C;renderChips();generate()};
$("clearBtn").onclick=function(){try{localStorage.removeItem(KEY)}catch(e){}$("status").textContent="Saved draft cleared from localStorage."};
try{var d=JSON.parse(localStorage.getItem(KEY));if(d&&d.template){$("template").value=d.template;$("csv").value=d.csv}}catch(e){}
renderChips();renderPreview();
window.__tousi087={parseCSV:parseCSV,merge:merge,placeholders:placeholders,getLetters:function(){return letters}};
