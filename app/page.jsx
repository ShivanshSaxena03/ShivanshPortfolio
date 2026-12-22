import Portfolio from '../components/Portfolio';
import { getPublicContent } from '../lib/db';
import { getSecurityConfig } from '../lib/security';
import { databaseConfigured } from '../lib/db';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function generateMetadata(){
  const {profile}=await getPublicContent();
  return {title:profile.name+' — '+profile.title,description:profile.description,openGraph:{title:profile.name+' — '+profile.title,description:profile.description}};
}
export default async function Page(){
  return <Portfolio content={await getPublicContent()} inquiriesEnabled={databaseConfigured()&&Boolean(getSecurityConfig())}/>;
}
