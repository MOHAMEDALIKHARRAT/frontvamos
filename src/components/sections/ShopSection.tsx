interface CoursCollectif {
    id: number;
    title: string;
    description: string;
    icon: string;
    color: string;
}

const coursCollectifs: CoursCollectif[] = [
    { id: 1, title: 'Gymnastique', description: 'Souplesse et force pour tous niveaux', icon: '🤸', color: '#e74c3c' },
    { id: 2, title: 'Pilates', description: 'Renforcement profond et posture', icon: '🧘', color: '#9b59b6' },
    { id: 3, title: 'Zumba', description: 'Cardio rythmé et dynamique', icon: '💃', color: '#f39c12' },
    { id: 4, title: 'Kick Boxing', description: 'Cardio et coordination', icon: '🥊', color: '#e67e22' },
];

const CoursCollectifsSection: React.FC = () => {
    return (
        <section className="cours-collectifs-section pt_80 pb_80" style={{ background: '#fff' }}>
            <div className="auto-container">
                <div className="row align-items-center">
                    {/* Contenu */}
                    <div className="col-lg-12 col-md-12 col-sm-12">
                        <div>
                            <div className="sec-title mb_25">
                                <span className="sub-title">Cours Collectifs & Coaching</span>
                                <h2>Entraînez-vous en groupe ou en privé</h2>
                            </div>

                            {/* Grille des cours - compacte */}
                            <div className="row">
                                {coursCollectifs.map((cours) => (
                                    <div key={cours.id} className="col-lg-6 col-md-6" style={{ marginBottom: '15px' }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            padding: '15px',
                                            background: '#f8f9fa',
                                            borderRadius: '10px',
                                        }} className="cours-item">
                                            <div style={{
                                                width: '40px',
                                                height: '40px',
                                                background: cours.color,
                                                borderRadius: '10px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '20px',
                                                flexShrink: 0,
                                            }}>
                                                {cours.icon}
                                            </div>
                                            <div>
                                                <h4 style={{ fontSize: '16px', marginBottom: '4px', color: '#141417' }}>{cours.title}</h4>
                                                <p style={{ fontSize: '13px', color: '#6b6b6b', margin: 0 }}>{cours.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Coaching Privé - compact */}
                            <div style={{
                                marginTop: '20px',
                                padding: '18px 20px',
                                background: 'linear-gradient(135deg, #c6a84b 0%, #a08839 100%)',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '15px',
                            }}>
                                <div style={{
                                    width: '45px',
                                    height: '45px',
                                    background: 'rgba(255,255,255,0.2)',
                                    borderRadius: '50%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '22px',
                                    flexShrink: 0,
                                }}>
                                    💪
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h4 style={{ color: '#fff', marginBottom: '4px', fontSize: '17px' }}>Coaching Privé</h4>
                                    <p style={{ color: 'rgba(255,255,255,0.9)', margin: 0, fontSize: '13px' }}>
                                        Renforcement musculaire, perte de poids, préparation physique personnalisée
                                    </p>
                                </div>
                                <a href="/#contact" style={{
                                    background: '#fff',
                                    color: '#c6a84b',
                                    padding: '10px 20px',
                                    borderRadius: '20px',
                                    fontWeight: '600',
                                    textDecoration: 'none',
                                    fontSize: '14px',
                                    whiteSpace: 'nowrap',
                                }}>
                                    Réserver
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .cours-item:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(0,0,0,0.08);
                }
            `}</style>
        </section>
    );
};

export default CoursCollectifsSection;
