import { Fragment } from "react";
import type { HomeContent, HomeSection } from "@/lib/content";
import type { Category, HeroSlide, Product, StoreSettings, Testimonial } from "@/lib/types";
import AboutStrip from "./AboutStrip";
import CategoriesView from "./CategoriesView";
import ContactSection from "./ContactSection";
import Craft from "./Craft";
import FeaturedView from "./FeaturedView";
import Features from "./Features";
import HeroView from "./HeroView";
import Instagram from "./Instagram";
import LeatherColors from "./LeatherColors";
import Newsletter from "./Newsletter";
import PartnerBanner from "./PartnerBanner";
import Testimonials from "./Testimonials";
import WhyChoose from "./WhyChoose";

export type HomeData = {
  content: HomeContent;
  store: StoreSettings;
  categories: Category[];
  products: Product[];
  slides: HeroSlide[];
  testimonials: Testimonial[];
};

/** The whole home page, in the order and with the sections set in the admin. Also used by the preview. */
export default function HomeView({ content, store, categories, products, slides, testimonials }: HomeData) {
  // The highlights sit inside the hero; without a hero they get their own strip.
  const inHero = slides.length > 0;
  const showFeatures = !content.hidden.includes("features");

  const section = (s: HomeSection) => {
    switch (s) {
      case "features":
        return inHero ? null : <Features items={content.features} />;
      case "categories":
        return <CategoriesView categories={categories} title={content.categories.title} />;
      case "featured":
        return <FeaturedView products={products} content={content.featured} />;
      case "craft":
        return <Craft content={content.craft} />;
      case "colors":
        return <LeatherColors content={content.colors} />;
      case "why":
        return <WhyChoose />;
      case "about":
        return <AboutStrip />;
      case "partner":
        return <PartnerBanner />;
      case "testimonials":
        return testimonials.length ? <Testimonials testimonials={testimonials} title={content.testimonials.title} /> : null;
      case "contact":
        return <ContactSection store={store} content={content.contact} />;
      case "instagram":
        return <Instagram store={store} content={content.instagram} />;
      case "newsletter":
        return <Newsletter title={content.newsletter.title} text={content.newsletter.text} />;
    }
  };

  return (
    <main>
      {inHero && <HeroView slides={slides} features={showFeatures ? content.features : []} />}
      {content.order
        .filter((s) => !content.hidden.includes(s))
        .map((s) => (
          <Fragment key={s}>{section(s)}</Fragment>
        ))}
    </main>
  );
}
