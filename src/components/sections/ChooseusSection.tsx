import { useState, useEffect } from 'react';

const eventImages = [
    '/images/evenements/22.png',
    '/images/evenements/23.png',
    '/images/evenements/24.png',
    '/images/evenements/12.png',
    '/images/evenements/13.png',
    '/images/evenements/14.png',
    '/images/evenements/15.png',
    '/images/evenements/11.png',
];

const EventsSection: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % eventImages.length);
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };

    const goToPrev = () => {
        setCurrentIndex((prev) => (prev - 1 + eventImages.length) % eventImages.length);
    };

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % eventImages.length);
    };

    return (
        <section className="events-section pt_150 pb_140" style={{ background: '#f8f9fa' }}>
            <div className="auto-container">
                <div className="row align-items-center">
                    <div className="col-lg-6 col-md-12 col-sm-12 image-column">
                        <div className="carousel-container" style={{ position: 'relative', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.15)' }}>
                            <div className="carousel-inner" style={{ position: 'relative', height: '500px' }}>
                                {eventImages.map((img, index) => (
                                    <div
                                        key={index}
                                        style={{
                                            position: 'absolute',
                                            inset: 0,
                                            opacity: index === currentIndex ? 1 : 0,
                                            transition: 'opacity 0.5s ease-in-out',
                                        }}
                                    >
                                        <img
                                            src={img}
                                            alt={`Événement ${index + 1}`}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Navigation Arrows */}
                            <button
                                onClick={goToPrev}
                                style={{
                                    position: 'absolute',
                                    left: '15px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'rgba(255,255,255,0.9)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '45px',
                                    height: '45px',
                                    cursor: 'pointer',
                                    fontSize: '20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    zIndex: 10,
                                    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                                }}
                            >
                                ‹
                            </button>
                            <button
                                onClick={goToNext}
                                style={{
                                    position: 'absolute',
                                    right: '15px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'rgba(255,255,255,0.9)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '45px',
                                    height: '45px',
                                    cursor: 'pointer',
                                    fontSize: '20px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    zIndex: 10,
                                    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                                }}
                            >
                                ›
                            </button>

                            {/* Dots Indicator */}
                            <div style={{
                                position: 'absolute',
                                bottom: '15px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                display: 'flex',
                                gap: '8px',
                                zIndex: 10,
                            }}>
                                {eventImages.map((_, index) => (
                                    <button
                                        key={index}
                                        onClick={() => goToSlide(index)}
                                        style={{
                                            width: index === currentIndex ? '24px' : '10px',
                                            height: '10px',
                                            borderRadius: '5px',
                                            border: 'none',
                                            background: index === currentIndex ? '#c6a84b' : 'rgba(255,255,255,0.7)',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease',
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-6 col-md-12 col-sm-12 content-column">
                        <div className="content_block_two">
                            <div className="content-box ml_30">
                                <div className="sec-title mb_30">
                                    <span className="sub-title">Événements & Compétitions</span>
                                    <h2>Vivez des moments sportifs inoubliables</h2>
                                </div>
                                <div className="text-box mb_30">
                                    <p>
                                        Vamos organise régulièrement des événements sportifs, des tournois et des compétitions
                                        pour tous les niveaux. Rejoignez notre communauté et participez à des moments
                                        de partage et de convivialité.
                                    </p>
                                </div>
                                <ul className="list-style-one mb_30">
                                    <li>✓ Tournois inter-académies toute l'année</li>
                                    <li>✓ Compétitions régionales et nationales</li>
                                    <li>✓ Stages intensifs pendant les vacances</li>
                                    <li>✓ Journées portes ouvertes</li>
                                    <li>✓ Événements spéciaux et célébrations</li>
                                </ul>
                                <a href="/#contact" className="theme-btn btn-one">Nous Contacter</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EventsSection;
