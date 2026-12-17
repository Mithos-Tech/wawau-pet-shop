import { BestSellersSection } from '@/src/components/home/BestSellersSection';
import { CategoriesSection } from '@/src/components/home/CategoriesSection';
import { FaqSection } from '@/src/components/home/FaqSection';
import { FinalCtaSection } from '@/src/components/home/FinalCtaSection';
import { GroomingBandSection } from '@/src/components/home/GroomingBandSection';
import { HeroSection } from '@/src/components/home/HeroSection';
import { HouseRulesSection } from '@/src/components/home/HouseRulesSection';
import { HowItWorksSection } from '@/src/components/home/HowItWorksSection';
import { JournalSection } from '@/src/components/home/JournalSection';
import { PetProfileSection } from '@/src/components/home/PetProfileSection';
import { RestockReminderSection } from '@/src/components/home/RestockReminderSection';
import { ReviewsMarqueeSection } from '@/src/components/home/ReviewsMarqueeSection';

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesSection />
      <BestSellersSection />
      <GroomingBandSection />
      <HowItWorksSection />
      <PetProfileSection />
      <HouseRulesSection />
      <RestockReminderSection />
      <ReviewsMarqueeSection />
      <JournalSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
