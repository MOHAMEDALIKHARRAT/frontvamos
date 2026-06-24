import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaFacebook, FaInstagram, FaTwitter, FaArrowRight } from "react-icons/fa";
import logoVamos from "../assets/logo.png";

const Welcome = () => {
  const navigate = useNavigate();
  const [hoveredIcon, setHoveredIcon] = useState(null);
  const [buttonHover, setButtonHover] = useState({ login: false, form: false });

  return (
    <div style={styles.container}>
      {/* Overlay sombre pour meilleure lisibilité */}
      <div style={styles.overlay}></div>

      {/* Particules décoratives */}
      <div style={styles.particles}>
        {[...Array(20)].map((_, i) => (
          <div key={i} style={styles.particle(i)}></div>
        ))}
      </div>

      <div style={styles.content}>
        {/* Logo avec effet de brillance */}
        <div style={styles.logoContainer}>
          <img
            src={logoVamos}
            alt="Vamos Sfax Logo"
            style={styles.logo}
          />
          <div style={styles.logoGlow}></div>
        </div>

        {/* Titre avec effet de dégradé */}
        <h1 style={styles.title}>
          <span style={styles.titleGradient}>Bienvenue sur Vamos Sfax</span>
        </h1>

        <p style={styles.subtitle}>
          Votre plateforme de gestion sportive premium
        </p>

        {/* Boutons avec animations */}
        <div style={styles.buttons}>
          <button
            style={{
              ...styles.button,
              ...(buttonHover.login ? styles.buttonHover : {})
            }}
            onClick={() => navigate("/login")}
            onMouseEnter={() => setButtonHover({ ...buttonHover, login: true })}
            onMouseLeave={() => setButtonHover({ ...buttonHover, login: false })}
          >
            <span style={styles.buttonText}>Connexion</span>
            <FaArrowRight style={styles.buttonIcon(buttonHover.login)} />
            <div style={styles.buttonGlow(buttonHover.login)}></div>
          </button>

          <button
            style={{
              ...styles.button,
              ...styles.buttonSecondary,
              ...(buttonHover.form ? styles.buttonHover : {})
            }}
            onClick={() => navigate("/form")}
            onMouseEnter={() => setButtonHover({ ...buttonHover, form: true })}
            onMouseLeave={() => setButtonHover({ ...buttonHover, form: false })}
          >
            <span style={styles.buttonText}>Nouvelle Inscription</span>
            <FaArrowRight style={styles.buttonIcon(buttonHover.form)} />
            <div style={styles.buttonGlow(buttonHover.form)}></div>
          </button>
        </div>

        {/* Statistiques ou informations */}
        <div style={styles.stats}>
          <div style={styles.statItem}>
            <div style={styles.statNumber}>500+</div>
            <div style={styles.statLabel}>Adhérents actifs</div>
          </div>
          <div style={styles.statDivider}></div>
          <div style={styles.statItem}>
            <div style={styles.statNumber}>50+</div>
            <div style={styles.statLabel}>Activités sportives</div>
          </div>
          <div style={styles.statDivider}></div>
          <div style={styles.statItem}>
            <div style={styles.statNumber}>24/7</div>
            <div style={styles.statLabel}>Support disponible</div>
          </div>
        </div>
      </div>

      {/* Footer amélioré */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <p style={styles.footerText}>
            Rejoignez notre communauté sportive
          </p>
          <p style={styles.footerSubtext}>
            Suivez-nous sur les réseaux sociaux pour les dernières actualités
          </p>

          <div style={styles.socials}>
            {[
              { icon: <FaFacebook />, label: "Facebook", color: "#1877F2" },
              { icon: <FaInstagram />, label: "Instagram", color: "#E4405F" },
              { icon: <FaTwitter />, label: "Twitter", color: "#1DA1F2" }
            ].map((social, index) => (
              <a
                key={index}
                href={`https://${social.label.toLowerCase()}.com`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  ...styles.icon,
                  ...(hoveredIcon === social.label.toLowerCase() ? styles.iconHover : {}),
                  '--hover-color': social.color
                }}
                onMouseEnter={() => setHoveredIcon(social.label.toLowerCase())}
                onMouseLeave={() => setHoveredIcon(null)}
                aria-label={social.label}
              >
                {social.icon}
                <div style={styles.iconTooltip}>{social.label}</div>
              </a>
            ))}
          </div>

          <div style={styles.footerInfo}>
            <p style={styles.copyright}>
              © {new Date().getFullYear()} <span style={styles.brand}>VAMOS SFAX</span> - Tous droits réservés
            </p>
            <p style={styles.contact}>
              📍 Sfax, Tunisie • 📞 +216 98 510 150 • ✉️ contact@vamos-sfax.tn
            </p>
          </div>
        </div>

        {/* Effet de bordure animée */}
        <div style={styles.footerBorder}></div>
      </footer>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    backgroundImage: `
      linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.9)),
      url('https://img.freepik.com/premium-photo/beautuful-sport-background-with-copy-space_118124-136091.jpg')
    `,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    position: "relative",
    overflow: "hidden",
  },

  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "radial-gradient(ellipse at center, transparent 30%, rgba(0, 0, 0, 0.8) 70%)",
    zIndex: 0,
  },

  particles: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },

  particle: (i) => ({
    position: "absolute",
    width: `${Math.random() * 4 + 2}px`,
    height: `${Math.random() * 4 + 2}px`,
    background: "#d4af37",
    borderRadius: "50%",
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    opacity: Math.random() * 0.3 + 0.1,
    animation: `float ${Math.random() * 10 + 5}s infinite ease-in-out`,
    animationDelay: `${Math.random() * 5}s`,
    '@keyframes float': {
      '0%, 100%': { transform: 'translateY(0) translateX(0)' },
      '50%': { transform: `translateY(${Math.random() * 20 - 10}px) translateX(${Math.random() * 20 - 10}px)` },
    },
  }),

  content: {
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "40px 20px",
    position: "relative",
    zIndex: 2,
    width: "100%",
    maxWidth: "1200px",
  },

  logoContainer: {
    position: "relative",
    marginBottom: "40px",
  },

  logo: {
    width: "300px",
    height: "auto",
    objectFit: "contain",
    filter: "drop-shadow(0 10px 20px rgba(212, 175, 55, 0.3))",
    position: "relative",
    zIndex: 2,
    '@media (max-width: 768px)': {
      width: "200px",
    },
  },

  logoGlow: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "350px",
    height: "350px",
    background: "radial-gradient(circle, rgba(212, 175, 55, 0.2) 0%, transparent 70%)",
    borderRadius: "50%",
    filter: "blur(20px)",
    zIndex: 1,
    animation: "pulse 3s infinite alternate",
    '@keyframes pulse': {
      '0%': { opacity: 0.3, transform: 'translate(-50%, -50%) scale(1)' },
      '100%': { opacity: 0.6, transform: 'translate(-50%, -50%) scale(1.1)' },
    },
  },

  title: {
    fontSize: "3.5rem",
    fontWeight: "800",
    marginBottom: "20px",
    textAlign: "center",
    letterSpacing: "2px",
    textShadow: "0 4px 20px rgba(0, 0, 0, 0.5)",
    '@media (max-width: 768px)': {
      fontSize: "2.5rem",
    },
    '@media (max-width: 480px)': {
      fontSize: "2rem",
    },
  },

  titleGradient: {
    background: "linear-gradient(135deg, #ffffff 0%, #d4af37 50%, #ffffff 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },

  subtitle: {
    fontSize: "1.3rem",
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: "50px",
    textAlign: "center",
    maxWidth: "600px",
    lineHeight: "1.6",
    fontWeight: "300",
    '@media (max-width: 768px)': {
      fontSize: "1.1rem",
      padding: "0 20px",
    },
  },

  buttons: {
    display: "flex",
    gap: "30px",
    marginBottom: "60px",
    flexWrap: "wrap",
    justifyContent: "center",
    '@media (max-width: 768px)': {
      flexDirection: "column",
      gap: "20px",
      alignItems: "center",
    },
  },

  button: {
    padding: "20px 40px",
    fontSize: "1.2rem",
    borderRadius: "12px",
    border: "2px solid #d4af37",
    background: "linear-gradient(135deg, #000000 0%, #1a1a1a 100%)",
    color: "#d4af37",
    cursor: "pointer",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    fontWeight: "600",
    minWidth: "220px",
    position: "relative",
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "15px",
    zIndex: 1,
    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
    '@media (max-width: 768px)': {
      minWidth: "280px",
      padding: "18px 30px",
    },
  },

  buttonSecondary: {
    background: "linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(212, 175, 55, 0.05) 100%)",
    borderColor: "rgba(212, 175, 55, 0.5)",
  },

  buttonHover: {
    transform: "translateY(-5px)",
    boxShadow: "0 20px 40px rgba(212, 175, 55, 0.4)",
    borderColor: "#ffffff",
    color: "#ffffff",
  },

  buttonText: {
    position: "relative",
    zIndex: 2,
  },

  buttonIcon: (isHovering) => ({
    fontSize: "1rem",
    transition: "all 0.3s ease",
    transform: isHovering ? "translateX(5px)" : "translateX(0)",
    opacity: isHovering ? 1 : 0.7,
    position: "relative",
    zIndex: 2,
  }),

  buttonGlow: (isHovering) => ({
    position: "absolute",
    top: 0,
    width: "100%",
    height: "100%",
    background: "linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.3), transparent)",
    transition: "left 0.7s ease",
    zIndex: 1,
    left: isHovering ? "100%" : "-100%",
  }),

  stats: {
    display: "flex",
    gap: "40px",
    marginTop: "40px",
    flexWrap: "wrap",
    justifyContent: "center",
    '@media (max-width: 768px)': {
      gap: "20px",
    },
  },

  statItem: {
    textAlign: "center",
    padding: "20px",
    minWidth: "140px",
  },

  statNumber: {
    fontSize: "2.5rem",
    fontWeight: "700",
    color: "#d4af37",
    marginBottom: "10px",
    textShadow: "0 2px 10px rgba(212, 175, 55, 0.3)",
    '@media (max-width: 768px)': {
      fontSize: "2rem",
    },
  },

  statLabel: {
    fontSize: "1rem",
    color: "rgba(255, 255, 255, 0.7)",
    fontWeight: "300",
  },

  statDivider: {
    width: "1px",
    background: "rgba(212, 175, 55, 0.3)",
    '@media (max-width: 768px)': {
      display: "none",
    },
  },

  footer: {
    width: "100%",
    background: "rgba(0, 0, 0, 0.9)",
    padding: "40px 20px",
    position: "relative",
    zIndex: 2,
    borderTop: "1px solid rgba(212, 175, 55, 0.3)",
  },

  footerContent: {
    maxWidth: "1200px",
    margin: "0 auto",
    textAlign: "center",
  },

  footerText: {
    fontSize: "1.4rem",
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: "10px",
    letterSpacing: "1px",
  },

  footerSubtext: {
    fontSize: "1rem",
    color: "rgba(255, 255, 255, 0.6)",
    marginBottom: "30px",
    maxWidth: "500px",
    margin: "0 auto 30px",
    lineHeight: "1.6",
  },

  socials: {
    display: "flex",
    justifyContent: "center",
    gap: "25px",
    marginBottom: "30px",
    flexWrap: "wrap",
  },

  icon: {
    fontSize: "1.8rem",
    color: "#ffffff",
    transition: "all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: "15px",
    borderRadius: "50%",
    width: "70px",
    height: "70px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid rgba(212, 175, 55, 0.3)",
    position: "relative",
    textDecoration: "none",
    '&:hover': {
      transform: "translateY(-5px)",
      borderColor: "var(--hover-color, #d4af37)",
      color: "var(--hover-color, #d4af37)",
      boxShadow: "0 10px 25px rgba(212, 175, 55, 0.3)",
    },
    '@media (max-width: 768px)': {
      width: "60px",
      height: "60px",
      fontSize: "1.5rem",
    },
  },

  iconHover: {
    // Les styles sont dans la propriété :hover
  },

  iconTooltip: {
    position: "absolute",
    bottom: "-40px",
    left: "50%",
    transform: "translateX(-50%)",
    background: "#000000",
    color: "#ffffff",
    padding: "5px 10px",
    borderRadius: "4px",
    fontSize: "0.8rem",
    whiteSpace: "nowrap",
    opacity: 0,
    visibility: "hidden",
    transition: "all 0.3s ease",
    border: "1px solid #d4af37",
    'a:hover &': {
      opacity: 1,
      visibility: "visible",
      bottom: "-35px",
    },
  },

  footerInfo: {
    marginTop: "30px",
  },

  copyright: {
    fontSize: "0.9rem",
    color: "rgba(255, 255, 255, 0.5)",
    marginBottom: "10px",
  },

  brand: {
    color: "#d4af37",
    fontWeight: "600",
    letterSpacing: "1px",
  },

  contact: {
    fontSize: "0.9rem",
    color: "rgba(255, 255, 255, 0.4)",
    fontStyle: "italic",
  },

  footerBorder: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "3px",
    background: "linear-gradient(90deg, transparent, #d4af37, transparent)",
  },
};

export default Welcome;