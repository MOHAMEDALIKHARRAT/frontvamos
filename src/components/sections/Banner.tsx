import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, EffectFade } from 'swiper/modules';
import { Link } from 'react-router-dom';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';


interface BannerSlide {
    image: string;
    subtitle: string;
    title: string;
    description: string;
    buttonText: string;
    buttonLink: string;
}

interface BannerProps {
    slides?: BannerSlide[];
}

const defaultSlides: BannerSlide[] = [
    {
        image: '/images/slider/1.png',
        subtitle: "Plus qu'un Club, une Famille",
        title: 'Espace de Vie & Détente',
        description: "De l'école de foot pour les plus petits aux séances de fitness pour les aînés, Vamos est un espace intergénérationnel",
        buttonText: 'Se Connecter',
        buttonLink: '/login',
    },
    {
        image: '/images/slider/2.png',
        subtitle: 'Un Accompagnement Sur-Mesure',
        title: 'Stages & Académies',
        description: "Des sessions d'initiation au differents sports pour adultes et enfants, ainsi que des tournois amicaux organisés tout au long de l'année pour tester votre niveau",
        buttonText: 'Se Connecter',
        buttonLink: '/login',
    },
    {
        image: '/images/slider/3.png',
        subtitle: "L'Excellence au Service du Jeu",
        title: 'La passion du collectif',
        description: "Nous organisons régulièrement des journées 'Portes Ouvertes' et des tournois familiaux où parents et enfants peuvent jouer ensemble.",
        buttonText: 'Se Connecter',
        buttonLink: '/login',
    },
];

const Banner: React.FC<BannerProps> = ({ slides = defaultSlides }) => {
    return (
        <section className="banner-section p_relative">

            <Swiper
                modules={[Navigation, Autoplay, EffectFade]}
                navigation
                autoplay={{ delay: 6000 }}
                effect="fade"
                loop
                className="banner-carousel"
            >
                {slides.map((slide, index) => (
                    <SwiperSlide key={index}>
                        <div className="slide-item p_relative">
                            <div
                                className="bg-layer"
                                style={{ backgroundImage: `url(${slide.image})` }}
                            ></div>
                            <div className="auto-container">
                                <div className="content-box">
                                    <span className="upper-text">{slide.subtitle}</span>
                                    <h2>{slide.title}</h2>
                                    <p>{slide.description}</p>
                                    <div className="btn-box">
                                        <Link to={slide.buttonLink} className="theme-btn btn-one">
                                            {slide.buttonText}
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </SwiperSlide>
                ))}
            </Swiper>
        </section>
    );
};

export default Banner;
