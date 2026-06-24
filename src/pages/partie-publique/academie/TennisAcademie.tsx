import '../../../styles/home-global.css';

const TennisAcademie = () => {
    return (
        <div className="academie-page" style={{ paddingTop: '120px' }}>
            <section className="page-title" style={{
                backgroundImage: 'url(/images/academie/tennis.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                minHeight: '400px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative'
            }}>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to bottom, rgba(0,0,0,0.6), rgba(0,0,0,0.8))'
                }}></div>
                <div className="auto-container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
                    <h1 style={{ color: '#fff', fontSize: '48px', marginBottom: '20px' }}>Académie Tennis</h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '18px' }}>L'excellence du tennis à Sfax</p>
                </div>
            </section>

            <section className="academie-content pt_100 pb_100">
                <div className="auto-container">
                    <div className="row clearfix">
                        <div className="col-lg-6">
                            <div className="sec-title mb_30">
                                <span className="sub-title">Notre Programme</span>
                                <h2>Perfectionnez votre jeu</h2>
                            </div>
                            <p>
                                Notre académie de tennis offre une formation de qualité pour tous les âges
                                et tous les niveaux. Que vous soyez débutant ou joueur confirmé, nos coachs
                                professionnels vous aideront à atteindre vos objectifs.
                            </p>
                            <ul className="list-style-one mb_30">
                                <li>✓ Courts en terre battue et dur</li>
                                <li>✓ Entraîneurs diplômés d'État</li>
                                <li>✓ Cours individuels et collectifs</li>
                                <li>✓ Préparation aux compétitions</li>
                                <li>✓ Stages intensifs toute l'année</li>
                            </ul>
                        </div>
                        <div className="col-lg-6">
                            <img
                                src="/images/academie/tennis.png"
                                alt="Académie Tennis"
                                style={{
                                    width: '100%',
                                    borderRadius: '15px',
                                    boxShadow: '0 20px 50px rgba(0,0,0,0.15)'
                                }}
                            />
                        </div>
                    </div>

                    <div className="pricing-info mt_60" style={{ textAlign: 'center' }}>
                        <h3>Tarifs et Inscriptions</h3>
                        <p>Pour plus d'informations sur les tarifs et les inscriptions, contactez-nous.</p>
                        <a href="/#contact" className="theme-btn btn-one">Nous Contacter</a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default TennisAcademie;
