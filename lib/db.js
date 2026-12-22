import { MongoClient } from 'mongodb';
import { DEFAULT_CONTENT, validateContent } from './cms-schema.js';

let connection, indexes;
export function databaseConfigured(){return Boolean(process.env.MONGODB_URI);}
export async function getDb(){
  if(!databaseConfigured())throw new Error('Database is not configured');
  if(!connection){
    const client=new MongoClient(process.env.MONGODB_URI,{maxPoolSize:8,minPoolSize:0,serverSelectionTimeoutMS:5000,connectTimeoutMS:5000});
    connection=client.connect().then(()=>client.db(process.env.MONGODB_DB||'shivansh_portfolio')).catch(async e=>{connection=undefined;await client.close().catch(()=>{});throw e;});
  }
  const db=await connection;
  if(!indexes)indexes=Promise.all([
    db.collection('admin_sessions').createIndex({expiresAt:1},{expireAfterSeconds:0}),
    db.collection('rate_limits').createIndex({expiresAt:1},{expireAfterSeconds:0}),
    db.collection('inquiries').createIndex({createdAt:-1}),
    db.collection('inquiries').createIndex({expiresAt:1},{expireAfterSeconds:0}),
    db.collection('audit_events').createIndex({expiresAt:1},{expireAfterSeconds:0}),
    db.collection('audit_events').createIndex({createdAt:-1})
  ]).catch(e=>{indexes=undefined;throw e;});
  await indexes;
  return db;
}
export async function readContent(db){
  const row=await db.collection('portfolio_content').findOne({_id:'published'});
  if(!row)return {content:DEFAULT_CONTENT,revision:0,updatedAt:null};
  const result=validateContent(row.data);
  if(!result.ok)throw Error('Invalid saved portfolio data');
  return {content:result.data,revision:row.revision,updatedAt:row.updatedAt?.toISOString()||null};
}
export async function getPublicContent(){
  if(!databaseConfigured())return DEFAULT_CONTENT;
  try{return (await readContent(await getDb())).content;}catch{console.error('Portfolio database content unavailable');return DEFAULT_CONTENT;}
}
export async function publishContent(db,content,revision){
  // Optimistic locking: stale editors cannot silently overwrite another edit.
  const collection=db.collection('portfolio_content');
  await collection.updateOne({_id:'published'},{$setOnInsert:{data:DEFAULT_CONTENT,revision:0,updatedAt:null}},{upsert:true}).catch(e=>{if(e.code!==11000)throw e;});
  const result=await collection.findOneAndUpdate({_id:'published',revision},{$set:{data:content,updatedAt:new Date()},$inc:{revision:1}},{returnDocument:'after'});
  if(!result)return null;
  return {revision:result.revision,updatedAt:result.updatedAt.toISOString()};
}
export async function audit(db,action,detail=''){
  try{const now=new Date();await db.collection('audit_events').insertOne({action,detail,createdAt:now,expiresAt:new Date(now.getTime()+90*86400000)});}catch{console.error('Audit event could not be recorded');}
}
