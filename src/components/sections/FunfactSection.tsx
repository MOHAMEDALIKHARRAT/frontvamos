import { useInView } from 'react-intersection-observer';
import CountUp from 'react-countup';

interface Stat {
    icon: string;
    count: number;
    suffix: string;
    label: string;
}

interface FunfactSectionProps {
    stats?: Stat[];
}

const defaultStats: Stat[] = [
    { icon: '⚽', count: 1, suffix: '', label: 'Terrain de Foot' },
    { icon: '🎾', count: 2, suffix: '', label: 'Courts de Padel' },
    { icon: '🎾', count: 1, suffix: '', label: 'Courts de Tennis' },
    { icon: '🏀', count: 1, suffix: '', label: 'Terrain de Basket' },
    { icon: '🏋 ️', count: 2, suffix: '', label: 'Salles de sports collectifs' },
];

const FunfactSection: React.FC<FunfactSectionProps> = ({ stats = defaultStats }) => {
    const { ref, inView } = useInView({
        threshold: 0.3,
        triggerOnce: true,
    });

    return (
        <section className="funfact-section pt_80 pb_50 bg-color-2" ref={ref}>
            <div className="auto-container">
                <div className="inner-container clearfix">
                    {stats.map((stat, index) => (
                        <div key={index} className="funfact-block-one">
                            <div className="inner-box">
                                <div className="icon-box">{stat.icon}</div>
                                <div className="count-outer">
                                    {inView ? (
                                        <CountUp end={stat.count} duration={2.5} />
                                    ) : (
                                        '00'
                                    )}
                                    <span className="symble">{stat.suffix}</span>
                                </div>
                                <h4>{stat.label}</h4>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default FunfactSection;
