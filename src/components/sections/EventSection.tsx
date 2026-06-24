interface Pack {
    name: string;
    price: string;
    description: string;
    features: string[];
    highlight?: boolean;
}

const flexiblePacks: Pack[] = [
    {
        name: 'Pack UNO',
        price: '180 DT',
        description: "L'essentiel pour débuter",
        features: ['Valable pour une activité trimestrielle'],
    },
    {
        name: 'Pack DUO',
        price: '340 DT',
        description: 'Idéal pour varier les plaisirs ou partager',
        features: [
            'Deux activités trimestrielles',
            'Ou une activité pour chaque membre de la famille',
            'Ou une activité semestrielle unique',
        ],
        highlight: true,
    },
    {
        name: 'Pack TRIO',
        price: '490 DT',
        description: 'La solution complète',
        features: [
            'Trois activités par trimestre',
            'Ou trois membres de la famille par trimestre',
            'Ou trois trimestres d\'une seule activité',
        ],
    },
];

const annualPacks: Pack[] = [
    {
        name: 'Pack ANNUEL',
        price: '600 DT',
        description: 'Pour une assiduité maximale',
        features: [
            'Une activité annuelle complète',
            'Ou deux activités semestrielles',
        ],
    },
    {
        name: 'Pack DUO ANNUEL',
        price: '1000 DT',
        description: 'La meilleure offre pour les binômes',
        features: [
            'Deux activités annuelles individuelles',
            'Ou une activité annuelle pour deux membres d\'une même famille',
        ],
        highlight: true,
    },
];

const excellencePack: Pack = {
    name: 'Pack P.PHYSIQUE',
    price: '500 DT',
    description: 'Un programme de transformation complet',
    features: [
        '12 séances de coaching individuel',
        'Suivi médical personnalisé',
        'Suivi nutritionnel personnalisé',
    ],
};

const PackCard = ({ pack }: { pack: Pack }) => (
    <div
        style={{
            background: pack.highlight ? 'linear-gradient(135deg, #c6a84b 0%, #a08839 100%)' : '#fff',
            borderRadius: '15px',
            padding: '30px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        }}
        className="pack-card"
    >
        <h4 style={{
            color: pack.highlight ? '#fff' : '#141417',
            fontSize: '22px',
            marginBottom: '10px',
            fontWeight: '600'
        }}>
            {pack.name}
        </h4>
        <div style={{
            fontSize: '32px',
            fontWeight: 'bold',
            color: pack.highlight ? '#fff' : '#c6a84b',
            marginBottom: '15px'
        }}>
            {pack.price}
        </div>
        <p style={{
            color: pack.highlight ? 'rgba(255,255,255,0.9)' : '#6b6b6b',
            marginBottom: '20px',
            fontSize: '15px'
        }}>
            {pack.description}
        </p>
        <ul style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            flex: 1
        }}>
            {pack.features.map((feature, index) => (
                <li
                    key={index}
                    style={{
                        padding: '8px 0',
                        color: pack.highlight ? 'rgba(255,255,255,0.9)' : '#6b6b6b',
                        fontSize: '14px',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '10px'
                    }}
                >
                    <span style={{ color: pack.highlight ? '#fff' : '#c6a84b' }}>✓</span>
                    {feature}
                </li>
            ))}
        </ul>
    </div>
);

const PacksSection: React.FC = () => {
    return (
        <section className="packs-section pt_100 pb_100" id="pricing" style={{ background: '#f8f9fa' }}>
            <div className="auto-container">
                <div className="sec-title centred mb_55">
                    <span className="sub-title">Nos Packs & Abonnements</span>
                    <h2>Choisissez la formule qui correspond <br />à vos objectifs</h2>
                    <p style={{ maxWidth: '700px', margin: '20px auto 0', color: '#6b6b6b' }}>
                        Profitez de nos installations de pointe à des tarifs préférentiels
                    </p>
                </div>

                {/* Formules Flexibles */}
                <div style={{ marginBottom: '60px' }}>
                    <h3 style={{ textAlign: 'center', marginBottom: '30px', color: '#141417' }}>
                        Formules Flexibles
                    </h3>
                    <div className="row clearfix">
                        {flexiblePacks.map((pack, index) => (
                            <div key={index} className="col-lg-4 col-md-6 col-sm-12" style={{ marginBottom: '30px' }}>
                                <PackCard pack={pack} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Formules Longue Durée */}
                <div style={{ marginBottom: '60px' }}>
                    <h3 style={{ textAlign: 'center', marginBottom: '30px', color: '#141417' }}>
                        Formules Longue Durée
                    </h3>
                    <div className="row clearfix" style={{ justifyContent: 'center' }}>
                        {annualPacks.map((pack, index) => (
                            <div key={index} className="col-lg-4 col-md-6 col-sm-12" style={{ marginBottom: '30px' }}>
                                <PackCard pack={pack} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Formule Excellence */}
                <div>
                    <h3 style={{ textAlign: 'center', marginBottom: '30px', color: '#141417' }}>
                        Formule Excellence
                    </h3>
                    <div className="row clearfix" style={{ justifyContent: 'center' }}>
                        <div className="col-lg-4 col-md-6 col-sm-12" style={{ marginBottom: '30px' }}>
                            <PackCard pack={excellencePack} />
                        </div>
                    </div>
                </div>

                <div style={{ textAlign: 'center', marginTop: '40px' }}>
                    <a href="/#contact" className="theme-btn btn-one">Nous Contacter</a>
                </div>
            </div>

            <style>{`
                .pack-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 15px 40px rgba(0,0,0,0.15) !important;
                }
            `}</style>
        </section>
    );
};

export default PacksSection;
