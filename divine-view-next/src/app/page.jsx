import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  MapPin,
  Calendar,
  Users,
  Compass,
  PhoneCall,
  ShieldCheck,
  Clock,
  Car,
  CheckCircle2,
  MessageCircle
} from "lucide-react";
import TripFinder from "@/components/TripFinder";
import HeroFullScreen from "@/components/HeroFullScreen";
import HeroEditorial from "@/components/HeroEditorial";
import PackageCard from "@/components/PackageCard";
import destinationsData from "@/data/destinationsData.json";
import { readPricing } from "@/lib/pricingStore";
import { featuredVehicleFares, formatVehicleFare } from "@/lib/vehiclePricing";
import siteConfig from "@/data/siteConfig.json";

export const dynamic = "force-dynamic";

export const metadata = {
  title: {
    absolute: "Divine View Tours: Thoughtfully Planned Northeast India Journeys & Private Vehicle Hire",
  },
  description:
    "Curated private road tours and commercial tourist car hire from Guwahati. Explore Meghalaya, Assam, Arunachal Pradesh, and Dzukou Valley with verified mountain drivers and transparent tariffs.",
  alternates: {
    canonical: "https://www.divineviewtours.com",
  },
  openGraph: {
    title: "Divine View Tours | Thoughtfully Planned Northeast India Journeys",
    description:
      "Curated journeys through Meghalaya, Assam, and Arunachal Pradesh. Verified mountain drivers, commercial tourist vehicles, and personalized itineraries from Guwahati.",
    url: "https://www.divineviewtours.com",
    siteName: "Divine View Tours",
    images: [
      {
        url: "/images/homescreen.jpg",
        width: 1200,
        height: 630,
        alt: "Umngot River Dawki Meghalaya with Divine View Tours",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
};

export default function HomePage() {
  const { packages: packagesData, vehicleRates } = readPricing();
  const vehicleHighlights = ["dzire", "ertiga", "innova"].map((key) => featuredVehicleFares(vehicleRates, key));
  const featuredPackages = [
    packagesData.find((p) => p.slug === "meghalaya-backpacking" || p.slug.includes("meghalaya-backpacking")) || packagesData[0],
    packagesData.find((p) => p.slug === "kaziranga-wildlife-tour-from-guwahati"),
    packagesData.find((p) => p.slug === "meghalaya-kaziranga-combo-tour"),
  ].filter(Boolean);

  const orderedDestinations = [
    destinationsData.find((d) => d.slug === "assam"),
    destinationsData.find((d) => d.slug === "meghalaya"),
    destinationsData.find((d) => d.slug === "arunachal-pradesh"),
    destinationsData.find((d) => d.slug === "dzukou-valley")
  ].filter(Boolean);

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What destinations does Divine View Tours cover from Guwahati?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Divine View Tours operates private road tours and vehicle hire across Meghalaya (Shillong, Cherrapunjee, Dawki, Mawlynnong), Assam (Kaziranga National Park, Kamakhya Temple, Majuli), Arunachal Pradesh (Bhalukpong, Dirang, Sela Pass, Tawang), and Nagaland/Manipur (Dzukou Valley trek).",
        },
      },
      {
        "@type": "Question",
        name: "How do vehicle rental tariffs work from Guwahati?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our vehicle hire fleet consists 100% of commercially registered yellow-plate vehicles with verified mountain drivers. We provide fixed, transparent daily rates adhering to Tourist Transporter Association Assam standards for Sedans (Dzire/Etios), Ertiga, Innova Crysta, and Tempo Travellers.",
        },
      },
      {
        "@type": "Question",
        name: "Are Inner Line Permits (ILP) included in Arunachal Pradesh tours?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes, for all Arunachal Pradesh itineraries (including Tawang and Dirang), Divine View Tours assists in coordinating and securing official Inner Line Permits (ILP) for Indian travelers and PAP for foreign nationals before travel commences.",
        },
      },
      {
        "@type": "Question",
        name: "Can tours be customized for families, groups, or seniors?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Every itinerary can be customized based on your preferred travel pace, hotel comfort preferences (from boutique homestays to luxury resorts), and vehicle requirements.",
        },
      },
    ],
  };

  return (
    <main className="min-h-screen bg-[#F7F3E9] text-[#172C26] overflow-x-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* =========================================================================
          1. FULLSCREEN PANORAMIC HERO SECTION
          Full-bleed destination photography with minimal floating typography
          ========================================================================= */}
      <HeroFullScreen />

      {/* =========================================================================
          2. JOURNEY FINDER STRIP
          Flat ivory strip integrated directly below the hero
          ========================================================================= */}
      <section id="journey-finder-section" className="relative z-20 w-full bg-[#F5F1E8] border-b border-[#DDD7CA] py-8 lg:py-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <TripFinder />
        </div>
      </section>

      {/* =========================================================================
          3. FEATURED PACKAGES
          Standardized section header aligned with 1320px content grid
          ========================================================================= */}
      <section className="py-12 lg:py-20 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#173D35]">
              Featured Packages
            </h2>
            <p className="text-sm sm:text-base text-[#202A25]/80 max-w-lg mt-2">
              Featuring Kaziranga wildlife safaris and classic Meghalaya road journeys departing from Guwahati.
            </p>
          </div>
          <Link
            href="/packages"
            className="group text-sm font-medium text-[#173D35] hover:text-[#C69A45] inline-flex items-center gap-1.5 transition-colors self-start sm:self-auto shrink-0 pb-1 focus-ring-forest rounded-sm"
          >
            <span>View all packages</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 3 equal-width cards on desktop, 2 on tablet, 1 on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {featuredPackages.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </section>

      {/* =========================================================================
          4. EXPLORE BY DESTINATION
          4 scenic destination cards with circular arrow buttons
          ========================================================================= */}
      <section className="py-20 bg-[#FFFDF7] border-y border-[#DEDCCD]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#103F36]">
                Explore by Destination
              </h2>
              <div className="h-[2px] w-16 sm:w-24 bg-[#D9A441]" />
            </div>
            <p className="text-sm sm:text-base text-[#59665E]">
              Four remarkable regions. Endless stories.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {orderedDestinations.map((dest) => {
              const displayName = dest.slug === "dzukou-valley" ? "Nagaland / Manipur" : dest.name;
              const displaySub =
                dest.slug === "assam"
                  ? "TEMPLES · RIVERS · WILDLIFE"
                  : dest.slug === "meghalaya"
                  ? "RIVERS · WATERFALLS · LIVING ROOT BRIDGES"
                  : dest.slug === "arunachal-pradesh"
                  ? "MONASTERIES · MOUNTAINS · CULTURE"
                  : "VALLEYS · TREKS · LIVING CULTURES";

              return (
                <Link
                  key={dest.id}
                  href={`/destinations/${dest.slug}`}
                  className="group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 h-84 flex flex-col justify-end p-5 bg-[#082D27]"
                >
                  <img
                    src={dest.heroImage}
                    alt={dest.name}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 brightness-[0.85]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

                  <div className="relative z-10 flex items-end justify-between gap-2 text-[#F7F3E9]">
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl font-bold text-white group-hover:text-[#D9A441] transition-colors leading-snug">
                        {displayName}
                      </h3>
                      <p className="text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#D9A441] uppercase">
                        {displaySub}
                      </p>
                      {dest.slug === "dzukou-valley" && (
                        <span className="inline-block mt-1 text-[10px] font-mono font-medium px-2 py-0.5 rounded bg-[#D9A441]/25 border border-[#D9A441]/40 text-[#D9A441]">
                          Includes Field Notes & Trail Guide →
                        </span>
                      )}
                    </div>

                    {/* Circular Arrow Button */}
                    <div className="w-8 h-8 rounded-full border border-white/40 flex items-center justify-center text-white shrink-0 group-hover:bg-[#D9A441] group-hover:text-[#172C26] group-hover:border-[#D9A441] transition-all">
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4B. PRIVATE VEHICLE HIRE & ROAD JOURNEYS
          Direct poster fares, fleet specifications, and TTAA group options
          ========================================================================= */}
      <section id="vehicle-hire" className="py-20 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D9A441] block">
                Commercial Fleet · Starting from Guwahati
              </span>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#103F36]">
                Private Vehicle Hire & Road Journeys
              </h2>
              <div className="h-[2px] w-16 sm:w-24 bg-[#D9A441]" />
            </div>
            <p className="text-sm sm:text-base text-[#59665E] max-w-2xl">
              Travel at your own pace with dedicated tourist commercial vehicles and experienced mountain drivers. Transparent fuel-inclusive fares with zero hidden charges.
            </p>
          </div>
          <Link
            href="/vehicle-hire"
            className="inline-flex items-center gap-2 bg-[#103F36] hover:bg-[#082D27] text-white font-semibold text-sm px-6 py-3 rounded-lg transition-all shadow-sm self-start sm:self-auto"
          >
            <span>View Full Rate Sheet</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3 Core Vehicles from Poster */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          {/* Card 1: Swift Dzire */}
          <div className="bg-[#FFFDF7] rounded-2xl p-6 sm:p-7 border border-[#DEDCCD] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F7F3E9] text-[#103F36] border border-[#DEDCCD]">
                  1–4 Guests · 2 Bags
                </span>
                <span className="text-xs font-bold text-[#59665E] uppercase tracking-wider">
                  Sedan
                </span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#103F36] mb-1">
                Maruti Swift Dzire
              </h3>
              <p className="text-xs text-[#59665E] mb-6">
                Compact, agile, and fuel-efficient. Perfect for couples, solo travelers, and city excursions.
              </p>

              {/* Poster Fares List */}
              <div className="space-y-2.5 border-t border-[#DEDCCD]/80 pt-4 mb-6">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Guwahati Airport Transfer</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[0][0].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Guwahati Local (8h / 80km)</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[0][1].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Same-Day Shillong Return</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[0][2].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Meghalaya Multi-Day Tour</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[0][3].price)} {vehicleHighlights[0][3].price != null && <span className="text-[10px] font-normal text-[#59665E]">/ day</span>}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Arunachal Pradesh Circuit</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[0][4].price)} {vehicleHighlights[0][4].price != null && <span className="text-[10px] font-normal text-[#59665E]">/ day</span>}</span>
                </div>
              </div>
            </div>

            <Link
              href="/vehicle-hire"
              className="w-full text-center text-xs font-semibold py-2.5 px-4 rounded-lg bg-[#F7F3E9] hover:bg-[#E9E4D4] text-[#103F36] transition-colors border border-[#DEDCCD]"
            >
              Check Availability & Details
            </Link>
          </div>

          {/* Card 2: Maruti Ertiga (Featured) */}
          <div className="bg-[#FFFDF7] rounded-2xl p-6 sm:p-7 border-2 border-[#D9A441] shadow-md flex flex-col justify-between relative hover:shadow-lg transition-shadow">
            <div className="absolute -top-3 left-6">
              <span className="bg-[#D9A441] text-[#103F36] text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                Most Popular
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3 mt-1">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F7F3E9] text-[#103F36] border border-[#DEDCCD]">
                  4–6 Guests · 3–4 Bags
                </span>
                <span className="text-xs font-bold text-[#D9A441] uppercase tracking-wider">
                  Mid-Size MUV
                </span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#103F36] mb-1">
                Maruti Suzuki Ertiga
              </h3>
              <p className="text-xs text-[#59665E] mb-6">
                Spacious seating with roof carrier. Ideal for families touring Cherrapunji waterfalls and Kaziranga safari parks.
              </p>

              {/* Poster Fares List */}
              <div className="space-y-2.5 border-t border-[#DEDCCD]/80 pt-4 mb-6">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Guwahati Airport Transfer</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[1][0].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Guwahati Local (8h / 80km)</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[1][1].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Same-Day Shillong Return</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[1][2].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Meghalaya Multi-Day Tour</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[1][3].price)} {vehicleHighlights[1][3].price != null && <span className="text-[10px] font-normal text-[#59665E]">/ day</span>}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Arunachal Pradesh Circuit</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[1][4].price)} {vehicleHighlights[1][4].price != null && <span className="text-[10px] font-normal text-[#59665E]">/ day</span>}</span>
                </div>
              </div>
            </div>

            <Link
              href="/vehicle-hire"
              className="w-full text-center text-xs font-bold py-2.5 px-4 rounded-lg bg-[#103F36] hover:bg-[#082D27] text-white transition-colors shadow-sm"
            >
              Book Ertiga for Your Trip
            </Link>
          </div>

          {/* Card 3: Toyota Innova Crysta */}
          <div className="bg-[#FFFDF7] rounded-2xl p-6 sm:p-7 border border-[#DEDCCD] shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#F7F3E9] text-[#103F36] border border-[#DEDCCD]">
                  5–7 Guests · 4–6 Bags
                </span>
                <span className="text-xs font-bold text-[#59665E] uppercase tracking-wider">
                  Mountain SUV
                </span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-[#103F36] mb-1">
                Toyota Innova Crysta
              </h3>
              <p className="text-xs text-[#59665E] mb-6">
                Premium mountain suspension, strong hill-climbing torque, and plush seating for high-altitude passes and long journeys.
              </p>

              {/* Poster Fares List */}
              <div className="space-y-2.5 border-t border-[#DEDCCD]/80 pt-4 mb-6">
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Guwahati Airport Transfer</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[2][0].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Guwahati Local (8h / 80km)</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[2][1].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Same-Day Shillong Return</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[2][2].price)}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Meghalaya Multi-Day Tour</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[2][3].price)} {vehicleHighlights[2][3].price != null && <span className="text-[10px] font-normal text-[#59665E]">/ day</span>}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs">
                  <span className="text-[#59665E]">Arunachal Pradesh Circuit</span>
                  <span className="font-bold text-[#103F36]">{formatVehicleFare(vehicleHighlights[2][4].price)} {vehicleHighlights[2][4].price != null && <span className="text-[10px] font-normal text-[#59665E]">/ day</span>}</span>
                </div>
              </div>
            </div>

            <Link
              href="/vehicle-hire"
              className="w-full text-center text-xs font-semibold py-2.5 px-4 rounded-lg bg-[#F7F3E9] hover:bg-[#E9E4D4] text-[#103F36] transition-colors border border-[#DEDCCD]"
            >
              Check Availability & Details
            </Link>
          </div>
        </div>

        {/* Group Fleet Callout + Direct Phone Booking */}
        <div className="bg-[#FFFDF7] rounded-2xl p-6 sm:p-8 border border-[#DEDCCD] shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-2 text-xs font-bold uppercase tracking-wider text-[#D9A441]">
              <Users className="w-4 h-4" />
              <span>Group Fleet & Extended Multi-Day Expeditions</span>
            </div>
            <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#103F36]">
              Tempo Travellers (13–26 Seater) & Force Urbania Luxury Vans
            </h4>
            <p className="text-xs sm:text-sm text-[#59665E] max-w-2xl">
              Operating across Tawang, Mechuka, Kaziranga, and Meghalaya under official Tourist Transporter Association of Assam (TTAA) standards. Includes transparent agency coordination and 24/7 mountain dispatch support.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full lg:w-auto">
            <a
              href="https://wa.me/916026504087?text=Hello%20Divine%20View%2C%20I%20would%20like%20to%20inquire%20about%20vehicle%20hire%20from%20Guwahati"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#103F36] hover:bg-[#082D27] text-white font-semibold text-xs sm:text-sm px-5 py-3 rounded-lg transition-all"
            >
              <MessageCircle className="w-4 h-4 text-[#D9A441]" />
              <span>WhatsApp Booking</span>
            </a>
            <a
              href={`tel:${siteConfig.phoneSecondaryRaw}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#F7F3E9] hover:bg-[#E9E4D4] text-[#103F36] font-semibold text-xs sm:text-sm px-5 py-3 rounded-lg transition-colors border border-[#DEDCCD]"
            >
              <PhoneCall className="w-4 h-4 text-[#D9A441]" />
              <span>{siteConfig.phoneSecondary}</span>
            </a>
          </div>
        </div>

        {/* Operating Trust Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-[#DEDCCD]">
          <div className="flex items-center gap-3 text-xs text-[#59665E]">
            <ShieldCheck className="w-4 h-4 text-[#103F36] shrink-0" />
            <span><strong>100% Commercial Yellow Plates</strong> (Safe & Legal)</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#59665E]">
            <CheckCircle2 className="w-4 h-4 text-[#103F36] shrink-0" />
            <span><strong>Experienced Mountain Drivers</strong> on hill routes</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#59665E]">
            <Clock className="w-4 h-4 text-[#103F36] shrink-0" />
            <span><strong>Punctual Airport & City Pickups</strong> guaranteed</span>
          </div>
        </div>
      </section>
      <section className="relative py-24 sm:py-32 overflow-hidden bg-[#082D27] text-[#F7F3E9]">
        {/* Full-bleed Panoramic Background */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/homescreen.jpg"
            alt="One-Horned Rhinoceros grazing in Kaziranga golden sunrise"
            className="w-full h-full object-cover object-[center_60%] filter brightness-[0.72]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14 w-full">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            {/* Left Sub-caption */}
            <div className="lg:w-1/3">
              <span className="text-xs tracking-[0.25em] uppercase font-bold text-white/75 block">
                Journeys Beyond Ordinary
              </span>
            </div>

            {/* Right Main Copy & Action */}
            <div className="lg:w-2/3 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white leading-tight">
                  Plan a journey that's uniquely yours
                </h2>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  Tell us your interests, and we'll craft a personalised itinerary across the Northeast.
                </p>
              </div>

              <Link
                href="/custom-trip"
                className="inline-flex items-center gap-2 border border-white/75 hover:border-white hover:bg-white hover:text-[#103F36] text-white font-semibold text-sm px-6 py-3 rounded-lg transition-all whitespace-nowrap self-start md:self-auto shadow-md"
              >
                <span>Create my custom trip</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. PEOPLE & OPERATING TRUST
          Local Northeast expertise from Guwahati
          ========================================================================= */}
      <section className="py-20 bg-[#F7F3E9]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-14">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D9A441] mb-2 block">
              Local Operating Expertise
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#103F36]">
              Why Travellers Trust Divine View
            </h2>
            <p className="text-sm sm:text-base text-[#59665E] mt-2">
              Based directly in Guwahati, we run our own vehicles, coordinate all permits, and support your journey every kilometre of the way.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {siteConfig.trustPoints.map((item, idx) => (
              <div
                key={idx}
                className="bg-[#FFFDF7] rounded-2xl p-6 border border-[#DEDCCD] shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-10 h-10 rounded-full bg-[#E9F0EA] flex items-center justify-center text-[#103F36] mb-4 font-bold text-sm">
                  0{idx}
                </div>
                <h3 className="font-serif text-lg font-bold text-[#103F36] mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#59665E] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          {/* Local Team & Guwahati Office Introduction */}
          <div className="mt-12 bg-[#FFFDF7] rounded-2xl border border-[#DEDCCD] p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D9A441] block">
                Local Operating Desk · Guwahati
              </span>
              <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#103F36]">
                Planning a trip with family or friends?
              </h4>
              <p className="text-xs sm:text-sm text-[#59665E] leading-relaxed">
                Talk directly with our local operations team in Guwahati for honest road advice, seasonal timing, and customized quotes. We operate our own mountain fleet and manage hotel allocations directly.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                <Link
                  href="/about"
                  className="font-semibold text-[#103F36] hover:text-[#D9A441] inline-flex items-center gap-1 transition-colors underline underline-offset-4"
                >
                  <span>Meet our local team & fleet</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-[#DEDCCD]">·</span>
                <Link
                  href="/contact"
                  className="font-semibold text-[#103F36] hover:text-[#D9A441] inline-flex items-center gap-1 transition-colors underline underline-offset-4"
                >
                  <span>Office location & contact desk</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full md:w-auto">
              <a
                href={`tel:${siteConfig.phoneRaw}`}
                className="w-full sm:w-auto bg-[#103F36] hover:bg-[#082D27] text-[#F7F3E9] font-semibold text-sm px-6 py-3 rounded-full flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <PhoneCall className="w-4 h-4 text-[#D9A441]" />
                <span>Call {siteConfig.phone}</span>
              </a>
              <Link
                href="/custom-trip"
                className="w-full sm:w-auto bg-[#D9A441] hover:bg-[#C18D2D] text-[#172C26] font-semibold text-sm px-6 py-3 rounded-full flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <span>Get a trip quote</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
