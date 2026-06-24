import React from 'react';

const AppSection: React.FC = () => {
    return (
        <section className="app-section pt_150 pb_150 bg-color-2">
            <div className="auto-container">
                <div className="row align-items-center">
                    <div className="col-lg-6 col-md-12 col-sm-12 content-column">
                        <div className="content_block_five">
                            <div className="content-box mr_70">
                                <div className="sec-title light mb_30">
                                    <span className="sub-title">L'Application Mobile Vamos</span>
                                    <h2>Votre complexe sportif <br />au creux de la main</h2>
                                </div>
                                <div className="text-box mb_40">
                                    <p>Profitez d'une expérience fluide et intuitive avec notre application mobile. Gérez vos activités sportives où que vous soyez.</p>
                                    <ul className="list-style-one clearfix">
                                        <li><i className="fas fa-check-circle"></i> Réservez vos terrains en 3 clics</li>
                                        <li><i className="fas fa-check-circle"></i> Suivez vos scores et performances</li>
                                        <li><i className="fas fa-check-circle"></i> Recevez des offres exclusives</li>
                                        <li><i className="fas fa-check-circle"></i> Restez informé des tournois</li>
                                    </ul>
                                </div>
                                <div className="btn-box" style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
                                    <a href="#" style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        background: '#000',
                                        color: '#fff',
                                        padding: '12px 25px',
                                        borderRadius: '10px',
                                        textDecoration: 'none',
                                        transition: 'all 0.3s ease',
                                    }}>
                                        <i className="fab fa-apple" style={{ fontSize: '28px' }}></i>
                                        <div style={{ textAlign: 'left' }}>
                                            <span style={{ fontSize: '11px', display: 'block', opacity: 0.8 }}>Télécharger sur</span>
                                            <strong style={{ fontSize: '16px' }}>App Store</strong>
                                        </div>
                                    </a>
                                    <a href="#" style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        background: '#000',
                                        color: '#fff',
                                        padding: '12px 25px',
                                        borderRadius: '10px',
                                        textDecoration: 'none',
                                        transition: 'all 0.3s ease',
                                    }}>
                                        <i className="fab fa-google-play" style={{ fontSize: '24px' }}></i>
                                        <div style={{ textAlign: 'left' }}>
                                            <span style={{ fontSize: '11px', display: 'block', opacity: 0.8 }}>Disponible sur</span>
                                            <strong style={{ fontSize: '16px' }}>Google Play</strong>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-6 col-md-12 col-sm-12 image-column">
                        <div className="image-box ml_30">
                            <figure className="image animate-fadeInUp">
                                <img src="/assets/images/resource/app_mockup.png" alt="Vamos App Mockup" />
                            </figure>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AppSection;
