import { useState } from 'react';

interface FAQItem {
    id: number;
    question: string;
    answer: string;
}

interface FAQSectionProps {
    faqs?: FAQItem[];
    showImage?: boolean;
}

const defaultFAQs: FAQItem[] = [
    {
        id: 1,
        question: 'Comment m\'inscrire aux académies Vamos ?',
        answer: 'L\'inscription se fait directement sur place à notre accueil ou par téléphone. Vous pouvez choisir parmi nos différentes formules (Pack UNO, DUO, TRIO, Annuel) selon vos besoins. Notre équipe vous accompagne pour trouver la formule adaptée à vos objectifs.',
    },
    {
        id: 2,
        question: 'Quels sont les horaires d\'ouverture ?',
        answer: 'Le complexe Vamos est ouvert du lundi au samedi de 8h00 à 22h00, et le dimanche de 9h00 à 18h00. Les cours collectifs et les séances d\'académie suivent un planning spécifique disponible à l\'accueil.',
    },
    {
        id: 3,
        question: 'Proposez-vous des cours pour débutants ?',
        answer: 'Absolument ! Toutes nos académies (Football, Tennis, Padel, Basketball) accueillent les débutants de tous âges. Nos coachs diplômés adaptent leurs programmes selon votre niveau pour une progression optimale.',
    },
    {
        id: 4,
        question: 'Peut-on réserver un terrain pour un usage privé ?',
        answer: 'Oui, nos terrains sont disponibles à la location pour des matchs entre amis, des événements privés ou des entraînements personnels. Contactez-nous pour connaître les disponibilités et les tarifs.',
    },
    {
        id: 5,
        question: 'Y a-t-il un parking disponible ?',
        answer: 'Oui, le complexe Vamos dispose d\'un grand parking gratuit pour tous les visiteurs et membres. Des places sont réservées pour les personnes à mobilité réduite.',
    },
];

const FAQSection: React.FC<FAQSectionProps> = ({ faqs = defaultFAQs, showImage = false }) => {
    const [activeId, setActiveId] = useState<number | null>(1);

    const toggleAccordion = (id: number) => {
        setActiveId(activeId === id ? null : id);
    };

    return (
        <section className="faq-section pt_100 pb_100" id="faq">
            <div className="auto-container">
                <div className="row clearfix">
                    <div className="col-lg-12 col-md-12 col-sm-12 content-column">
                        <div className="content_block_three">
                            <div className="content-box">
                                <div className="sec-title centred mb_40">
                                    <span className="sub-title">FAQ</span>
                                    <h2>Questions Fréquentes</h2>
                                    <p style={{ maxWidth: '600px', margin: '15px auto 0', color: '#6b6b6b' }}>Retrouvez les réponses aux questions les plus posées par nos membres.</p>
                                </div>
                                <ul className="accordion-box">
                                    {faqs.map((faq) => (
                                        <li key={faq.id} className={`accordion block ${activeId === faq.id ? 'active-block' : ''}`}>
                                            <div
                                                className={`acc-btn ${activeId === faq.id ? 'active' : ''}`}
                                                onClick={() => toggleAccordion(faq.id)}
                                            >
                                                <h3>{faq.question}</h3>
                                                <div className="icon-box">
                                                    <i className="icon-20">{activeId === faq.id ? '−' : '+'}</i>
                                                </div>
                                            </div>
                                            <div className={`acc-content ${activeId === faq.id ? 'current' : ''}`}>
                                                <div className="text">
                                                    <p>{faq.answer}</p>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                    {showImage && (
                        <div className="col-lg-6 col-md-12 col-sm-12 image-column">
                            <div className="image_block_two">
                                <div className="image-box ml_30 pl_110">
                                    <figure className="image image-hov-two">
                                        <img src="/assets/images/resource/faq-1.jpg" alt="FAQ" />
                                    </figure>
                                    <div className="award-box">
                                        <div className="icon-box">
                                            <img src="/assets/images/icons/award-1.png" alt="Award" />
                                        </div>
                                        <h4>The Exclusive Offers</h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default FAQSection;
