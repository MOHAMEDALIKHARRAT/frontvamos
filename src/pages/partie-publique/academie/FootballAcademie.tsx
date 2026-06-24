import '../../../styles/home-global.css';

const FootballAcademie = () => {
    return (
        <div className="academie-page" style={{ paddingTop: '120px' }}>
            <section className="page-title" style={{
                backgroundImage: 'url(/images/academie/foot.png)',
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
                    <h1 style={{ color: '#fff', fontSize: '48px', marginBottom: '20px' }}>Académie Football</h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '18px' }}>Formation complète pour tous les âges</p>
                </div>
            </section>

            <section className="academie-content pt_100 pb_100">
                <div className="auto-container">
                    <div className="row clearfix">
                        <div className="col-lg-6">
                            <div className="sec-title mb_30">
                                <span className="sub-title">Notre Programme</span>
                                <h2>Devenez un joueur d'exception</h2>
                            </div>
                            <p>
                                Notre académie de football offre une formation complète pour les joueurs de tous niveaux,
                                des débutants aux compétiteurs confirmés. Nos entraîneurs qualifiés vous accompagnent
                                dans votre progression technique et tactique.
                            </p>
                            <ul className="list-style-one mb_30">
                                <li>✓ Terrains synthétiques homologués</li>
                                <li>✓ Entraîneurs diplômés d'État</li>
                                <li>✓ Groupes par niveau et âge</li>
                                <li>✓ Compétitions inter-académies</li>
                                <li>✓ Stages intensifs pendant les vacances</li>
                            </ul>
                        </div>
                        <div className="col-lg-6">
                            <img
                                src="/images/academie/foot.png"
                                alt="Académie Football"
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

export default FootballAcademie;
