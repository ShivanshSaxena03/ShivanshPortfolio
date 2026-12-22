import pg from 'pg';
import { DEFAULT_CONTENT, validateContent } from './cms-schema.js';

const { Pool }=pg;
let pool, initialization, cleanupPromise, lastCleanup=0;
export function databaseConfigured(){return Boolean(process.env.DATABASE_URL);}

// All queries use an isolated schema and bound parameters. Neon requires TLS.
export function connectionOptions(value){
  const url=new URL(value);
  if(!['postgresql:','postgres:'].includes(url.protocol))throw Error('Invalid database URL');
  const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if(!local){
    url.searchParams.delete('sslcert');
    url.searchParams.delete('sslkey');
    url.searchParams.delete('sslrootcert');
    url.searchParams.delete('uselibpqcompat');
    url.searchParams.set('sslmode','verify-full');
  }
  return {connectionString:url.toString(),ssl:local?false:{rejectUnauthorized:true},enableChannelBinding:!local,max:4,idleTimeoutMillis:10000,connectionTimeoutMillis:10000,allowExitOnIdle:true};
}

export const schemaSql=`
CREATE SCHEMA IF NOT EXISTS portfolio;
CREATE TABLE IF NOT EXISTS portfolio.portfolio_content (
  id text PRIMARY KEY CHECK (id='published'),
  data jsonb NOT NULL,
  revision integer NOT NULL DEFAULT 0 CHECK (revision>=0),
  updated_at timestamptz
);
CREATE TABLE IF NOT EXISTS portfolio.admin_sessions (
  id text PRIMARY KEY,
  epoch text NOT NULL,
  created_at timestamptz NOT NULL,
  last_seen timestamptz NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_sessions_expires ON portfolio.admin_sessions(expires_at);
CREATE TABLE IF NOT EXISTS portfolio.rate_limits (
  id text PRIMARY KEY,
  count integer NOT NULL CHECK (count>0),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS rate_limits_expires ON portfolio.rate_limits(expires_at);
CREATE TABLE IF NOT EXISTS portfolio.admin_state (
  id text PRIMARY KEY,
  counter bigint NOT NULL,
  updated_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS portfolio.admin_credentials (
  id text PRIMARY KEY CHECK (id='owner'),
  bootstrap_epoch text NOT NULL,
  password_hash text NOT NULL,
  totp_encrypted text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS portfolio.inquiries (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  mode text NOT NULL CHECK (mode IN ('job','freelance')),
  kind text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','archived')),
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS inquiries_expires ON portfolio.inquiries(expires_at);
CREATE INDEX IF NOT EXISTS inquiries_status_id ON portfolio.inquiries(status,id DESC);
CREATE TABLE IF NOT EXISTS portfolio.audit_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  action text NOT NULL,
  detail text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS audit_events_expires ON portfolio.audit_events(expires_at);
`;

async function initialize(db){
  const client=await db.connect();
  try{
    await client.query('BEGIN');
    // Serialize first-run DDL across serverless instances.
    await client.query('SELECT pg_advisory_xact_lock(1732841907)');
    await client.query(schemaSql);
    await client.query('COMMIT');
  }catch(e){await client.query('ROLLBACK').catch(()=>{});throw e;}
  finally{client.release();}
}

export async function cleanupExpired(db){
  // PostgreSQL does not have MongoDB TTL indexes. Expired records are hidden
  // immediately by read queries and removed on periodic database activity.
  await db.query("DELETE FROM portfolio.admin_sessions WHERE expires_at<=now() OR last_seen<=now()-interval '30 minutes'");
  await db.query("DELETE FROM portfolio.rate_limits WHERE expires_at<=now()");
  await db.query("DELETE FROM portfolio.inquiries WHERE expires_at<=now()");
  await db.query("DELETE FROM portfolio.audit_events WHERE expires_at<=now()");
}
async function maybeCleanup(db){
  if(Date.now()-lastCleanup<3600000)return;
  if(!cleanupPromise)cleanupPromise=cleanupExpired(db).then(()=>{lastCleanup=Date.now();}).catch(()=>{console.error('Portfolio retention cleanup unavailable');}).finally(()=>{cleanupPromise=undefined;});
  await cleanupPromise;
}
export async function getDb(){
  if(!databaseConfigured())throw Error('Database is not configured');
  if(!pool){
    pool=new Pool(connectionOptions(process.env.DATABASE_URL));
    pool.on('error',()=>console.error('Portfolio database connection interrupted'));
  }
  if(!initialization)initialization=initialize(pool).catch(e=>{initialization=undefined;throw e;});
  await initialization;
  await maybeCleanup(pool);
  return pool;
}
export async function readContent(db){
  const {rows:[row]}=await db.query("SELECT data,revision,updated_at FROM portfolio.portfolio_content WHERE id='published'");
  if(!row)return {content:DEFAULT_CONTENT,revision:0,updatedAt:null};
  const result=validateContent(row.data);
  if(!result.ok)throw Error('Invalid saved portfolio data');
  return {content:result.data,revision:row.revision,updatedAt:row.updated_at?.toISOString()||null};
}
export async function getPublicContent(){
  if(!databaseConfigured())return DEFAULT_CONTENT;
  try{return (await readContent(await getDb())).content;}catch{console.error('Portfolio database content unavailable');return DEFAULT_CONTENT;}
}
export async function publishContent(db,content,revision){
  // Atomic compare-and-swap, including concurrent first publications.
  const {rows:[row]}=await db.query(`
    INSERT INTO portfolio.portfolio_content(id,data,revision,updated_at)
      SELECT 'published',$1::jsonb,1,now() WHERE $2=0
    ON CONFLICT(id) DO UPDATE SET data=EXCLUDED.data,revision=portfolio.portfolio_content.revision+1,updated_at=now()
      WHERE portfolio.portfolio_content.revision=$2
    RETURNING revision,updated_at
  `,[JSON.stringify(content),revision]);
  if(row)return {revision:row.revision,updatedAt:row.updated_at.toISOString()};
  if(revision===0)return null;
  const {rows:[updated]}=await db.query("UPDATE portfolio.portfolio_content SET data=$1::jsonb,revision=revision+1,updated_at=now() WHERE id='published' AND revision=$2 RETURNING revision,updated_at",[JSON.stringify(content),revision]);
  return updated?{revision:updated.revision,updatedAt:updated.updated_at.toISOString()}:null;
}
export async function audit(db,action,detail=''){
  try{await db.query("INSERT INTO portfolio.audit_events(action,detail,created_at,expires_at) VALUES($1,$2,now(),now()+interval '90 days')",[action,detail]);}catch{console.error('Audit event could not be recorded');}
}
