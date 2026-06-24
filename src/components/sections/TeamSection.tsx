import { Link } from 'react-router-dom';

interface TeamMember {
    id: number;
    image: string;
    name: string;
    designation: string;
    social: {
        facebook?: string;
        twitter?: string;
        instagram?: string;
        linkedin?: string;
    };
}

interface TeamSectionProps {
    members?: TeamMember[];
}

const defaultMembers: TeamMember[] = [
    {
        id: 1,
        image: '/assets/images/team/team-1.jpg',
        name: 'Robert Fox',
        designation: 'Coach Principal Foot',
        social: { facebook: '#', twitter: '#', instagram: '#', linkedin: '#' },
    },
    {
        id: 2,
        image: '/assets/images/team/team-2.jpg',
        name: 'Jessica Miller',
        designation: 'Coach Principal Tennis',
        social: { facebook: '#', twitter: '#', instagram: '#', linkedin: '#' },
    },
    {
        id: 3,
        image: '/assets/images/team/team-3.jpg',
        name: 'David Johnson',
        designation: 'Coach Principal Padel',
        social: { facebook: '#', twitter: '#', instagram: '#', linkedin: '#' },
    },
    {
        id: 4,
        image: '/assets/images/team/team-4.jpg',
        name: 'Sarah Williams',
        designation: 'Coach Principal Fitness',
        social: { facebook: '#', twitter: '#', instagram: '#', linkedin: '#' },
    },
];

const TeamSection: React.FC<TeamSectionProps> = ({ members = defaultMembers }) => {
    return (
        <section className="team-section pt_140 pb_120">
            <div className="auto-container">
                <div className="sec-title centred mb_55">
                    <span className="sub-title">NOS Instructeurs</span>
                    <h2>Nous mettons à votre disposition des experts <br />pour vous accompagner</h2>
                </div>
                <div className="row clearfix">
                    {members.map((member) => (
                        <div key={member.id} className="col-lg-3 col-md-6 col-sm-12 team-block">
                            <div className="team-block-one">
                                <div className="inner-box">
                                    <figure className="image-box">
                                        <img src={member.image} alt={member.name} />
                                    </figure>
                                    <div className="lower-content">
                                        <h3><Link to="/about">{member.name}</Link></h3>
                                        <span className="designation">{member.designation}</span>
                                        <ul className="social-links clearfix">
                                            {member.social.facebook && (
                                                <li><a href={member.social.facebook}><i className="fab fa-facebook-f">f</i></a></li>
                                            )}
                                            {member.social.twitter && (
                                                <li><a href={member.social.twitter}><i className="fab fa-twitter">𝕏</i></a></li>
                                            )}
                                            {member.social.instagram && (
                                                <li><a href={member.social.instagram}><i className="fab fa-instagram">ig</i></a></li>
                                            )}
                                            {member.social.linkedin && (
                                                <li><a href={member.social.linkedin}><i className="fab fa-linkedin-in">in</i></a></li>
                                            )}
                                        </ul>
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

export default TeamSection;
