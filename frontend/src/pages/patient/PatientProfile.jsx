import { useState, useEffect } from 'react';
import { patientPortalApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCBToast } from '../../components/ui/CBToast';
import { CBPageSpinner } from '../../components/ui/CBSpinner';
import CBSpinner from '../../components/ui/CBSpinner';

export default function PatientProfile() {
  const { user, refreshUser } = useAuth();
  const toast = useCBToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [form, setForm]       = useState({ address: '', phones: [''] });

  useEffect(() => {
    patientPortalApi.getProfile()
      .then(r => {
        setProfile(r.data);
        setForm({ address: r.data.address || '', phones: r.data.phones?.split(', ').filter(Boolean) || [''] });
      }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    try {
      await patientPortalApi.updateProfile({ address: form.address, phones: form.phones.filter(Boolean) });
      toast('Profile updated', 'success');
      setEditing(false);
      await refreshUser();
    } catch (err) { toast(err.message, 'error'); }
    finally { setSaving(false); }
  }

  if (loading) return <CBPageSpinner />;

  return (
    <div className="max-w-lg space-y-5">
      <h2 className="font-headline text-headline-md text-deep-teal">My Profile</h2>

      <div className="cb-card p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-powder-pink flex items-center justify-center font-headline text-headline-md text-primary">
            {user?.full_name?.split(' ').map(w=>w[0]).slice(0,2).join('')}
          </div>
          <div>
            <p className="font-headline text-title-md text-deep-teal">{profile?.first_name} {profile?.last_name}</p>
            <p className="font-body text-body-md text-muted-grey">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm border-t border-outline-variant pt-4">
          {[
            ['Gender', profile?.gender],
            ['DOB', profile?.date_of_birth?.slice(0,10)],
            ['Patient ID', `#${profile?.patient_id}`],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="font-label text-label-md text-on-surface-variant">{k}</p>
              <p className="font-body text-body-md text-deep-teal mt-0.5">{v || '—'}</p>
            </div>
          ))}
        </div>

        {editing ? (
          <div className="space-y-4 border-t border-outline-variant pt-4">
            <div>
              <label className="cb-label">Address</label>
              <textarea className="cb-input resize-none" rows={2} value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))}/>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="cb-label mb-0">Phone Numbers</label>
                <button type="button" onClick={()=>setForm(f=>({...f,phones:[...f.phones,'']}))} className="font-label text-label-md text-primary hover:text-secondary">+ Add</button>
              </div>
              {form.phones.map((ph, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input className="cb-input" value={ph} onChange={e=>setForm(f=>({...f,phones:f.phones.map((x,idx)=>idx===i?e.target.value:x)}))}/>
                  {form.phones.length > 1 && <button type="button" onClick={()=>setForm(f=>({...f,phones:f.phones.filter((_,idx)=>idx!==i)}))} className="text-error">✕</button>}
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={()=>setEditing(false)} className="cb-btn-secondary flex-1 justify-center">Cancel</button>
              <button onClick={save} disabled={saving} className="cb-btn-primary flex-1 justify-center">
                {saving && <CBSpinner/>} Save
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-outline-variant pt-4 space-y-3">
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Address</p>
              <p className="font-body text-body-md text-deep-teal mt-0.5">{profile?.address || '—'}</p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Phone(s)</p>
              <p className="font-body text-body-md text-deep-teal mt-0.5">{profile?.phones || '—'}</p>
            </div>
            <button onClick={()=>setEditing(true)} className="cb-btn-secondary w-full justify-center">
              <span className="material-symbols-outlined text-title-md">edit</span> Edit Profile
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
