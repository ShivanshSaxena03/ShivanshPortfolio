import { useEffect, useState } from 'react';

const options=[['password','Change password','Choose your own memorable passphrase.'],['totp','Replace authenticator','Keep two-factor authentication enabled.'],['revoke','Sign out everywhere','Revoke every existing admin session.']];

export default function SecuritySettings({api,onUnauthorized,onChanged,dirty}){
  const [settings,setSettings]=useState(null),[action,setAction]=useState('password'),[currentPassword,setCurrentPassword]=useState(''),[code,setCode]=useState(''),[newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[newCode,setNewCode]=useState(''),[enrollment,setEnrollment]=useState(null),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  useEffect(()=>{let active=true;api('/api/admin/security').then(r=>{if(active)setSettings(r);}).catch(e=>{if(active)e.status===401?onUnauthorized():setError(e.message);});return()=>{active=false;};},[]);
  function clear(){setCurrentPassword('');setCode('');setNewPassword('');setConfirmPassword('');setNewCode('');setEnrollment(null);setShow(false);setError('');}
  function choose(value){clear();setAction(value);}
  async function prepare(){setBusy(true);setError('');try{setEnrollment(await api('/api/admin/security',{method:'POST',body:JSON.stringify({action:'prepare_totp'})}));setNewCode('');}catch(e){if(e.status===401)onUnauthorized();else setError(e.message);}finally{setBusy(false);}}
  async function submit(e){
    e.preventDefault();setError('');
    if(action==='password'&&newPassword!==confirmPassword){setError('The new passwords do not match.');return;}
    if(dirty&&!window.confirm('This security change signs you out and discards unpublished edits. Continue?'))return;
    if(!dirty&&!window.confirm('This change signs out every admin session, including this one. Continue?'))return;
    setBusy(true);
    try{
      await api('/api/admin/security',{method:'POST',body:JSON.stringify({action,currentPassword,code,...(action==='password'?{newPassword}:action==='totp'?{ticket:enrollment?.ticket,newCode}:{})})});
      clear();onChanged(action==='password'?'Password changed. Sign in with the new password and a fresh authenticator code.':action==='totp'?'Authenticator replaced. Sign in using a fresh code from your new account.':'All sessions revoked. Sign in again.');
    }catch(err){if(err.status===401)onUnauthorized();else{setError(err.message);setCode('');setNewCode('');}}finally{setBusy(false);}
  }
  const numeric=(setter)=>e=>setter(e.target.value.replace(/\D/g,'').slice(0,6));
  return <div className="adm-security-settings">
    <div className="adm-security-summary">
      <article className="adm-card"><span className="adm-muted">Two-factor authentication</span><strong className="adm-safe-value">Enabled</strong><p>Authenticator required at every login.</p></article>
      <article className="adm-card"><span className="adm-muted">Active admin sessions</span><strong className="adm-safe-value">{settings?.activeSessions??'—'}</strong><p>Includes your current session.</p></article>
      <article className="adm-card"><span className="adm-muted">Last credential update</span><strong className="adm-safe-value adm-date-value">{settings?.credentialsUpdatedAt?new Date(settings.credentialsUpdatedAt).toLocaleDateString():'Initial setup'}</strong><p>Passwords are never stored in plaintext.</p></article>
    </div>
    <div className="adm-panel">
      <div className="adm-security-options" aria-label="Security actions">{options.map(([id,title,desc])=><button key={id} type="button" className={'adm-security-option '+(action===id?'selected':'')} aria-pressed={action===id} disabled={busy} onClick={()=>choose(id)}><strong>{title}</strong><span>{desc}</span></button>)}</div>
      <h2>{options.find(([id])=>action===id)[1]}</h2>
      {action==='password'&&<p>Use a memorable passphrase of at least 12 characters. Avoid names, birthdays, or passwords used on other websites.</p>}
      {action==='totp'&&<><p>Generate a new setup key and add it to your authenticator app before confirming the change. Your old key works until confirmation succeeds.</p><button type="button" className="adm-btn ghost" disabled={busy} onClick={prepare}>{enrollment?'Generate another setup key':'Generate setup key'}</button>{enrollment&&<div className="adm-enrollment"><p>Add a time-based account named Portfolio Studio in your authenticator app. Set SHA-1, six digits, 30 seconds. This setup key expires after ten minutes.</p><code>{enrollment.secret}</code><p>Save the new account before continuing. Keep both authenticator accounts until you can sign in with the new one.</p></div>}</>}
      {action==='revoke'&&<p>Immediately invalidate all signed-in browsers and devices. Your password and authenticator will stay unchanged.</p>}
      <form onSubmit={submit} className="adm-security-form">
        <label className="adm-field"><span>Current password</span><input type={show?'text':'password'} autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} maxLength={256} required/></label>
        <label className="adm-field"><span>Current authenticator code</span><input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={numeric(setCode)} placeholder="000000" required/></label>
        {action==='password'&&<><label className="adm-field"><span>New password</span><input type={show?'text':'password'} autoComplete="new-password" minLength={12} maxLength={128} value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/></label><label className="adm-field"><span>Confirm new password</span><input type={show?'text':'password'} autoComplete="new-password" minLength={12} maxLength={128} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/></label></>}
        {action==='totp'&&enrollment&&<label className="adm-field"><span>New authenticator code</span><input inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" maxLength={6} value={newCode} onChange={numeric(setNewCode)} placeholder="000000" required/></label>}
        <label className="adm-password-toggle"><input type="checkbox" checked={show} onChange={e=>setShow(e.target.checked)}/> Show passwords</label>
        <p className="adm-muted">Use a fresh authenticator code: a code already used to sign in cannot be reused.</p>
        {error&&<p role="alert" className="adm-alert error">{error}</p>}
        <button type="submit" className={'adm-btn '+(action==='revoke'?'danger':'primary')} disabled={busy||(action==='totp'&&!enrollment)}>{busy?'Working…':action==='password'?'Change password':action==='totp'?'Confirm new authenticator':'Sign out all sessions'}</button>
      </form>
    </div>
    <p className="adm-muted">Changes take effect immediately. They are saved securely in Neon and do not require a Vercel redeployment. If you lose access, recover from Vercel using a new bootstrap credential set.</p>
  </div>;
}
