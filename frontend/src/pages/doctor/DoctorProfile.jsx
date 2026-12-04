import { useEffect, useState } from 'react';
import { doctorPortalApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { CBPageSpinner } from '../../components/ui/CBSpinner';

export default function DoctorProfile() {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    doctorPortalApi.getProfile()
      .then(r => setDoctor(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <CBPageSpinner />;
  if (!doctor) return <p className="font-body text-body-md text-muted-grey text-center py-8">Could not load profile</p>;

  return (
    <div className="max-w-lg space-y-5">
      <h2 className="font-headline text-headline-md text-deep-teal">My Profile</h2>

      <div className="cb-card p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-soft-sky flex items-center justify-center font-headline text-headline-md text-primary">
            {doctor.full_name?.split(' ').map(w=>w[0]).slice(0,2).join('')}
          </div>
          <div>
            <p className="font-headline text-title-md text-deep-teal">{doctor.full_name}</p>
            <p className="font-body text-body-md text-muted-grey">{doctor.department_name}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-outline-variant pt-4">
          {[
            ['Email', user?.email],
            ['Specialization', doctor.specialization],
            ['Qualification', doctor.qualification],
            ['Phone', doctor.phone_number],
            ['Joined', doctor.joining_date?.slice(0,10)],
          ].map(([k, v]) => (
            <div key={k}>
              <p className="font-label text-label-md text-on-surface-variant">{k}</p>
              <p className="font-body text-body-md text-deep-teal mt-0.5">{v || '—'}</p>
            </div>
          ))}
        </div>

        <div className="p-3 bg-butter-yellow/30 rounded-xl border border-outline-variant font-body text-body-sm text-on-warning-container">
          Contact hospital administration to update your professional details.
        </div>
      </div>
    </div>
  );
}
