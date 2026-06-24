import { Link } from 'react-router-dom';

const AboutSection: React.FC = () => {
    return (
        <section className="about-section pt_100 pb_140">
            <div className="auto-container">
                <div className="row clearfix">
                    <div className="col-lg-6 col-md-12 col-sm-12 image-column">
                        <div className="image_block_one">
                            <div className="image-box" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                <figure className="image image-1" style={{ borderRadius: '15px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.15)', width: '100%' }}>
                                    <img src="/images/home/vamos-entre.png" alt="Vamos Sport Complex" style={{ width: '100%', height: 'auto', maxHeight: '500px', objectFit: 'cover' }} />
                                </figure>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-6 col-md-12 col-sm-12 content-column">
                        <div className="content_block_one">
                            <div className="content-box ml_30 pt_15">
                                <div className="sec-title mb_30">
                                    <span className="sub-title">À Propos de Vamos</span>
                                    <h2>Une expérience sportive d'exception à Sfax</h2>
                                </div>
                                <div className="text-box mb_30">
                                    <p>
                                        Venez découvrir un complexe moderne alliant sport, détente et convivialité.
                                        Vamos est conçu pour offrir le meilleur à chaque membre de la famille.
                                    </p>
                                </div>
                                <ul className="list-style-one">
                                    <li><i className="fas fa-check-circle"></i> Terrains de Qualité Pro</li>
                                    <li><i className="fas fa-check-circle"></i> Coaching Personnalisé</li>
                                    <li><i className="fas fa-check-circle"></i> Installations Modernes</li>
                                    <li><i className="fas fa-check-circle"></i>Buvette & Espace Détente</li>
                                    <li><i className="fas fa-check-circle"></i> Équipements de Sport</li>

                                </ul>
                                {/* <div className="btn-box">
                                    <Link to="/about" className="theme-btn btn-one">En Savoir Plus</Link>
                                </div> */}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default AboutSection;
