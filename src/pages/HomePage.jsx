import React from 'react';
import HeroSection from '../components/HeroSection';
import FeatureKV from '../components/FeatureKV';
import FeatureCards from '../components/FeatureCards';
import ProductCarousel from '../components/ProductCarousel';
import { FEATURE_GROUPS } from '../data/samsungData';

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
    </main>
  );
}
