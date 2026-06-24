// Styles
import '../../styles/home-global.css';
import '../../styles/components/common.css';
import '../../styles/components/sections.css';

import {
    Banner,
    ServiceSection,
    AboutSection,
    CourseSection,
    FunfactSection,
    ChooseusSection,
    EventSection,
    ShopSection,
    FAQSection,
    AppSection,
    CalendarSection,
} from '../../components/sections';

import { useState } from 'react';

const HomePage: React.FC = () => {
    const [currentActivity, setCurrentActivity] = useState("Padel");

    const handleServiceClick = (title: string) => {
        let activity = title;
        if (title === "Fitness & Gym") activity = "Préparation";
        if (title === "Football") activity = "Foot";

        setCurrentActivity(activity);

        // Smooth scroll to planning section
        const element = document.getElementById('planning');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <>
            <div id="home"><Banner /></div>
            <ServiceSection onServiceClick={handleServiceClick} />
            <CalendarSection activeTab={currentActivity} onTabChange={setCurrentActivity} />
            <div id="about"><AboutSection /></div>
            <ShopSection />
            <CourseSection />
            <FunfactSection />
            <ChooseusSection />
            <div id="pricing" ><EventSection /></div>
            <FAQSection />
            <AppSection />
        </>
    );
};

export default HomePage;
