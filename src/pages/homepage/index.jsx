import {useLanguage,arabicLabels} from "../../explore/Language";
import {Explorer} from "../../explore/Explore";
import Gallery from "../../explore/Gallery";
import {Upcoming} from "../../events/Upcoming";
import { Link } from "react-router-dom";
import { HandHeart, ArrowUpRight } from "lucide-react";
import React from "react";
import Header from "../../components/ui/Header";
import HeroSection from "./components/HeroSection";
import InstagramFeed from "./components/InstagramFeed";
import { Featured } from "../../maroc/Morocco";
import VolunteerSpotlight from "./components/VolunteerSpotlight";
import FloatingCTA from "./components/FloatingCTA";

const Homepage = () => {
  const {ar}=useLanguage();
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <Explorer/>
        {ar?<Link className="amj-next" to="/evenements"><b>جدول الفعاليات</b><ArrowUpRight/></Link>:<Upcoming/>}
        <Gallery/>
        {!ar&&<Featured/>}
        <section className="card-promo">
          <div>
            <HandHeart size={34} />
            <h2>{ar?"تطوّع معنا":"Devenez bénévole"}</h2>
            <p>
              {ar?"حدّد مدينتك وأوقات فراغك للانضمام إلى فريقنا.":"Indiquez votre ville et vos disponibilités pour rejoindre une équipe AMJ."}
            </p>
          </div>
          <Link to="/contact-connect?type=volunteer">
            {ar?"انضم إلينا":"Rejoindre AMJ"} <ArrowUpRight size={18} />
          </Link>
        </section>
        {!ar&&<details className="xpublic xextra"><summary>Portraits et publications · Exemples</summary><VolunteerSpotlight/><InstagramFeed/></details>}
      </main>
      {!ar&&<FloatingCTA />}
      <footer className="amj-foot">
        <Link className="amj-logo" to="/"><img src="/amj.webp" alt="Association Ambition Jeunes"/></Link>
        <Link to="/about-mission-universe">{ar?arabicLabels["Mission"]:"Mission"}</Link>
        <Link to="/projects-gallery">{ar?arabicLabels["Projets"]:"Projets"}</Link>
        <Link to="/community-stories">{ar?arabicLabels["Communauté"]:"Communauté"}</Link>
        <Link to="/contact-connect">{ar?arabicLabels["Contact"]:"Contact"}</Link>
        <span>© {new Date().getFullYear()} AMJ</span>
      </footer>
    </div>
  );
};
export default Homepage;
