import { Link } from 'react-router-dom';
import '../../styles/components/footer.css';

interface FooterProps {
    variant?: 'default' | 'dark';
}

const Footer: React.FC<FooterProps> = ({ variant = 'default' }) => {
    return (
        <>
            {/* Google Maps - Pleine largeur */}
            <div style={{ width: '100%', height: '350px' }}>
                <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3279.5!2d10.7!3d34.75!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMzTCsDQ1JzAwLjAiTiAxMMKwNDInMDAuMCJF!5e0!3m2!1sfr!2stn!4v1234567890"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Vamos Sport Complex Location"
                ></iframe>
            </div>

            <footer id="contact" className={`main-footer ${variant === 'dark' ? 'dark-footer' : ''}`}>
                <div className="auto-container">
                    <div className="widget-section pt_50 pb_50">
                        <div className="row clearfix">
                            <div className="col-lg-2 col-md-6 col-sm-12 footer-column">
                                <div className="links-widget footer-widget">
                                    <figure className="footer-logo mb-4">
                                        <Link to="/"><img src="/logo.png" alt="Vamos" /></Link>
                                    </figure>
                                </div>
                            </div>

                            <div className="col-lg-3 col-md-6 col-sm-12 footer-column">
                                <div className="about-widget footer-widget">
                                    <div className="widget-title">
                                        <h3>À Propos</h3>
                                    </div>
                                    <div className="widget-content">
                                        <p>Vamos est votre destination privilégiée pour le sport et la détente à Sfax.</p>
                                        <ul className="social-links mt-3">
                                            <li><a href="https://www.facebook.com/profile.php?id=61567060381941" target="_blank" rel="noopener noreferrer"><i className="fab fa-facebook-f"></i></a></li>
                                            <li><a href="https://www.instagram.com/vamos.sport/" target="_blank" rel="noopener noreferrer"><i className="fab fa-instagram"></i></a></li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-4 col-md-6 col-sm-12 footer-column">
                                <div className="schedule-widget footer-widget">
                                    <div className="widget-title">
                                        <h3>Heures d'ouverture</h3>
                                    </div>
                                    <div className="widget-content">
                                        <ul className="schedule-list clearfix">
                                            <li>Lun - Ven: 8:00 - 22:00</li>
                                            <li>Sam - Dim: 8:00 - 23:00</li>
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="col-lg-3 col-md-6 col-sm-12 footer-column">
                                <div className="contact-widget footer-widget">
                                    <div className="widget-title">
                                        <h3>Contact</h3>
                                    </div>
                                    <div className="widget-content">
                                        <ul className="info-list clearfix">
                                            <li>📍 Route de Teniour km 8, Sfax</li>
                                            <li>📧 <a href="mailto:contact@vamossport.net">contact@vamossport.net</a></li>
                                            <li>📞 <a href="tel:+21698510150">+216 98 510 150</a></li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom centred" style={{ padding: '15px 0' }}>
                    <div className="copyright">
                        <p>© 2025 <Link to="/">Vamos</Link> - Tous droits réservés.</p>
                    </div>
                </div>
            </footer>
        </>
    );
};

export default Footer;

