import React from 'react';
import HeroSection from '../components/HeroSection';
import FeatureKV from '../components/FeatureKV';
import FeatureCards from '../components/FeatureCards';
import ProductCarousel from '../components/ProductCarousel';
import { FEATURE_GROUPS, DISCLAIMERS } from '../data/samsungData';

export default function HomePage() {
  return (
    <main id="content" role="main">
      <h1 className="sr-only">Samsung Pakistan | Mobile | TV | Monitors</h1>

      <HeroSection />

      {FEATURE_GROUPS.map((group) => (
        <React.Fragment key={group.id}>
          <FeatureKV data={group.kv} />
          <FeatureCards category={group.id} cards={group.cards} />
        </React.Fragment>
      ))}

      <ProductCarousel />

      <section className="text-editor bg-light-gray" aria-label="Disclaimers">
        <div className="text-editor__inner">
          {DISCLAIMERS.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </section>
    </main>
  );
}
