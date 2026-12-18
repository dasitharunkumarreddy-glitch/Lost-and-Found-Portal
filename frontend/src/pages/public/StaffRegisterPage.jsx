import { useState } from 'react';
import { ArrowLeft, Search, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import FormErrors from '../../components/common/FormErrors';
import { getApiErrorMessages } from '../../services/errors';

export default function StaffRegisterPage() {
  const [values, setValues] = useState({ name: '', email: '', password: '', invitationCode: '' });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const { registerStaff } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setErrors([]);
    if (new TextEncoder().encode(values.password).length > 72) {
      setErrors(['Password cannot exceed 72 bytes.']);
      return;
    }
    setSubmitting(true);
    try {
      await registerStaff(values);
      toast.success('Your staff account is ready. Sign in to continue.');
      navigate('/login', { replace: true, state: { role: 'staff' } });
    } catch (error) {
      setErrors(getApiErrorMessages(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <aside className="auth-aside">
        <Link className="brand brand--light" to="/"><span className="brand__mark"><Search size={19} /></span><span className="brand__name">Lost &amp; Found<span>Portal</span></span></Link>
        <div className="auth-aside__copy"><span className="hero-kicker"><span className="hero-kicker__dot" /> Staff access</span><h1>Help your campus community reconnect.</h1><p>Staff accounts can review ownership claims and manage campus lost and found reports.</p><div className="auth-aside__trust"><ShieldCheck size={18} /> Staff registration requires a private invitation</div></div>
        <span className="auth-aside__footer">Lost something? Let&apos;s find it together.</span>
      </aside>
      <section className="auth-main">
        <Link className="auth-back" to="/login"><ArrowLeft size={16} /> Back to sign in</Link>
        <div className="auth-card auth-card--register">
          <span className="auth-card__mark"><Search size={21} /></span>
          <p className="eyebrow">STAFF ACCESS</p>
          <h2>Create a staff account</h2>
          <p className="auth-card__intro">Enter your details and private invitation code.</p>
          <FormErrors errors={errors} />
          <form onSubmit={submit} className="auth-form">
            <label className="form-field"><span>Full name</span><input autoComplete="name" required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} placeholder="Your name" /></label>
            <label className="form-field"><span>Email address</span><input type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="you@university.edu" /></label>
            <label className="form-field"><span>Password</span><input type="password" autoComplete="new-password" minLength={8} required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder="At least 8 characters" /><small>Use at least 8 characters (up to 72 bytes).</small></label>
            <label className="form-field"><span>Private invitation code</span><input type="password" autoComplete="off" required value={values.invitationCode} onChange={(event) => setValues({ ...values, invitationCode: event.target.value })} placeholder="Enter your invitation code" /></label>
            <button className="button button--primary button--full button--large" type="submit" disabled={submitting}>{submitting ? 'Creating account...' : 'Create staff account'}</button>
          </form>
          <p className="auth-card__switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="auth-card__secure"><ShieldCheck size={14} /> Staff access is assigned only after invitation validation.</p>
        </div>
      </section>
    </main>
  );
}
