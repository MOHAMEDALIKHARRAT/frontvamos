import { Link } from 'react-router-dom';

interface CTASectionProps {
    variant?: 'default' | 'centered';
    subtitle?: string;
    title?: string;
    primaryButton?: { text: string; link: string };
    secondaryButton?: { text: string; link: string };
    showImage?: boolean;
}

const CTASection: React.FC<CTASectionProps> = ({
    variant = 'default',
    subtitle = 'Nos Installations',
    title = 'Faites passer votre jeu au niveau supérieur.',
    primaryButton = { text: 'Devenir membre', link: '/signup' },
    secondaryButton = { text: 'Contactez-nous', link: '/contact' },
    showImage = true,
}) => {
    return (
        <section className={`cta-section bg-color-2 pt_140 pb_150 ${variant === 'centered' ? 'alternat-2 centred' : ''}`}>
            <div
                className="pattern-layer"
                style={{ backgroundImage: 'url(/assets/images/shape/shape-2.png)' }}
            ></div>
            {showImage && variant === 'default' && (
                <figure className="image-layer p_absolute r_200 b_0">
                    <img src="/assets/images/resource/cta-1.png" alt="Vamos Joueur" />
                </figure>
            )}
            <div className="auto-container">
                <div className="content-box">
                    <div className="sec-title light mb_40">
                        <span className="sub-title">{subtitle}</span>
                        <h2>{title}</h2>
                    </div>
                    <div className="btn-box">
                        <Link to={primaryButton.link} className="theme-btn btn-one">
                            {primaryButton.text}
                        </Link>
                        <Link to={secondaryButton.link} className="theme-btn btn-two">
                            {secondaryButton.text}
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CTASection;
