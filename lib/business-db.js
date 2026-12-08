import 'server-only';
import {neon} from '@neondatabase/serverless';
import {businessConnectionString} from './business-db-config.js';
export function businessDatabase(){return neon(businessConnectionString(process.env))}
