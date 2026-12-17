import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Search, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import FormErrors from '../../components/common/FormErrors';
import { getApiErrorMessages } from '../../services/errors';

export default function RegisterPage() {
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const { register } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setErrors([]);
    if (values.password !== values.confirmPassword) {
      setErrors(['Passwords do not match.']);
      return;
    }
    if (new TextEncoder().encode(values.password).length > 72) {
      setErrors(['Password cannot exceed 72 bytes.']);
      return;
    }
    setSubmitting(true);
    try {
      const details = { name: values.name, email: values.email, password: values.password };
      await register(details);
      toast.success('Your student account is ready. Sign in to continue.');
      navigate('/login', { replace: true });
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
        <div className="auth-aside__copy"><span className="hero-kicker"><span className="hero-kicker__dot" /> A community that cares</span><h1>Let&apos;s get your campus connected.</h1><p>Create your student account to report items, search active listings, and follow up on ownership claims.</p><div className="auth-aside__trust"><ShieldCheck size={18} /> Student accounts are created securely</div></div>
        <span className="auth-aside__footer">Lost something? Let&apos;s find it together.</span>
      </aside>
      <section className="auth-main">
        <Link className="auth-back" to="/"><ArrowLeft size={16} /> Back to home</Link>
        <div className="auth-card auth-card--register">
          <span className="auth-card__mark"><Search size={21} /></span>
          <p className="eyebrow">JOIN YOUR COMMUNITY</p>
          <h2>Create your account</h2>
          <p className="auth-card__intro">A few details and you&apos;re ready to get started.</p>
          <FormErrors errors={errors} />
          <form onSubmit={submit} className="auth-form">
            <label className="form-field"><span>Full name</span><input autoComplete="name" required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} placeholder="Your name" /></label>
            <label className="form-field"><span>Email address</span><input type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="you@university.edu" /></label>
            <label className="form-field"><span>Password</span><span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder="At least 8 characters" /><button className="icon-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span><small>Use at least 8 characters (up to 72 bytes).</small></label>
            <label className="form-field"><span>Confirm password</span><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={values.confirmPassword} onChange={(event) => setValues({ ...values, confirmPassword: event.target.value })} placeholder="Enter your password again" /></label>
            <button className="button button--primary button--full button--large" type="submit" disabled={submitting}>{submitting ? 'Creating account...' : 'Create student account'}</button>
          </form>
          <p className="auth-card__switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="auth-card__secure"><ShieldCheck size={14} /> Registration creates student accounts only.</p>
        </div>
      </section>
    </main>
  );
}
