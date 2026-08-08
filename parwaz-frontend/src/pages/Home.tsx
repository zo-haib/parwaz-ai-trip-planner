import Hero from "@/components/home/Hero";
import PopularDestinations from "@/components/home/PopularDestinations";
import HowItWorks from "@/components/home/HowItWorks";
import Features from "@/components/home/Features";

export default function Home() {
  return (
    <div>
      <Hero />
      <PopularDestinations />
      <HowItWorks />
      <Features />
    </div>
  );
}
