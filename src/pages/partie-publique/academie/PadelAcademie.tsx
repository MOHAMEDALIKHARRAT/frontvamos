import '../../../styles/home-global.css';

const PadelAcademie = () => {
    return (
        <div className="academie-page" style={{ paddingTop: '120px' }}>
            <section className="page-title" style={{
                backgroundImage: 'url(/images/academie/padel.png)',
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
                    <h1 style={{ color: '#fff', fontSize: '48px', marginBottom: '20px' }}>Académie Padel</h1>
                    <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '18px' }}>Le sport en pleine expansion</p>
                </div>
            </section>

            <section className="academie-content pt_100 pb_100">
                <div className="auto-container">
                    <div className="row clearfix">
                        <div className="col-lg-6">
                            <div className="sec-title mb_30">
                                <span className="sub-title">Notre Programme</span>
                                <h2>Maîtrisez le Padel</h2>
                            </div>
                            <p>
                                Découvrez le padel, le sport de raquette qui combine le meilleur du tennis
                                et du squash. Notre académie vous propose des cours adaptés à tous les niveaux
                                dans une ambiance conviviale et dynamique.
                            </p>
                            <ul className="list-style-one mb_30">
                                <li>✓ Terrains de padel modernes</li>
                                <li>✓ Coachs certifiés FFT</li>
                                <li>✓ Cours individuels et collectifs</li>
                                <li>✓ Tournois amateurs réguliers</li>
                                <li>✓ Location de raquettes disponible</li>
                            </ul>
                        </div>
                        <div className="col-lg-6">
                            <img
                                src="/images/academie/padel.png"
                                alt="Académie Padel"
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

export default PadelAcademie;
