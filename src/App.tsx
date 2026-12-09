/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutAndSkills } from './components/AboutAndSkills';
import { ExperienceAndProjects } from './components/ExperienceAndProjects';
import { ServicesAndExpertise } from './components/ServicesAndExpertise';
import { ProcessToolsEducation } from './components/ProcessToolsEducation';
import { TestimonialsAndContact } from './components/TestimonialsAndContact';

export default function App() {
  const [selectedService, setSelectedService] = useState('');

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#1F0609] text-[#FFF5F5]">
        <Navbar />
        <main>
          {/* 1. Hero */}
          <HeroSection />
          {/* 2. About Me & 3. Skills */}
          <AboutAndSkills />
          {/* 4. Work Experience & 5. Featured Projects */}
          <ExperienceAndProjects />
          {/* 6. Services & 7. WordPress & Elementor Expertise */}
          <ServicesAndExpertise onSelectService={setSelectedService} />
          {/* 8. Development Process, 9. Tools & Technologies & 10. Education */}
          <ProcessToolsEducation />
          {/* 11. Testimonials & 12. Contact */}
          <TestimonialsAndContact preselectedService={selectedService} />
        </main>
      </div>
    </MotionConfig>
  );
}
