import fs from 'node:fs'
const env = process.env
const inDir = env.MAKEFUN_INPUT_DIR ?? '/input'
const outDir = env.MAKEFUN_OUTPUT_DIR ?? '/output'
const errs = ['#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#N/A', '#NUM!', '#CIRC!']
const fail = k => { throw { e: errs[k] } }
const tokRe = /\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y
const numRe = /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/
const fin = x => isFinite(x) ? x : fail(5)
const kind = v => (typeof v)[0]
const parseRef = s => [s.charCodeAt(0) - 64, +s.slice(1)]
const Z=fail,K=kind,T=tokRe,U=numRe,P=parseRef,M=Math,
N=v=>v==null?0:K(v)=='n'?v:K(v)=='b'?+v:(v=U.exec(v))?v[2]?v[1]/100:+v[1]:Z(1),
S=v=>v==null?'':K(v)=='s'?v:K(v)=='b'?(v+'').toUpperCase():v?+v.toPrecision(15)+'':'0',
B=v=>v==null?!1:K(v)=='b'?v:K(v)=='n'?!!v:(v=v.toUpperCase())=='TRUE'||(v=='FALSE'?!1:Z(1)),
W=v=>M.trunc(N(v)),A=(a,l,h=l)=>(a.length<l||a.length>h)&&Z(1),
C=(a,b)=>{if(a===b)return 0;a??=b.constructor();b??=a.constructor();let d='nsb'.indexOf(K(a))-'nsb'.indexOf(K(b));return d||(K(a)=='s'&&(a=a.toLowerCase(),b=b.toLowerCase()),a<b?-1:+(a>b))},
R=raw=>{
let D={},L=[],g=k=>{let x=D[k];if(!x)return null;if(x.z)return{e:errs[6]};if(!('v'in x))try{let v=x.fn();x.v=v===null?0:v}catch(e){x.v=e}return x.v},
V=k=>{let v=g(k);if(v?.e)throw v;return v},
cs=q=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(g(r*32+c));return o},
ns=a=>{let o=[];for(let x of a)if(x.q)for(let v of cs(x.q)){if(v?.e)throw v;K(v)=='n'&&o.push(v)}else o.push(N(x()));return o},
sm=a=>a.reduce((s,x)=>s+x,0),ex=(a,f)=>(a=ns(a)).length?a.reduce((m,y)=>f?y>m?y:m:y<m?y:m):0,
lk=(v,l,t)=>{let p=-1;for(let k=0;k<l.length;k++){let x=l[k];if(x==null||x?.e||K(x)!=K(v))continue;let o=C(x,v);if(!t){if(!o)return k}else if(t>0?o<=0:o>=0)p=k;else break}return p},
at=(q,r,c)=>r<1||c<1?Z(1):r>q[3]-q[1]+1||c>q[2]-q[0]+1?Z(2):V((q[1]+r-1)*32+q[0]+c-1),
sd=(a,l)=>{A(a,1,2);let s=S(a[0]()),n=a[1]?W(a[1]()):1;n<0&&Z(1);return l?s.slice(0,n):n?s.slice(-n):''},
dp=(a,p)=>{A(a,1);let n=M.floor(N(a[0]()));n>=61&&n<=2958465||Z(5);n=new Date((n-25569)*864e5);return[n.getUTCFullYear(),n.getUTCMonth()+1,n.getUTCDate()][p]},
F={
SUM:a=>fin(sm(ns(a))),AVERAGE:a=>(a=ns(a)).length?fin(sm(a)/a.length):Z(0),MIN:a=>ex(a,0),MAX:a=>ex(a,1),
COUNT:a=>{let n=0;for(let x of a)if(x.q)for(let v of cs(x.q))K(v)=='n'&&n++;else try{let v=x();(K(v)=='n'||K(v)=='b'||K(v)=='s'&&U.test(v))&&n++}catch{}return n},
IF:a=>(A(a,2,3),B(a[0]())?a[1]():a[2]?a[2]():!1),
VLOOKUP:a=>{A(a,3,4);let v=a[0]();v===null&&Z(4);let q=a[1].q||Z(1),c=W(a[2]()),p=a[3]?B(a[3]()):!0;c<1?Z(1):c>q[2]-q[0]+1&&Z(2);let k=lk(v,cs([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?Z(4):at(q,k+1,c)},
INDEX:a=>{A(a,2,3);let q=a[0].q||Z(1),r=W(a[1]()),c=1;a[2]?c=W(a[2]()):q[1]==q[3]&&q[2]>q[0]&&([c,r]=[r,1]);return at(q,r,c)},
MATCH:a=>{A(a,2,3);let v=a[0]();v===null&&Z(4);let q=a[1].q||Z(1),t=a[2]?M.sign(W(a[2]())):1;q[1]!=q[3]&&q[0]!=q[2]&&Z(4);let k=lk(v,cs(q),t);return k<0?Z(4):k+1},
CONCAT:a=>{let s='';for(let x of a)if(x.q)for(let v of cs(x.q)){if(v?.e)throw v;s+=S(v)}else s+=S(x());return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),LEN:a=>(A(a,1),S(a[0]()).length),
DATE:a=>{A(a,3);let[y,m,d]=a.map(x=>W(x()));(y<1900||y>9999)&&Z(5);let s=Date.UTC(y,m-1,d)/864e5+25569;return s>=61&&s<=2958465?s:Z(5)},
YEAR:a=>dp(a,0),MONTH:a=>dp(a,1),DAY:a=>dp(a,2)
};
for(let l of raw.split('\n')){if(!l)continue;let j=l.indexOf('\t'),ref=l.slice(0,j),s=l.slice(j+1),[c,r]=P(ref),k=r*32+c;s[0]=='='?L.push(D[k]={ref,c,r,k,f:s.slice(1),q:[]}):D[k]={v:s[0]=="'"?s.slice(1):s=='TRUE'?!0:s=='FALSE'?!1:/^-?\d+(\.\d+)?$/.test(s)?+s:s}}
let bn=(o,a,b)=>o=='&'?()=>S(a())+S(b()):'=<>'.includes(o[0])?()=>{let x=C(a(),b());return o.includes(x<0?'<':x>0?'>':'=')}:()=>{let x=N(a()),y=N(b());return o=='+'?fin(x+y):o=='-'?fin(x-y):o=='*'?fin(x*y):o=='/'?y?fin(x/y):Z(0):x?fin(x**y):y?y<0?Z(0):0:Z(5)};
for(let x of L){
let ts=[],s=x.f,m,i=0;for(T.lastIndex=0;T.lastIndex<s.length&&(m=T.exec(s));)ts.push(m);
let op=v=>ts[i]?.[5]==v,
pr=()=>{let t=ts[i++];if(t[1]||t[2]){let v=t[1]?+t[1]:t[2].slice(1,-1).replaceAll('""','"');return()=>v}if(t[3]){let[p,q=p]=t[3].replaceAll('$','').split(':').map(P),u=[M.min(p[0],q[0]),M.min(p[1],q[1]),M.max(p[0],q[0]),M.max(p[1],q[1])],fn=p===q?()=>V(p[1]*32+p[0]):()=>Z(1);x.q.push(u);fn.q=u;return fn}if(t[4]){let w=t[4].toUpperCase(),a=[];if(op('(')){for(i++;!op(')');op(',')&&i++)a.push(H(0));i++;return Object.hasOwn(F,w)?()=>F[w](a):()=>Z(3)}return w=='TRUE'||w=='FALSE'?()=>{let b=w=='TRUE';return b}:()=>Z(3)}let e=H(0);i++;return e},
un=()=>{if(op('+')||op('-')){let o=ts[i++][5],a=un();return o=='+'?()=>a():()=>{let y=N(a());return y?-y:0}}return pr()},
pc=()=>{let a=un();while(op('%')){i++;let p=a;a=()=>N(p())/100}return a},
H=d=>{if(d>4)return pc();let a=H(d+1);while(ts[i]&&'=<> & +- */ ^'.split(' ')[d].includes(ts[i][5]?.[0]))a=bn(ts[i++][5],a,H(d+1));return a};
x.fn=H(0)
}
for(let x of L){let d=x.d=[];for(let q of x.q)for(let g of L)g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3]&&d.push(g.k)}
for(let x of L){let v={},s=[...x.d];while(s.length){let c=s.pop();if(c==x.k){x.z=1;break}v[c]||(v[c]=1,s.push(...D[c].d))}}
return L.map(x=>`${x.ref}\t${(v=>v?.e?v.e:K(v)=='b'?(v+'').toUpperCase():K(v)=='s'?JSON.stringify(v):String(v||0))(g(x.k))}\n`).join('')
};
for(let d of fs.readdirSync(inDir).sort())fs.mkdirSync(`${outDir}/${d}`,{recursive:!0}),fs.writeFileSync(`${outDir}/${d}/values.txt`,R(fs.readFileSync(`${inDir}/${d}/workbook.txt`,'utf8')))
