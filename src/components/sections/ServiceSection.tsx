import { Link } from 'react-router-dom';

interface Service {
    id: number;
    image: string;
    title: string;
    description: string;
    link: string;
}

interface ServiceSectionProps {
    services?: Service[];
    onServiceClick?: (title: string) => void;
}

const defaultServices: Service[] = [
    {
        id: 1,
        image: '/images/activités/tennis.png',
        title: 'Tennis',
        description: 'Courts de tennis professionnels pour tous les niveaux.',
        link: '/courses',
    },
    {
        id: 2,
        image: '/images/activités/padel.png',
        title: 'Padel',
        description: 'Découvrez le sport en pleine expansion sur nos terrains.',
        link: '/courses',
    },
    {
        id: 3,
        image: '/images/activités/foot.png',
        title: 'Football',
        description: 'Terrains synthétiques homologués pour vos matchs.',
        link: '/courses',
    },
    {
        id: 4,
        image: '/images/activités/gym.png',
        title: 'Fitness & Gym',
        description: 'Équipements modernes pour votre remise en forme.',
        link: '/pricing',
    },
];

const ServiceSection: React.FC<ServiceSectionProps> = ({ services = defaultServices, onServiceClick }) => {
    return (
        <section className="service-section centred pt_95 pb_100">
            <div className="auto-container">
                <div className="sec-title centred mb_55">
                    <span className="sub-title">Activités Principales</span>
                    <h2> Une expérience sportive complète </h2>
                </div>
                <div className="row clearfix">
                    {services.map((service, index) => (
                        <div key={service.id} className="col-lg-3 col-md-6 col-sm-12 service-block">
                            <div
                                className="service-block-one animate-fadeInUp"
                                style={{ animationDelay: `${index * 200}ms` }}
                            >
                                <div className="inner-box">
                                    <div className="image-box">
                                        <figure className="image">
                                            <img src={service.image} alt={service.title} />
                                        </figure>
                                    </div>
                                    <div className="lower-content">
                                        <h3>
                                            <a
                                                href="#planning"
                                                onClick={(e) => {
                                                    if (onServiceClick) {
                                                        e.preventDefault();
                                                        onServiceClick(service.title);
                                                    }
                                                }}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                {service.title}
                                            </a>
                                        </h3>
                                        <p>{service.description}</p>
                                        {/* <div className="link">
                                            <Link to={service.link}><i className="icon-7">→</i></Link>
                                        </div> */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default ServiceSection;
