import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Search, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import FormErrors from '../../components/common/FormErrors';
import { getApiErrorMessages } from '../../services/errors';

export default function LoginPage() {
  const location = useLocation();
  const [role, setRole] = useState(location.state?.role === 'staff' ? 'staff' : 'student');
  const [values, setValues] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setErrors([]);
    try {
      const user = await login({ ...values, role });
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`);
      const requestedPath = location.state?.from
        ? `${location.state.from.pathname}${location.state.from.search || ''}`
        : '';
      navigate(requestedPath || (user.role === 'staff' ? '/staff' : '/student'), { replace: true });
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
        <div className="auth-aside__copy"><span className="hero-kicker"><span className="hero-kicker__dot" /> Your campus community</span><h1>Good things find their way back.</h1><p>Sign in to browse campus reports, manage your items, and keep your claims in one place.</p><div className="auth-aside__trust"><ShieldCheck size={18} /> Secure access for students and staff</div></div>
        <span className="auth-aside__footer">Lost something? Let&apos;s find it together.</span>
      </aside>
      <section className="auth-main">
        <Link className="auth-back" to="/"><ArrowLeft size={16} /> Back to home</Link>
        <div className="auth-card">
          <span className="auth-card__mark"><Search size={21} /></span>
          <p className="eyebrow">WELCOME BACK</p>
          <h2>Sign in to your account</h2>
          <p className="auth-card__intro">Enter your campus account details to continue.</p>
          <div className="button-group auth-role-options" role="group" aria-label="Choose login type">
            <button className={`button button--small ${role === 'student' ? 'button--primary' : 'button--secondary'}`} type="button" aria-pressed={role === 'student'} onClick={() => setRole('student')}>Student Login</button>
            <button className={`button button--small ${role === 'staff' ? 'button--primary' : 'button--secondary'}`} type="button" aria-pressed={role === 'staff'} onClick={() => setRole('staff')}>Staff Login</button>
          </div>
          <FormErrors errors={errors} />
          <form onSubmit={submit} className="auth-form">
            <label className="form-field"><span>Email address</span><input type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} placeholder="you@university.edu" /></label>
            <label className="form-field"><span>Password</span><span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} placeholder="Enter your password" /><button className="icon-button" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <button className="button button--primary button--full button--large" type="submit" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <p className="auth-card__switch">New to the portal? <Link to="/register">Create a student account</Link></p>
          <p className="auth-card__switch">Campus staff? <Link to="/staff-register">Register with an invitation code</Link></p>
          <p className="auth-card__secure"><ShieldCheck size={14} /> Your account is protected with secure sign-in.</p>
        </div>
      </section>
    </main>
  );
}
