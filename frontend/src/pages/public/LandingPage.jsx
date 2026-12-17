import { ArrowRight, ArrowUpRight, BadgeCheck, BookOpenCheck, CircleHelp, Compass, KeyRound, MapPin, Search, ShieldCheck, Sparkles, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicHeader from '../../components/layout/PublicHeader';
import PublicFooter from '../../components/layout/PublicFooter';

const steps = [
  { number: '01', title: 'Share the details', text: 'Post what you lost or found with a few helpful details and the campus location.', icon: Search },
  { number: '02', title: 'Find a match', text: 'Browse active reports to spot an item that looks familiar.', icon: Compass },
  { number: '03', title: 'Get it home', text: 'Submit an ownership claim. Campus staff review claims before an item is marked claimed.', icon: BadgeCheck },
];

const features = [
  { title: 'Campus-first', text: 'A focused space for your university community to help one another.', icon: UsersRound },
  { title: 'Staff-reviewed claims', text: 'Ownership claims are reviewed by authorized campus staff.', icon: ShieldCheck },
  { title: 'Easy to search', text: 'Find active reports by item, category, or where it was last seen.', icon: Search },
  { title: 'A little more peace of mind', text: 'Clear report details help connect belongings with their owners.', icon: Sparkles },
];

export default function LandingPage() {
  return (
    <div className="marketing-page">
      <PublicHeader />
      <main>
        <section className="hero-section">
          <div className="hero-section__glow" aria-hidden="true" />
          <div className="hero-section__content">
            <span className="hero-kicker"><span className="hero-kicker__dot" /> A little help goes a long way</span>
            <h1>Lost something?<br /><span>Let&apos;s find it together.</span></h1>
            <p className="hero-section__lead">A simpler way for our campus community to report lost belongings, share found items, and help each other reconnect.</p>
            <div className="hero-section__actions">
              <Link className="button button--primary button--large" to="/items/new?type=lost">Report lost item <ArrowRight size={17} /></Link>
              <Link className="button button--white button--large" to="/items/new?type=found">Report found item <ArrowUpRight size={17} /></Link>
            </div>
            <Link className="hero-section__browse" to="/items"><Search size={16} /> Browse active items</Link>
            <div className="hero-trust"><span className="hero-trust__icon"><ShieldCheck size={17} /></span><span>Private to your campus community</span><i /> Staff-reviewed ownership claims</div>
          </div>
          <div className="hero-illustration" aria-hidden="true">
            <div className="hero-illustration__orb hero-illustration__orb--one" />
            <div className="hero-illustration__orb hero-illustration__orb--two" />
            <div className="hero-note">
              <div className="hero-note__top"><span className="hero-note__pin"><MapPin size={14} /></span><span>MADE FOR CAMPUS</span></div>
              <div className="hero-note__key"><span className="hero-note__key-icon"><KeyRound size={28} /></span><span><strong>A place to start</strong><small>Share a report. Find a connection.</small></span></div>
              <div className="hero-note__lines"><i /><i /><i /></div>
              <div className="hero-note__footer"><span>Lost &amp; Found Portal</span><span className="hero-note__arrow"><ArrowUpRight size={16} /></span></div>
            </div>
            <div className="hero-float-card"><span className="hero-float-card__icon"><BookOpenCheck size={17} /></span><span><strong>Ownership claims</strong><small>Reviewed by campus staff</small></span><BadgeCheck size={18} className="hero-float-card__check" /></div>
            <span className="hero-decoration hero-decoration--one" /><span className="hero-decoration hero-decoration--two" />
          </div>
        </section>

        <section className="community-strip" aria-label="Portal values">
          <div className="community-strip__inner">
            <span><ShieldCheck size={17} /> A trusted campus space</span>
            <span><UsersRound size={17} /> Built around community</span>
            <span><CircleHelp size={17} /> Simple to use</span>
          </div>
        </section>

        <section className="section how-section" id="how-it-works">
          <div className="section-heading">
            <p className="eyebrow">HOW IT WORKS</p>
            <h2>Three steps. One less thing to worry about.</h2>
            <p>Whether you&apos;re missing something or you&apos;ve picked it up, we make the next step clear.</p>
          </div>
          <div className="steps-grid">
            {steps.map(({ number, title, text, icon: Icon }) => (
              <article className="step-card" key={number}>
                <div className="step-card__top"><span className="step-card__icon"><Icon size={20} /></span><span className="step-card__number">{number}</span></div>
                <h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section features-section" id="features">
          <div className="features-section__intro">
            <p className="eyebrow">MADE FOR CAMPUS LIFE</p>
            <h2>A community-powered way to find your way back to what matters.</h2>
            <p>Small moments of help add up. This portal gives students and staff one reliable place to start.</p>
            <Link className="text-link" to="/register">Join your campus community <ArrowRight size={15} /></Link>
          </div>
          <div className="features-grid">
            {features.map(({ title, text, icon: Icon }) => (
              <article className="feature-card" key={title}><span className="feature-card__icon"><Icon size={19} /></span><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </section>

        <section className="closing-cta">
          <div className="closing-cta__inner"><div><p className="eyebrow">YOUR CAMPUS, LOOKING OUT FOR YOU</p><h2>Someone might already have found it.</h2><p>Browse current reports or add a new one in just a few minutes.</p></div><Link className="button button--white button--large" to="/items">Browse items <ArrowRight size={17} /></Link></div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
