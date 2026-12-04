import {scryptSync,randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
const password=readFileSync(0,'utf8').replace(/\r?\n$/,'');
if(password.length<16) throw new Error('Use a password of at least 16 characters, passed via stdin.');
const salt=randomBytes(16).toString('hex');
console.log(salt+':'+scryptSync(password,salt,64).toString('hex'));
