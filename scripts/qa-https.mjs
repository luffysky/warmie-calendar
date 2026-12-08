// Test-only TLS bridge; binds loopback and forwards exclusively to the disposable Next server.
import {createServer} from 'node:https';
import {request} from 'node:http';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
export async function startQaHttps(){
 if(process.env.TIMEBOX_QA!=='1'||process.env.VERCEL==='1')throw Error('QA only');
 const dir=await mkdtemp(join(tmpdir(),'timebox-qa-tls-'));
 let server;
 try{
 const key=join(dir,'key.pem'),cert=join(dir,'cert.pem');
 await promisify(execFile)('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-keyout',key,'-out',cert,'-days','1','-subj','/CN=127.0.0.1','-addext','subjectAltName=IP:127.0.0.1']);
 server=createServer({key:await readFile(key),cert:await readFile(cert)},(req,res)=>{
  const headers={...req.headers,host:'127.0.0.1:3419','x-forwarded-host':'127.0.0.1:3419','x-forwarded-proto':'https','x-forwarded-port':'3419'};
  const upstream=request({hostname:'127.0.0.1',port:3418,path:req.url,method:req.method,headers},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});
  upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});
  req.pipe(upstream);
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(3419,'127.0.0.1',resolve)});
 console.log('QA HTTPS loopback ready');
 return {close:async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true})}};
 }catch(e){server?.close();await rm(dir,{recursive:true,force:true});throw e}
}
