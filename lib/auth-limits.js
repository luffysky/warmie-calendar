import {createHash} from 'node:crypto';import {isIP} from 'node:net';
export function loginSourceKey(headers,vercel){const ip=vercel?headers?.get('x-vercel-forwarded-for')?.trim():null;return ip&&isIP(ip)?'login-source:'+createHash('sha256').update(ip.toLowerCase()).digest('hex'):'login-source:unknown'}
