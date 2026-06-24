import { Link } from 'react-router-dom';

interface Academy {
    id: number;
    image: string;
    title: string;
    description: string;
    link: string;
}

interface AcademySectionProps {
    academies?: Academy[];
}

const defaultAcademies: Academy[] = [
    {
        id: 1,
        image: '/images/academie/foot.png',
        title: 'Académie Football',
        description: 'Formation complète pour tous les âges avec des entraîneurs qualifiés sur nos terrains synthétiques homologués.',
        link: '/academie/football',
    },
    {
        id: 2,
        image: '/images/academie/basket.png',
        title: 'Académie Basketball',
        description: 'Développez vos compétences sur nos terrains indoor avec nos coachs professionnels.',
        link: '/academie/basketball',
    },
    {
        id: 3,
        image: '/images/academie/padel.png',
        title: 'Académie Padel',
        description: 'Découvrez le sport en pleine expansion avec nos coachs certifiés sur des terrains modernes.',
        link: '/academie/padel',
    },
    {
        id: 4,
        image: '/images/academie/tennis.png',
        title: 'Académie Tennis',
        description: 'Cours individuels et collectifs pour débutants et confirmés sur nos courts professionnels.',
        link: '/academie/tennis',
    },
];

const CourseSection: React.FC<AcademySectionProps> = ({ academies = defaultAcademies }) => {
    return (
        <section className="course-section pt_140 pb_150 bg-color-1">
            <div className="auto-container">
                <div className="sec-title centred mb_55">
                    <span className="sub-title">NOS ACADÉMIES</span>
                    <h2>Formez-vous avec nos experts <br />dans nos académies sportives</h2>
                </div>
                <div className="row clearfix">
                    {academies.map((academy) => (
                        <div key={academy.id} className="col-lg-3 col-md-6 col-sm-12 course-block">
                            <div className="course-block-one">
                                <div className="inner-box">
                                    <div className="image-box">
                                        <figure className="image">
                                            <Link to={academy.link}>
                                                <img src={academy.image} alt={academy.title} />
                                            </Link>
                                        </figure>
                                        <figure className="overlay-image">
                                            <Link to={academy.link}>
                                                <img src={academy.image} alt={academy.title} />
                                            </Link>
                                        </figure>
                                    </div>
                                    <div className="lower-content">
                                        <h3><Link to={academy.link}>{academy.title}</Link></h3>
                                        <p>{academy.description}</p>
                                        <div className="btn-box">
                                            <Link to={academy.link} className="theme-btn btn-two">Plus de détails</Link>
                                        </div>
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

export default CourseSection;
