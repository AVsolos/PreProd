import { Link } from 'react-router-dom';
import { Film, ListVideo, Wrench, Zap, ArrowRight, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './Landing.module.css';

const Landing = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: ListVideo,
      title: 'Shot List Management',
      description: 'Build, reorder, and track shots with scene numbers, INT/EXT markers, and day/night tags. Never miss a shot again.',
    },
    {
      icon: Wrench,
      title: 'Gear Tracker',
      description: 'Track equipment check-outs, battery levels, and maintenance schedules. Know exactly who has what, when.',
    },
    {
      icon: Zap,
      title: 'Real-Time Sync',
      description: 'Changes reflect instantly across all devices. Director and DP see the same list in real-time.',
    },
  ];

  return (
    <div className={styles.landing}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />
        <div className={styles.heroContent}>
          <div className={styles.badge}>
            <Play size={14} />
            <span>Built for indie filmmakers</span>
          </div>
          <h1 className={styles.heading}>
            Your Film's
            <span className={styles.headingAccent}> Mission Control</span>
          </h1>
          <p className={styles.subheading}>
            Stop juggling spreadsheets, WhatsApp groups, and Google Drive links.
            PreProd unifies your shot lists, gear tracking, and production status
            into one beautiful, real-time dashboard.
          </p>
          <div className={styles.ctas}>
            <Link to={user ? '/dashboard' : '/signup'} className={styles.ctaPrimary}>
              {user ? 'Go to Dashboard' : 'Get Started Free'}
              <ArrowRight size={18} />
            </Link>
            <Link to={user ? '/dashboard' : '/login'} className={styles.ctaSecondary}>
              {user ? 'View Projects' : 'Log In'}
            </Link>
          </div>
        </div>

        {/* Abstract cinematic visual */}
        <div className={styles.heroVisual}>
          <div className={styles.visualCard}>
            <div className={styles.visualHeader}>
              <span className={styles.visualDot} style={{ background: '#ef4444' }} />
              <span className={styles.visualDot} style={{ background: '#f59e0b' }} />
              <span className={styles.visualDot} style={{ background: '#10b981' }} />
            </div>
            <div className={styles.visualContent}>
              <div className={styles.visualRow}>
                <span className={styles.shotTag}>INT</span>
                <span className={styles.shotLabel}>Kitchen — Close-up on protagonist</span>
                <span className={styles.shotBadge} data-status="done">Done</span>
              </div>
              <div className={styles.visualRow}>
                <span className={styles.shotTag} data-type="ext">EXT</span>
                <span className={styles.shotLabel}>Rooftop — Wide establishing shot</span>
                <span className={styles.shotBadge} data-status="progress">In Progress</span>
              </div>
              <div className={styles.visualRow}>
                <span className={styles.shotTag}>INT</span>
                <span className={styles.shotLabel}>Living Room — Two-shot dialogue</span>
                <span className={styles.shotBadge} data-status="pending">Pending</span>
              </div>
              <div className={styles.visualRow}>
                <span className={styles.shotTag} data-type="ext">EXT</span>
                <span className={styles.shotLabel}>Park — Tracking shot, golden hour</span>
                <span className={styles.shotBadge} data-status="pending">Pending</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <div className={styles.featuresInner}>
          <h2 className={styles.sectionTitle}>
            Everything your crew needs,
            <span className={styles.headingAccent}> nothing they don't</span>
          </h2>
          <div className={styles.featureGrid}>
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className={styles.featureCard}
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className={styles.featureIconWrapper}>
                  <feature.icon size={24} />
                </div>
                <h3 className={styles.featureTitle}>{feature.title}</h3>
                <p className={styles.featureDesc}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.ctaGlow} />
        <h2 className={styles.ctaTitle}>Ready to streamline your production?</h2>
        <p className={styles.ctaDesc}>
          Join filmmakers who've ditched the chaos for clarity.
        </p>
        <Link to={user ? '/dashboard' : '/signup'} className={styles.ctaPrimary}>
          Start Your First Project
          <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerLogo}>
            <Film size={20} />
            <span>PreProd</span>
          </div>
          <p className={styles.footerText}>
            Built with React & Firebase — A production management tool for indie filmmakers.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
