import React, { useEffect, useState } from 'react';
import {
  User, Calendar, Phone, Mail, Shield, CreditCard,
  FileText, Hash, QrCode as QrCodeIcon, Lock, Key,
  ShieldCheck, Globe, Star, Award, Briefcase, DollarSign,
  Percent, Clock, AlertTriangle, Facebook, Instagram,
  Youtube, Twitter, Target, CheckCircle, MapPin, PhoneCall
} from 'lucide-react';

const CoachFiche = ({ coach }) => {
  const [qrCodeUrl, setQrCodeUrl] = useState('');

  const QR_CODE_TARGET_URL = import.meta.env.VITE_QR_CODE_URL || "https://vamossport.net/login";

  // Ajoutez vos liens de réseaux sociaux ici
  const FACEBOOK_URL = "https://www.facebook.com/votreclub";
  const INSTAGRAM_URL = "https://www.instagram.com/votreclub";

  // Informations de contact du club
  const CLUB_PHONE = "+216 98 510 150";
  const CLUB_EMAIL = "contact@vamossport.net";
  const CLUB_WEBSITE = "www.vamossport.net";

  useEffect(() => {
    const generateQRCode = async () => {
      try {
        const qrCodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(QR_CODE_TARGET_URL)}&color=000000&bgcolor=ffffff&margin=10`;
        setQrCodeUrl(qrCodeImageUrl);
      } catch (error) {
        console.error("Erreur lors de la génération du QR code:", error);
      }
    };

    generateQRCode();
  }, [QR_CODE_TARGET_URL]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Non renseigné';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (error) {
      return 'Date invalide';
    }
  };

  const formatPhone = (phone) => {
    if (!phone) return 'Non renseigné';
    const phoneStr = phone.toString();
    if (phoneStr.length === 8) {
      return phoneStr.replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3');
    }
    return phoneStr;
  };

  const getSalaryTypeLabel = (type) => {
    switch (type) {
      case 'hourly': return 'Salaire Horaire';
      case 'commission': return 'Commission';
      case 'fixed': return 'Salaire Fixe';
      default: return 'Non spécifié';
    }
  };

  const capitalize = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const styles = {
    container: {
      width: '210mm',
      minHeight: '297mm',
      margin: '0 auto',
      padding: '15mm',
      backgroundColor: '#ffffff',
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontSize: '12px',
      lineHeight: '1.5',
      position: 'relative',
      overflow: 'hidden'
    },

    // Header avec logo et informations de contact
    headerContainer: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginTop: '30px',
      marginBottom: '20px',
      paddingBottom: '15px',
      borderBottom: '2px solid #D9D932'
    },
    contactInfo: {
      flex: 1
    },
    contactItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '4px',
      fontSize: '10px',
      color: '#333'
    },
    contactIcon: {
      width: '12px',
      height: '12px',
      color: '#D9D932'
    },
    contactText: {
      fontSize: '9px'
    },
    clubName: {
      fontSize: '14px',
      fontWeight: 'bold',
      color: '#D9D932',
      marginBottom: '6px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    logoContainer: {
      textAlign: 'right',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end'
    },
    logo: {
      height: '80px',
      marginBottom: '5px',
      objectFit: 'contain'
    },
    logoText: {
      fontSize: '18px',
      fontWeight: '800',
      color: '#D9D932',
      marginTop: '5px'
    },

    // Titre principal
    titleSection: {
      textAlign: 'center',
      marginBottom: '20px'
    },
    title: {
      fontSize: '28px',
      fontWeight: '800',
      color: '#000'
    },
    subtitle: {
      fontSize: '14px',
      color: '#666',
      marginTop: '4px',
      fontWeight: '500'
    },

    // Section photo et ID
    idSection: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '25px',
      padding: '20px',
      background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%)',
      borderRadius: '16px',
      border: '2px solid rgba(217, 217, 50, 0.2)',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)'
    },
    photoContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px'
    },
    photoWrapper: {
      position: 'relative'
    },
    photo: {
      width: '130px',
      height: '130px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #D9D932',
      boxShadow: '0 4px 12px rgba(217, 217, 50, 0.3)'
    },
    photoPlaceholder: {
      width: '130px',
      height: '130px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '3px solid #D9D932',
      boxShadow: '0 4px 12px rgba(217, 217, 50, 0.3)'
    },
    memberInfo: {
      textAlign: 'left'
    },
    memberName: {
      fontSize: '22px',
      fontWeight: '700',
      color: '#1a1a1a',
      marginBottom: '4px'
    },
    memberId: {
      fontSize: '14px',
      color: '#666',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    memberIdBadge: {
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #D9D932 0%, #FFD700 100%)',
      color: '#000',
      marginLeft: '10px'
    },
    qrCodeContainer: {
      textAlign: 'center',
      padding: '15px',
      background: 'white',
      borderRadius: '12px',
      border: '2px solid rgba(217, 217, 50, 0.3)',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
      backgroundColor: '#fff'
    },
    qrCodeImage: {
      width: '100px',
      height: '100px',
      objectFit: 'contain',
      marginBottom: '8px',
      border: '2px solid #D9D932',
      borderRadius: '8px',
      padding: '4px',
      backgroundColor: '#ffffff'
    },
    qrCodeLabel: {
      fontSize: '9px',
      fontWeight: '600',
      color: '#666',
      textTransform: 'uppercase',
      letterSpacing: '1px'
    },

    // Grid layout
    gridContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '20px',
      marginBottom: '25px'
    },
    infoCard: {
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
      borderRadius: '12px',
      padding: '20px',
      border: '1px solid rgba(0, 0, 0, 0.08)',
      transition: 'all 0.3s ease'
    },
    cardHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginBottom: '16px',
      paddingBottom: '12px',
      borderBottom: '2px solid rgba(217, 217, 50, 0.3)'
    },
    cardIcon: {
      width: '20px',
      height: '20px',
      color: '#D9D932'
    },
    cardTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#1a1a1a',
      margin: 0
    },
    infoGrid: {
      display: 'grid',
      gap: '12px'
    },
    infoRow: {
      display: 'grid',
      gridTemplateColumns: '120px 1fr',
      alignItems: 'center'
    },
    infoLabel: {
      fontSize: '11px',
      color: '#666',
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    infoValue: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#1a1a1a',
      padding: '8px 12px',
      background: 'rgba(217, 217, 50, 0.05)',
      borderRadius: '6px',
      borderLeft: '3px solid #D9D932'
    },

    // Section spéciale Identifiants
    credentialsSection: {
      margin: '30px 0'
    },
    credentialsHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '25px',
      position: 'relative'
    },
    headerLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: '50%',
      height: '2px',
      background: 'linear-gradient(90deg, transparent, #D9D932, transparent)',
      transform: 'translateY(-50%)'
    },
    headerTitle: {
      backgroundColor: '#ffffff',
      padding: '0 20px',
      position: 'relative',
      zIndex: 1
    },
    titleContent: {
      fontSize: '14px',
      fontWeight: '700',
      color: '#2C3E50',
      textTransform: 'uppercase',
      letterSpacing: '2px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '8px 20px',
      background: 'linear-gradient(135deg, rgba(217, 217, 50, 0.1) 0%, rgba(255, 215, 0, 0.1) 100%)',
      borderRadius: '30px',
      border: '2px solid rgba(217, 217, 50, 0.3)'
    },
    credentialsCard: {
      background: 'linear-gradient(135deg, #FFF8E1 0%, #FFECB3 100%)',
      borderRadius: '20px',
      padding: '30px',
      border: '3px solid #D9D932',
      boxShadow: '0 15px 40px rgba(217, 217, 50, 0.25)',
      position: 'relative',
      overflow: 'hidden'
    },
    decorativeCircle1: {
      position: 'absolute',
      top: '-60%',
      right: '-60%',
      width: '250px',
      height: '250px',
      background: 'radial-gradient(circle, rgba(255, 215, 0, 0.15) 0%, rgba(255, 215, 0, 0) 70%)',
      borderRadius: '50%'
    },
    decorativeCircle2: {
      position: 'absolute',
      bottom: '-40%',
      left: '-40%',
      width: '180px',
      height: '180px',
      background: 'radial-gradient(circle, rgba(255, 215, 0, 0.12) 0%, rgba(255, 215, 0, 0) 70%)',
      borderRadius: '50%'
    },
    credentialsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '30px',
      position: 'relative',
      zIndex: 1
    },
    credentialItem: {
      background: 'linear-gradient(135deg, #FFFFFF 0%, #F8F9FA 100%)',
      borderRadius: '16px',
      padding: '25px',
      border: '2px solid rgba(217, 217, 50, 0.2)',
      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.08)'
    },
    credentialHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
      marginBottom: '20px'
    },
    credentialIconWrapper: {
      width: '48px',
      height: '48px',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)'
    },
    credentialIcon: {
      width: '24px',
      height: '24px',
      color: 'white'
    },
    credentialText: {
      flex: 1
    },
    credentialLabel: {
      fontSize: '25px',
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      marginBottom: '4px'
    },
    credentialSubtitle: {
      fontSize: '11px',
      color: '#666',
      opacity: '0.8'
    },
    credentialValue: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '18px',
      fontFamily: "'JetBrains Mono', 'SF Mono', Monaco, Consolas, monospace",
      fontSize: '14px',
      fontWeight: '600',
      color: '#2C3E50',
      wordBreak: 'break-all',
      textAlign: 'center',
      boxShadow: 'inset 0 3px 10px rgba(0,0,0,0.06)',
      border: '2px solid rgba(0, 0, 0, 0.08)',
      position: 'relative',
      overflow: 'hidden'
    },
    emailDecor: {
      position: 'absolute',
      top: '50%',
      left: '12px',
      transform: 'translateY(-50%)',
      fontSize: '14px',
      color: '#4CAF50',
      opacity: '0.2'
    },
    passwordDecor: {
      position: 'absolute',
      top: '50%',
      left: '12px',
      transform: 'translateY(-50%)',
      fontSize: '14px',
      color: '#2196F3',
      opacity: '0.2'
    },
    securityNote: {
      marginTop: '25px',
      paddingTop: '20px',
      borderTop: '2px dashed rgba(217, 217, 50, 0.4)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px'
    },
    securityText: {
      fontSize: '11px',
      color: '#666',
      fontStyle: 'italic',
      fontWeight: '500'
    },

    // Conditions générales
    conditionsSection: {
      marginTop: '30px',
      marginBottom: '30px'
    },
    conditionsCard: {
      borderRadius: '12px',
      padding: '12px',
      borderRight: '1px solid rgba(219, 154, 0, 0.3)',
      borderTop: '1px solid rgba(219, 154, 0, 0.3)',
      borderBottom: '1px solid rgba(219, 154, 0, 0.3)',
      boxShadow: '0 4px 12px rgba(219, 154, 0, 0.15)'
    },
    conditionsHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '10px',
      paddingBottom: '8px',
      borderBottom: '1px dashed rgba(219, 154, 0, 0.5)'
    },
    conditionsTitle: {
      fontSize: '10px',
      fontWeight: '800',
      color: '#8B6508',
      textTransform: 'uppercase',
      letterSpacing: '1px',
      margin: 0
    },
    conditionsContent: {
      fontFamily: "'Inter', sans-serif"
    },
    conditionsMainTitle: {
      fontSize: '9px',
      fontWeight: '700',
      color: '#8B6508',
      fontStyle: 'italic',
      marginBottom: '6px',
      lineHeight: '1.2'
    },
    conditionsList: {
      margin: 0,
      paddingLeft: '12px'
    },
    conditionItem: {
      fontSize: '7.5px',
      color: '#5D4037',
      lineHeight: '1.3',
      marginBottom: '3px',
      position: 'relative'
    },
    conditionBullet: {
      position: 'absolute',
      left: '-8px',
      color: '#db9a00',
      fontSize: '8px'
    },

    // Footer avec réseaux sociaux
    footer: {
      marginTop: '40px',
      paddingTop: '20px',
      borderTop: '3px solid transparent',
      background: 'linear-gradient(90deg, transparent, #D9D932, transparent)',
      backgroundSize: '100% 3px',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'top'
    },
    footerContent: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '15px'
    },
    socialMedia: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '25px',
      marginBottom: '12px'
    },
    socialIcon: {
      width: '24px',
      height: '24px',
      color: '#D9D932'
    },
    socialLink: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '42px',
      height: '42px',
      borderRadius: '50%',
      backgroundColor: 'rgba(217, 217, 50, 0.1)'
    },
    socialLabel: {
      fontSize: '10px',
      fontWeight: '600',
      color: '#666',
      marginTop: '4px',
      textAlign: 'center'
    },
    socialItem: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '4px'
    },
    generatedInfo: {
      fontSize: '10px',
      color: '#666',
      textAlign: 'center',
      marginTop: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      flexWrap: 'wrap'
    },
    clubWebsite: {
      fontSize: '9px',
      color: '#888',
      textAlign: 'center',
      marginTop: '5px',
      fontStyle: 'italic'
    },
    copyright: {
      fontSize: '8px',
      color: '#999',
      textAlign: 'center',
      marginTop: '10px',
      fontFamily: "'Inter', sans-serif"
    }
  };

  return (
    <div style={styles.container} className="print-container">
      {/* Header avec logo et informations de contact */}
      <div style={styles.headerContainer}>
        <div style={styles.contactInfo}>
          <div style={styles.clubName}>
            <span>Complexe Sportif Vamos</span>
          </div>
          <div style={styles.contactItem}>
            <PhoneCall style={styles.contactIcon} />
            <span style={styles.contactText}>{CLUB_PHONE}</span>
          </div>
          <div style={styles.contactItem}>
            <Mail style={styles.contactIcon} />
            <span style={styles.contactText}>{CLUB_EMAIL}</span>
          </div>
          <div style={styles.contactItem}>
            <Globe style={styles.contactIcon} />
            <span style={styles.contactText}>{CLUB_WEBSITE}</span>
          </div>
        </div>

        <div style={styles.logoContainer}>
          <img
            src="/logo.png"
            alt="Vamos"
            style={styles.logo}
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = `
                <div style="
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  width: 150px;
                  height: 80px;
                  background: #f0f0f0;
                  border-radius: 4px;
                  border: 2px solid #D9D932;
                ">
                  <div style="
                    font-size: 24px;
                    font-weight: 800;
                    color: #D9D932;
                  ">
                    VAMOS
                  </div>
                </div>
              `;
            }}
          />
        </div>
      </div>

      {/* Titre principal */}
      <div style={styles.titleSection}>
        <h1 style={styles.title}>FICHE PROFESSIONNELLE - COACH</h1>
        <p style={styles.subtitle}>CONTRAT & INFORMATIONS PROFESSIONNELLES • VAMOS SPORT</p>
      </div>

      {/* Section Photo et Informations */}
      <div style={styles.idSection}>
        <div style={styles.photoContainer}>
          <div style={styles.photoWrapper}>
            {coach.image ? (
              <img
                src={coach.image}
                alt={`${coach.nom} ${coach.prenom}`}
                style={styles.photo}
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = `
                    <div style="${Object.entries(styles.photoPlaceholder).map(([key, val]) => `${key}: ${val}`).join(';')}">
                      <User size={36} color="#D9D932" />
                    </div>
                  `;
                }}
              />
            ) : (
              <div style={styles.photoPlaceholder}>
                <User size={36} color="#D9D932" />
              </div>
            )}
          </div>
          <div style={styles.memberInfo}>
            <div style={styles.memberName}>
              Coach {capitalize(coach.nom)} {capitalize(coach.prenom)}
            </div>
            <div style={styles.memberId}>
              <span>Identifiant Coach N°</span>
              <span style={styles.memberIdBadge}>#C{coach.id.toString().padStart(6, '0')}</span>
            </div>
            <div style={{
              display: 'inline-block',
              marginTop: '8px',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '10px',
              fontWeight: '600',
              backgroundColor: '#e8f5e9',
              color: '#2e7d32',
              border: '1px solid #c8e6c9'
            }}>
              COACH ACTIF
            </div>
          </div>
        </div>

        <div style={styles.qrCodeContainer}>
          {qrCodeUrl ? (
            <img
              src={qrCodeUrl}
              alt={`QR Code pour ${QR_CODE_TARGET_URL}`}
              style={styles.qrCodeImage}
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = `
                  <div style="
                    width: 100px;
                    height: 100px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: #f8f9fa;
                    border-radius: 8px;
                    border: 2px dashed #D9D932;
                  ">
                    <QrCodeIcon size={36} color="#D9D932" />
                  </div>
                `;
              }}
            />
          ) : (
            <div style={{
              width: '100px',
              height: '100px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f8f9fa',
              borderRadius: '8px',
              border: '2px dashed #D9D932'
            }}>
              <QrCodeIcon size={36} color="#D9D932" />
            </div>
          )}
          <div style={styles.qrCodeLabel}>Scan pour connexion</div>
        </div>
      </div>

      {/* Grille d'informations */}
      <div style={styles.gridContainer}>
        {/* Informations personnelles */}
        <div style={styles.infoCard}>
          {/* <div style={styles.cardHeader}>
            <User style={styles.cardIcon} />
            <h2 style={styles.cardTitle}>Informations personnelles</h2>
          </div> */}
          <div style={styles.infoGrid}>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}>Nom complet</div>
              <div style={styles.infoValue}>
                {capitalize(coach.nom)} {capitalize(coach.prenom)}
              </div>
            </div>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}>Email professionnel</div>
              <div style={styles.infoValue}>
                {coach.email || 'Non renseigné'}
              </div>
            </div>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}>Téléphone</div>
              <div style={styles.infoValue}>
                {formatPhone(coach.phone) || 'Non renseigné'}
              </div>
            </div>
          </div>
        </div>

        {/* Informations professionnelles */}
        <div style={styles.infoCard}>
          {/* <div style={styles.cardHeader}>
            <Briefcase style={styles.cardIcon} />
            <h2 style={styles.cardTitle}>Informations professionnelles</h2>
          </div> */}
          <div style={styles.infoGrid}>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}>Statut</div>
              <div style={styles.infoValue}>
                COACH PRINCIPAL
              </div>
            </div>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}>Date d'embauche</div>
              <div style={styles.infoValue}>
                {formatDate(coach.created_at) || 'Non renseigné'}
              </div>
            </div>
            <div style={styles.infoRow}>
              <div style={styles.infoLabel}>Spécialité</div>
              <div style={styles.infoValue}>
                ENTRÂÎNEMENT SPORTIF
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section spéciale : Identifiants de connexion */}
      <div style={styles.credentialsSection}>
        <div style={styles.credentialsCard}>
          <div style={styles.decorativeCircle1}></div>
          <div style={styles.decorativeCircle2}></div>

          <div style={styles.credentialsGrid}>
            {/* Email */}
            <div style={styles.credentialItem}>
              <div style={styles.credentialHeader}>
                <div style={{
                  ...styles.credentialIconWrapper,
                  background: 'linear-gradient(135deg, #dada5aff 0%, #D9D932 100%)'
                }}>
                  <Mail style={styles.credentialIcon} />
                </div>
                <div style={styles.credentialText}>
                  <div style={{ ...styles.credentialLabel, color: '#D9D932' }}>
                    SE CONNECTER
                  </div>
                </div>
              </div>
              <div style={styles.credentialValue}>
                <span style={styles.emailDecor}>✉</span>
                {coach.email || 'Non renseigné'}
              </div>
            </div>

            {/* Mot de passe */}
            <div style={styles.credentialItem}>
              <div style={styles.credentialHeader}>
                <div style={{
                  ...styles.credentialIconWrapper,
                  background: 'linear-gradient(135deg, #dada5aff 0%, #D9D932 100%)'
                }}>
                  <Lock style={styles.credentialIcon} />
                </div>
                <div style={styles.credentialText}>
                  <div style={{ ...styles.credentialLabel, color: '#D9D932' }}>
                    Mot de passe
                  </div>
                </div>
              </div>
              <div style={styles.credentialValue}>
                <span style={styles.passwordDecor}>🔒</span>
                {coach.password || 'Non renseigné'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section Conditions Générales */}
      <div style={styles.conditionsSection}>
        <div style={styles.conditionsCard}>
          {/* <div style={styles.conditionsHeader}>
            <AlertTriangle size={12} color="#db9a00" />
            <h3 style={styles.conditionsTitle}>ENGAGEMENTS & RESPONSABILITÉS</h3>
          </div> */}
          <div style={styles.conditionsContent}>
            <div style={styles.conditionsMainTitle}>
              Conditions spécifiques au rôle de coach
            </div>
            <ul style={styles.conditionsList}>
              <li style={styles.conditionItem}>
                <span style={styles.conditionBullet}>•</span>
                Le coach s'engage à respecter les horaires de séance et à prévenir en cas d'empêchement au moins 24h à l'avance.
              </li>
              <li style={styles.conditionItem}>
                <span style={styles.conditionBullet}>•</span>
                La préparation des séances et le suivi des adhérents font partie des responsabilités du coach.
              </li>
              <li style={styles.conditionItem}>
                <span style={styles.conditionBullet}>•</span>
                Le coach doit maintenir un environnement d'entraînement sécuritaire et respectueux.
              </li>
              <li style={styles.conditionItem}>
                <span style={styles.conditionBullet}>•</span>
                Toute absence non justifiée peut entraîner une retenue sur salaire selon les conditions contractuelles.
              </li>
              <li style={styles.conditionItem}>
                <span style={styles.conditionBullet}>•</span>
                Le coach s'engage à respecter la confidentialité des informations concernant les adhérents.
              </li>
              <li style={styles.conditionItem}>
                <span style={styles.conditionBullet}>•</span>
                La durée minimale d'engagement est de 3 mois, sauf accord contraire des deux parties.
              </li>
              <li style={styles.conditionItem}>
                <span style={styles.conditionBullet}>•</span>
                Le coach doit suivre les formations obligatoires organisées par le club.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Footer avec réseaux sociaux */}
      <div style={styles.footer}>
        <div style={styles.footerContent}>
          {/* Réseaux sociaux */}
          <div style={styles.socialMedia}>
            <div style={styles.socialItem}>
              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.socialLink}
              >
                <Facebook style={styles.socialIcon} />
              </a>
              <div style={styles.socialLabel}>Facebook</div>
            </div>

            <div style={styles.socialItem}>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.socialLink}
              >
                <Instagram style={styles.socialIcon} />
              </a>
              <div style={styles.socialLabel}>Instagram</div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles d'impression */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0 !important;
          }
          
          body {
            margin: 10mm !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          .print-container {
            width: 100% !important;
            min-height: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            font-size: 11px !important;
          }
          
          .print-container > * {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          /* Optimisations pour l'impression */
          .info-card:hover {
            transform: none !important;
            box-shadow: none !important;
          }
          
          .credential-item:hover {
            transform: none !important;
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08) !important;
          }
          
          /* Désactiver les effets hover sur les liens sociaux */
          .social-link:hover {
            transform: none !important;
            background-color: rgba(217, 217, 50, 0.1) !important;
          }
          
          .social-icon:hover {
            transform: none !important;
            color: #D9D932 !important;
          }
          
          /* Conserver les dégradés à l'impression */
          .credentials-card {
            background: linear-gradient(135deg, #FFF8E1 0%, #FFECB3 100%) !important;
            border-color: #D9D932 !important;
          }
          
          .conditions-card {
            background: linear-gradient(135deg, #FFF3E0 0%, #FFECB3 100%) !important;
            border-left-color: #db9a00 !important;
          }
          
          .credential-icon-wrapper {
            background: linear-gradient(135deg, #d6d648ff 0%, #D9D932 100%) !important;
          }
          
          /* Cacher les éléments décoratifs en trop */
          .decorative-circle1,
          .decorative-circle2 {
            opacity: 0.1 !important;
          }
        }
        
        @media screen {
          .print-container {
            box-shadow: 0 10px 50px rgba(0, 0, 0, 0.1);
            border-radius: 8px;
            overflow: hidden;
          }
        }
      `}</style>
    </div>
  );
};

export default CoachFiche;