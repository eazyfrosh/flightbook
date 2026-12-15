import { Hero } from "@/components/home/hero";
import { BookingReferenceSearch } from "@/components/home/booking-reference-search";
import { RecentSearches } from "@/components/home/recent-searches";
import { HowItWorks } from "@/components/home/how-it-works";
import { PopularDestinations } from "@/components/home/popular-destinations";
import { WorldRoutesMap } from "@/components/home/world-routes-map";
import { AirlinesSection } from "@/components/home/airlines-section";
import { PromoBanners } from "@/components/home/promo-banners";

export default function Home() {
  return (
    <div className="overflow-hidden">
      <Hero />
      <BookingReferenceSearch />
      <RecentSearches />
      <PopularDestinations />
      <HowItWorks />
      <PromoBanners />
      <WorldRoutesMap />
      <AirlinesSection />
    </div>
  );
}
