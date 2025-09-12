import React, { useContext, useState } from 'react';
import { Button, Input, Form, Icon } from 'semantic-ui-react';
import styles from './Home.module.css';
import { MetadataContext } from '../../MetadataContext';

// Mock kullanıcı sistemi - her kullanıcının kendi şifresi
const USERS = {
  abdulkadir: { password: 'abdulkadir', name: 'Abdulkadir' },
  rümeysa: { password: 'rümeysa', name: 'Rümeysa' },
};

// Special Room Button Component - Direkt couple room'a gider
const CoupleRoomButton: React.FC<{ size?: any; userName: string }> = ({
  size,
  userName,
}) => {
  const coupleRoomId = '/morukatu-couple-room'; // Sabit oda ID'si

  const handleJoinCoupleRoom = () => {
    window.location.assign('/watch' + coupleRoomId);
  };

  return (
    <Button
      size={size}
      onClick={handleJoinCoupleRoom}
      fluid
      style={{
        background:
          'linear-gradient(135deg, #FF6B9D 0%, #C44569 25%, #F8B500 50%, #FF6348 75%, #E55039 100%)',
        border: 'none',
        color: 'white',
        fontWeight: '700',
        fontSize: '1.2rem',
        padding: '1.5rem 2rem',
        borderRadius: '20px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(255, 107, 157, 0.4)',
        textTransform: 'none',
        letterSpacing: '0.5px',
        animation: 'buttonPulse 2s ease-in-out infinite alternate',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.8rem',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <span
          style={{
            fontSize: '1.4rem',
            animation: 'heartBeat 1.5s ease-in-out infinite',
          }}
        >
          💕
        </span>
        <span>Sevgilimle Film İzlemeye Başla</span>
        <span
          style={{
            fontSize: '1.4rem',
            animation: 'heartBeat 1.5s ease-in-out infinite 0.3s',
          }}
        >
          🎬
        </span>
      </div>

      {/* Animasyonlu arka plan efekti */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '-100%',
          width: '100%',
          height: '100%',
          background:
            'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
          animation: 'shimmer 3s linear infinite',
          zIndex: 1,
        }}
      ></div>
    </Button>
  );
};

// Hero Component - Basit bir hero/banner bileşeni
export const Hero: React.FC<{
  heroText: string;
  subText?: string;
  subText2?: string;
  action?: React.ReactNode;
  image?: string;
  green?: boolean;
}> = ({ heroText, subText, subText2, action, image, green }) => {
  return (
    <div className={`${styles.hero} ${green ? styles.green : ''}`}>
      <div className={styles.heroInner}>
        <div className={styles.heroText}>{heroText}</div>
        {subText && <div className={styles.subText}>{subText}</div>}
        {subText2 && <div className={styles.subText}>{subText2}</div>}
        {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
        {image && (
          <img
            src={image}
            alt="Hero"
            style={{
              marginTop: '2rem',
              maxWidth: '100%',
              height: 'auto',
              borderRadius: '12px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
            }}
          />
        )}
      </div>
    </div>
  );
};

export const Home = () => {
  const { user } = useContext(MetadataContext);
  const [loginUser, setLoginUser] = useState<any>(() => {
    // LocalStorage'dan kullanıcıyı al
    const savedUser = localStorage.getItem('morukatu-user');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      // Eğer kullanıcı varsa direkt odaya yönlendir - hiç bekleme yok
      window.location.assign('/watch/morukatu-couple-room');
      return user;
    }
    return null;
  });
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Basit authentication
    const userKey = username.toLowerCase();
    const userData = USERS[userKey as keyof typeof USERS];

    if (userData && userData.password === password) {
      setTimeout(() => {
        setLoginUser(userData);
        localStorage.setItem('morukatu-user', JSON.stringify(userData));
        // Direkt couple room'a yönlendir - çok kısa bekleme
        window.location.assign('/watch/morukatu-couple-room');
      }, 800);
    } else {
      setTimeout(() => {
        setError('Kullanıcı adı veya şifre hatalı!');
        setIsLoading(false);
      }, 1000);
    }
  };

  const handleLogout = () => {
    setLoginUser(null);
    localStorage.removeItem('morukatu-user');
    setUsername('');
    setPassword('');
    setError('');
  };

  if (loginUser) {
    return (
      <div className={styles.welcomeContainer}>
        {/* Romantik animasyon katmanı */}
        <div className={styles.animationLayer}>
          <div
            className={styles.floatingHeart}
            style={{ top: '10%', left: '5%', animationDelay: '0s' }}
          >
            💕
          </div>
          <div
            className={styles.floatingHeart}
            style={{ top: '20%', right: '8%', animationDelay: '2s' }}
          >
            💖
          </div>
          <div
            className={styles.floatingHeart}
            style={{ top: '60%', left: '3%', animationDelay: '4s' }}
          >
            💗
          </div>
          <div
            className={styles.floatingHeart}
            style={{ bottom: '15%', right: '5%', animationDelay: '6s' }}
          >
            💝
          </div>
          <div
            className={styles.floatingHeart}
            style={{ top: '80%', left: '15%', animationDelay: '8s' }}
          >
            💜
          </div>
          <div
            className={styles.floatingHeart}
            style={{ top: '40%', right: '20%', animationDelay: '10s' }}
          >
            🧡
          </div>

          <div
            className={styles.floatingFlower}
            style={{ top: '15%', left: '25%', animationDelay: '1s' }}
          >
            🌸
          </div>
          <div
            className={styles.floatingFlower}
            style={{ top: '70%', right: '25%', animationDelay: '3s' }}
          >
            🌺
          </div>
          <div
            className={styles.floatingFlower}
            style={{ bottom: '25%', left: '40%', animationDelay: '5s' }}
          >
            🌼
          </div>
          <div
            className={styles.floatingFlower}
            style={{ top: '50%', right: '40%', animationDelay: '7s' }}
          >
            🌷
          </div>
          <div
            className={styles.floatingFlower}
            style={{ top: '30%', left: '60%', animationDelay: '9s' }}
          >
            🌻
          </div>
          <div
            className={styles.floatingFlower}
            style={{ bottom: '40%', right: '60%', animationDelay: '11s' }}
          >
            🌹
          </div>

          <div
            className={styles.floatingFlower}
            style={{ top: '35%', right: '12%', animationDelay: '2.5s' }}
          >
            🦋
          </div>
          <div
            className={styles.floatingFlower}
            style={{ bottom: '60%', left: '75%', animationDelay: '6.5s' }}
          >
            🐝
          </div>
          <div
            className={styles.floatingHeart}
            style={{ top: '25%', left: '80%', animationDelay: '1.5s' }}
          >
            ⭐
          </div>
          <div
            className={styles.floatingHeart}
            style={{ top: '65%', left: '85%', animationDelay: '4.5s' }}
          >
            ✨
          </div>
        </div>

        <div className={styles.welcomeCard}>
          <div className={styles.welcomeHeader}>
            <div className={styles.logoSection}>
              <span className={styles.mainLogo}>Morukatu</span>
              <span className={styles.subtitle}>
                💜 Birlikte İzleme Deneyimi 🧡
              </span>
            </div>

            <div className={styles.userWelcome}>
              <div className={styles.userAvatar}>
                {loginUser?.name?.charAt(0) || '👤'}
              </div>
              <div className={styles.welcomeText}>
                <h2>Merhaba {loginUser?.name || 'Kullanıcı'}! ✨</h2>
                <p>Sevgilin ile birlikte film zamanı başlasın 💕</p>
              </div>
            </div>
          </div>

          <div className={styles.actionSection}>
            <div className={styles.primaryAction}>
              <CoupleRoomButton
                size="huge"
                userName={loginUser?.name || 'Kullanıcı'}
              />
            </div>

            <div className={styles.secondaryActions}>
              <Button
                size="large"
                className={styles.logoutButton}
                onClick={handleLogout}
              >
                <Icon name="sign out" />
                Çıkış Yap
              </Button>
            </div>
          </div>

          <div className={styles.featuresGrid}>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🎭</div>
              <h4>Senkron İzleme</h4>
              <p>Aynı anda durdurun, başlatın ve tepki verin</p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>💝</div>
              <h4>Romantik Anlar</h4>
              <p>Özel anlarınızı birlikte yaşayın</p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>🌙</div>
              <h4>Gece Sineması</h4>
              <p>Uzaktan da olsa yan yana film keyfi</p>
            </div>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>💕</div>
              <h4>Birlikte Deneyim</h4>
              <p>Mesafe fark etmez, aşk her yerde</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.loginContainer}>
      {/* Romantik arka plan animasyonları */}
      <div className={styles.animationLayer}>
        <div
          className={styles.floatingHeart}
          style={{ top: '10%', left: '10%', animationDelay: '0s' }}
        >
          💕
        </div>
        <div
          className={styles.floatingHeart}
          style={{ top: '20%', right: '15%', animationDelay: '2s' }}
        >
          💖
        </div>
        <div
          className={styles.floatingHeart}
          style={{ bottom: '30%', left: '20%', animationDelay: '4s' }}
        >
          💗
        </div>
        <div
          className={styles.floatingHeart}
          style={{ bottom: '10%', right: '10%', animationDelay: '6s' }}
        >
          💝
        </div>
        <div
          className={styles.floatingHeart}
          style={{ top: '60%', left: '5%', animationDelay: '8s' }}
        >
          💜
        </div>
        <div
          className={styles.floatingHeart}
          style={{ top: '50%', right: '5%', animationDelay: '10s' }}
        >
          🧡
        </div>

        <div
          className={styles.floatingFlower}
          style={{ top: '30%', left: '15%', animationDelay: '1s' }}
        >
          🌸
        </div>
        <div
          className={styles.floatingFlower}
          style={{ top: '70%', right: '20%', animationDelay: '3s' }}
        >
          🌺
        </div>
        <div
          className={styles.floatingFlower}
          style={{ bottom: '20%', left: '30%', animationDelay: '5s' }}
        >
          🌼
        </div>
        <div
          className={styles.floatingFlower}
          style={{ top: '40%', right: '25%', animationDelay: '7s' }}
        >
          🌷
        </div>
        <div
          className={styles.floatingFlower}
          style={{ top: '80%', left: '25%', animationDelay: '9s' }}
        >
          🌻
        </div>
        <div
          className={styles.floatingFlower}
          style={{ bottom: '40%', right: '35%', animationDelay: '11s' }}
        >
          🌹
        </div>

        <div
          className={styles.floatingFlower}
          style={{ top: '35%', right: '12%', animationDelay: '2.5s' }}
        >
          🦋
        </div>
        <div
          className={styles.floatingFlower}
          style={{ bottom: '60%', left: '75%', animationDelay: '6.5s' }}
        >
          🐝
        </div>
        <div
          className={styles.floatingHeart}
          style={{ top: '25%', left: '80%', animationDelay: '1.5s' }}
        >
          ⭐
        </div>
        <div
          className={styles.floatingHeart}
          style={{ top: '65%', left: '85%', animationDelay: '4.5s' }}
        >
          ✨
        </div>
      </div>

      <div className={styles.loginCard}>
        <div className={styles.logoSection}>
          <span className={styles.mainLogo}>Morukatu</span>
          <span className={styles.subtitle}>💜 Sevgilinle Film Keyfi 🧡</span>
          <p className={styles.description}>
            Uzaktan da olsa, sanki yan yanayken gibi film keyfini çıkarın
          </p>
        </div>

        <Form onSubmit={handleLogin} className={styles.loginForm}>
          <div className={styles.inputGroup}>
            <label className={styles.inputLabel}>Kullanıcı Adı</label>
            <Input
              icon="user"
              iconPosition="left"
              placeholder="abdulkadir veya rümeysa"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              size="large"
              className={styles.customInput}
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.inputLabel}>Şifre</label>
            <Input
              icon="lock"
              iconPosition="left"
              type="password"
              placeholder="Şifrenizi girin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              size="large"
              className={styles.customInput}
            />
          </div>

          {error && <div className={styles.errorMessage}>🧡 {error}</div>}

          <Button
            type="submit"
            size="huge"
            fluid
            loading={isLoading}
            className={styles.loginButton}
          >
            💜 Birlikte İzlemeye Başla 🧡
          </Button>
        </Form>

        <div className={styles.loginTip}>
          <span className={styles.tipIcon}>💡</span>
          <span>
            abdulkadir için şifre "abdulkadir", rümeysa için şifre "rümeysa"
          </span>
        </div>
      </div>
    </div>
  );
};
