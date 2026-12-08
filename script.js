'use strict';
const USER = 'Infrar3dd';
const TEAM = 'Industri4l-H3ll-Xpl0it3rs';
const excluded = new Set(['infrar3dd.github.io','infrar3dd','0xdeadce11']);
const cacheKey = 'infrar3d-repos-v4';
const $ = id => document.getElementById(id);
let repos = [];
let source = '';
const fallback = [
 ['leavenotrace','Utility for log management research'],
 ['ZAP-automatization','ZAP scanning and report automation'],
 ['macgen','MAC address changer'],
 ['CTF-Tasks','CTF challenges and solutions']
].map(([name,description])=>({name,description,html_url:`https://github.com/${USER}/${name}`}));
function el(tag, text, cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node;}
function render(){
 const query=$('search').value.trim().toLowerCase(), lang=$('language').value;
 const list=repos.filter(r=>(!lang||r.language===lang)&&[r.name,r.description,r.language,...(r.topics||[])].join(' ').toLowerCase().includes(query));
 const sort=$('sort').value;
 list.sort((a,b)=>sort==='stars'?(b.stargazers_count||0)-(a.stargazers_count||0):sort==='name'?a.name.localeCompare(b.name):String(b.updated_at||'').localeCompare(String(a.updated_at||'')));
 $('repos').replaceChildren();
 for(const r of list){
  const card=el('article',null,'repo');
  card.dataset.index=String($('repos').children.length+1).padStart(2,'0');
  card.append(el('div',r.owner?.login?.toLowerCase()===TEAM.toLowerCase()?'TEAM / PUBLIC':r.archived?'ARCHIVED / PUBLIC':r.fork?'FORK / PUBLIC':'REPOSITORY / PUBLIC','meta'));
  const heading=el('h3'), link=el('a',r.name+' ↗');
  const url=new URL(r.html_url); if(url.protocol==='https:'&&url.hostname==='github.com')link.href=url.href;
  heading.append(link);card.append(heading,el('p',r.description||'No description provided.'));
  const footer=el('div',null,'repo-footer');
  if(r.language){const label=el('span');label.append(el('i',null,'dot'),document.createTextNode(r.language));footer.append(label);}
  if(Number.isFinite(r.stargazers_count))footer.append(el('span',`☆ ${r.stargazers_count}`));
  if(Number.isFinite(r.forks_count))footer.append(el('span',`Forks ${r.forks_count}`));
  if(r.updated_at)footer.append(el('span',new Date(r.updated_at).toLocaleDateString('en-GB',{month:'short',year:'numeric'})));
  card.append(footer);$('repos').append(card);
 }
 $('status').textContent=`${list.length} of ${repos.length} repositories · ${source}${list.length?'':' · No matching repositories'}`;
}
function initialize(data,label,complete){
 repos=data.filter(r=>!excluded.has(r.name.toLowerCase()));source=label;
 const languages=[...new Set(repos.map(r=>r.language).filter(Boolean))].sort();
 $('language').replaceChildren(new Option('All languages',''),...languages.map(l=>new Option(l,l)));
 $('repo-count').textContent=complete?repos.length:'—';
 $('lang-count').textContent=complete?languages.length:'—';render();
}
async function fetchRepos(path){
 const all=[];
 for(let page=1;;page++){
  const response=await fetch(`https://api.github.com/${path}?type=all&per_page=100&page=${page}&sort=updated`,{headers:{Accept:'application/vnd.github+json'}});
  if(!response.ok)throw new Error(`GitHub API: ${response.status}`);
  const data=await response.json();if(!Array.isArray(data))throw new Error('Invalid response');
  all.push(...data);if(data.length<100)return all;
 }
}
function readCache(key){try{return JSON.parse(localStorage.getItem(key))||null;}catch{return null;}}
async function load(){
 const sources=[['personal',`users/${USER}/repos`],['team',`orgs/${TEAM}/repos`]];
 const results=await Promise.allSettled(sources.map(async ([key,path])=>{
  const data=await fetchRepos(path);
  const selected=data.filter(r=>!r.private&&!excluded.has(r.name.toLowerCase())&&(key!=='team'||/infrar3d/i.test(r.description||'')));
  try{localStorage.setItem(`${cacheKey}-${key}`,JSON.stringify(selected));}catch{}
  return selected;
 }));
 let all=[],notes=[],complete=true;
 results.forEach((result,i)=>{
  const key=sources[i][0];
  if(result.status==='fulfilled'){all.push(...result.value);notes.push(`${key}: live`);}
  else{const cached=readCache(`${cacheKey}-${key}`);if(Array.isArray(cached)){all.push(...cached);notes.push(`${key}: cached`);}else{complete=false;notes.push(`${key}: unavailable`);if(key==='personal')all.push(...fallback);}}
 });
 initialize([...new Map(all.map(r=>[r.full_name?.toLowerCase()||r.html_url.toLowerCase(),r])).values()],notes.join(' · '),complete);
}
$('search').addEventListener('input',render);$('language').addEventListener('change',render);$('sort').addEventListener('change',render);$('year').textContent=new Date().getFullYear();

load();
if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.08});
document.querySelectorAll('.section h2,.plates,.skill-grid').forEach(e=>{e.classList.add('reveal');observer.observe(e);});}
