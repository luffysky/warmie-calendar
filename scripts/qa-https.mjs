// Test-only HTTPS bridge; never used by the production application.
import {createServer} from 'node:https';
import {request} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
export async function startQaHttps(){
 if(process.env.TIMEBOX_QA!=='1'||process.env.VERCEL==='1'||!process.env.QA_TLS_DIR)throw Error('Isolated QA certificate required');
 const dir=process.env.QA_TLS_DIR;
 const server=createServer({key:await readFile(join(dir,'leaf.key')),cert:await readFile(join(dir,'leaf.crt'))},(req,res)=>{
  const probe=req.method==='GET'&&req.url==='/login?qa-csp-probe=1';
  const headers={...req.headers,host:'127.0.0.1:3419','x-forwarded-host':'127.0.0.1:3419','x-forwarded-proto':'https','x-forwarded-port':'3419'};
  if(probe)headers['accept-encoding']='identity';
  const upstream=request({hostname:'127.0.0.1',port:3418,path:req.url,method:req.method,headers},r=>{
   if(!probe||r.statusCode!==200||!String(r.headers['content-type']).includes('text/html')){res.writeHead(r.statusCode,r.headers);r.pipe(res);return}
   const chunks=[];let n=0;r.on('data',chunk=>{n+=chunk.length;if(n>4*1024*1024){r.destroy();res.writeHead(502);res.end();return}chunks.push(chunk)});
   r.on('end',()=>{if(res.writableEnded)return;const html=Buffer.concat(chunks).toString('utf8');if(!html.includes('</head>')){res.writeHead(502);res.end();return}
    const body=html.replace('</head>','<script id="qa-untrusted-script">window.__qaUntrustedScriptRan=true</script></head>');
    const out={...r.headers,'x-qa-csp-probe':'1'};delete out['content-length'];delete out['transfer-encoding'];delete out['content-encoding'];res.writeHead(200,out);res.end(body);
   });
  });
  upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});req.pipe(upstream);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(3419,'127.0.0.1',resolve)});
 console.log('QA HTTPS loopback ready');
 return {close:async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}};
}
