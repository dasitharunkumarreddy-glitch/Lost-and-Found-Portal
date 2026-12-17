import { AtSign, BadgeCheck, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import PageHeader from '../../components/common/PageHeader';

export default function ProfilePage() {
  const { user } = useAuth();
  const initial = user.name?.trim()?.[0]?.toUpperCase() || 'U';
  return (
    <div className="page-stack page-stack--narrow">
      <PageHeader eyebrow="ACCOUNT" title="Your profile" description="Your account information from the verified campus session." />
      <section className="profile-card">
        <div className="profile-card__identity"><span className="profile-avatar">{initial}</span><div><h2>{user.name}</h2><p>{user.role === 'staff' ? 'Campus staff' : 'Student account'}</p></div><span className="profile-card__verified"><ShieldCheck size={16} /> Verified session</span></div>
        <div className="profile-fields"><div><span className="profile-field__icon"><UserRound size={17} /></span><span><small>Full name</small><strong>{user.name}</strong></span></div><div><span className="profile-field__icon"><AtSign size={17} /></span><span><small>Email address</small><strong>{user.email}</strong></span></div><div><span className="profile-field__icon"><BadgeCheck size={17} /></span><span><small>Account role</small><strong>{user.role === 'staff' ? 'Staff' : 'Student'}</strong></span></div></div>
        <p className="profile-card__note">Profile changes are not available in the current backend API. For account updates, contact your campus administrator.</p>
      </section>
    </div>
  );
}
