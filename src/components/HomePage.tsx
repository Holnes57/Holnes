import { useState } from 'react';
import {
  ArrowRight,
  Bandage,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Hash,
  Network,
} from 'lucide-react';
import {
  ACCREDITATIONS,
  HOLNES_IMAGES,
  HOLNES_OFFERINGS,
  THREE_H_PILLARS,
} from '../data/holnesData';
import type { AppRoute } from './Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute, serviceId?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [activeSlide, setActiveSlide] = useState(0);

  const visibleLogos = Array.from({ length: 5 }, (_, offset) => {
    return ACCREDITATIONS[(activeSlide + offset) % ACCREDITATIONS.length];
  });

  return (
    <div>
      {/* 1. Hero Section — Exact holnes.co.uk composition, typography, overlay & button */}
      <section className="relative min-h-[600px] lg:min-h-[650px] flex items-center overflow-hidden bg-[#1D1715]">
        <img
          src={HOLNES_IMAGES.hero}
          alt="Two women seated in a serene Holnes coaching and counselling session"
          className="absolute inset-0 w-full h-full object-cover object-left-top"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backgroundImage: 'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.19) 95%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-2xl">
            <p className="text-[14px] sm:text-base font-medium tracking-[0.14em] uppercase text-[#F5ECC7] mb-3">
              Heal. Harmonise. Holistic.
            </p>
            <h1 className="font-serif text-4xl sm:text-7xl lg:text-[80px] font-bold leading-[1.06] text-[#F5ECC7] mb-6">
              Transformation Begins Here
            </h1>
            <p className="text-base sm:text-[17px] leading-relaxed text-[#E9E9E9] mb-8 max-w-xl">
              Welcome to Holnes a sacred space, where Healing births Harmony, and Harmony births
              Holistic Transformation. Here, you’ll discover deep healing, cultivate inner harmony,
              and experience holistic transformation that touches every dimension of your life.
            </p>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-flex items-center justify-center px-8 py-3.5 text-sm sm:text-base font-medium text-white bg-[#740000] hover:bg-[#5A0000] border border-white/85 rounded transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5ECC7]"
              >
                Begin Wholeness
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Philosophy Section — White background, left photo, right text */}
      <section className="bg-white py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-[#FAF6E8] aspect-[4/3]">
                <img
                  src={HOLNES_IMAGES.about}
                  alt="Contemplative woman by soft window light representing inner healing"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-[14px] font-medium tracking-[0.14em] uppercase text-[#740000] mb-3">
                Heal. Harmonise. Holistic
              </p>
              <h2 className="font-serif text-3xl sm:text-[42px] lg:text-[45px] font-bold leading-[1.15] text-[#241D1B] mb-5">
                Healing the Inner Life. Restoring Wholeness.
              </h2>
              <div className="space-y-4 text-[16px] sm:text-[17px] leading-relaxed text-[#241D1B]">
                <p>
                  Holnes is more than a practice — it’s a movement. A path from pain to peace, from
                  fragmentation to fullness, and from survival to flourishing. We believe that true
                  transformation begins with <strong>healing</strong>. When emotional, spiritual,
                  mental, and generational wounds are acknowledged, healing flows into{' '}
                  <strong>harmony</strong> where your inner life aligns with your outer expression.
                  The result is a <strong>holistic</strong> life: whole, grounded, and flourishing in
                  spirit, soul, body, relationships, and legacy.
                </p>
                <p className="font-bold italic text-[#740000] pt-1">
                  This is not quick fixing. This is deep, intentional restoration.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The 3H Framework — Soft Cream (#F5ECC7 at 30%) */}
      <section className="bg-[#F5ECC7]/30 py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-[14px] font-medium tracking-[0.14em] uppercase text-[#740000] mb-2">
              THE 3H FRAMEWORK
            </p>
            <h2 className="font-serif text-3xl sm:text-[42px] lg:text-[45px] font-bold text-[#241D1B]">
              The Journey of Transformation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {THREE_H_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className={`${pillar.cardClass} rounded-2xl p-8 flex flex-col justify-between min-h-[340px]`}
              >
                <div>
                  <div className="flex items-start gap-4 mb-5">
                    <div className="shrink-0 mt-0.5 text-white">
                      {pillar.iconType === 'bandage' && (
                        <Bandage className="w-10 h-10 stroke-[2]" aria-hidden="true" />
                      )}
                      {pillar.iconType === 'alignment' && (
                        <Hash className="w-10 h-10 stroke-[2.2]" aria-hidden="true" />
                      )}
                      {pillar.iconType === 'wholeness' && (
                        <Network className="w-10 h-10 stroke-[2]" aria-hidden="true" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-white leading-tight">
                        {pillar.title}
                      </h3>
                      <p className={`text-sm font-medium ${pillar.subtitleClass} mt-0.5`}>
                        {pillar.subtitle}
                      </p>
                    </div>
                  </div>
                  <p className="text-[15px] leading-relaxed text-[#E5E5E5]">{pillar.description}</p>
                </div>

                <p className={`mt-6 italic text-[15px] ${pillar.quoteClass}`}>{pillar.quote}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#740000]"
            >
              Discover the 3H Journey
            </button>
          </div>
        </div>
      </section>

      {/* 4. Signature Offerings — Subtle Stone (#595959 at 4%), Left Group Photo, Right Offerings List */}
      <section className="bg-[#595959]/[0.04] py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-white aspect-square">
                <img
                  src={HOLNES_IMAGES.offerings}
                  alt="Small group seated in peaceful mindfulness circle inside a bright studio"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-[14px] font-medium tracking-[0.14em] uppercase text-[#740000] mb-2">
                SIGNATURE OFFERINGS
              </p>
              <h2 className="font-serif text-3xl sm:text-[42px] lg:text-[45px] font-bold text-[#241D1B] mb-4">
                Ways to Work With Us
              </h2>
              <p className="text-[16px] leading-relaxed text-[#241D1B] mb-5">
                Our offerings are designed to meet you where you are, gently guiding you from
                healing to harmony, and into holistic living.
              </p>

              <p className="text-sm font-bold text-[#241D1B] mb-3">Offerings Preview:</p>

              <ul className="space-y-2.5 mb-7">
                {HOLNES_OFFERINGS.map((offering) => (
                  <li key={offering.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate('/intake', offering.id)}
                      className="w-full text-left flex items-center gap-2.5 py-0.5 group cursor-pointer focus-visible:outline-2 focus-visible:outline-[#740000] rounded"
                    >
                      <CheckCheck
                        className="w-4 h-4 text-[#740000] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm sm:text-[15px] text-[#241D1B] group-hover:text-[#740000] transition-colors">
                        {offering.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => onNavigate('/services')}
                className="inline-block text-xs font-semibold tracking-wider uppercase text-[#241D1B] hover:text-[#740000] border-b-2 border-[#740000] pb-1 transition-colors cursor-pointer"
              >
                View Our Offerings
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Accreditations & Umbrella Logos Carousel — White Strip matching holnes.co.uk */}
      <section className="bg-white py-12 border-y border-neutral-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() =>
                setActiveSlide((prev) => (prev - 1 + ACCREDITATIONS.length) % ACCREDITATIONS.length)
              }
              aria-label="Previous accreditation logo"
              className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-[#740000] transition-colors shrink-0 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 items-center justify-items-center flex-1 py-2">
              {visibleLogos.map((item) => (
                <div
                  key={item.name}
                  className="h-20 flex items-center justify-center px-2"
                >
                  <img
                    src={item.logo}
                    alt={`${item.name} — ${item.subtitle}`}
                    className="max-h-16 w-auto max-w-[150px] object-contain"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveSlide((prev) => (prev + 1) % ACCREDITATIONS.length)}
              aria-label="Next accreditation logo"
              className="w-8 h-8 flex items-center justify-center text-neutral-400 hover:text-[#740000] transition-colors shrink-0 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 mt-4">
            {ACCREDITATIONS.map((item, idx) => (
              <button
                key={item.name}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`w-2 h-2 rounded-full transition-colors cursor-pointer ${
                  idx === activeSlide ? 'bg-[#241D1B]' : 'bg-neutral-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. The Founder's Heart — Soft Blush Pink (#FFECEC), Left Portrait, Right Copy */}
      <section className="bg-[#FFECEC] py-20 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden bg-white aspect-[4/3]">
                <img
                  src={HOLNES_IMAGES.founder}
                  alt="Founder of Holnes reading and preparing coaching materials"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-[14px] font-medium tracking-[0.14em] uppercase text-[#740000] mb-2">
                THE FOUNDER’S HEART
              </p>
              <h2 className="font-serif text-3xl sm:text-[42px] lg:text-[45px] font-bold text-[#241D1B] mb-5">
                The Why Behind Holnes
              </h2>
              <p className="text-[16px] sm:text-[17px] leading-relaxed text-[#241D1B] mb-8">
                Holnes is more than a practice, it is a lived journey. Born out of personal healing
                and divine assignment, Holnes exists to model wholeness, build trust, and guide
                others into freedom, alignment, and flourishing.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center justify-center px-8 py-3.5 text-sm font-medium text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
              >
                Read Our Story
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. The Gentle Call — Horizontal Dark Photo Banner matching holnes.co.uk bottom */}
      <section className="relative overflow-hidden bg-[#1D1715] py-14 sm:py-16">
        <img
          src={HOLNES_IMAGES.gentleCall}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-black/78" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-serif text-3xl sm:text-[42px] font-bold text-white mb-2">
              The Gentle Call
            </h2>
            <p className="text-sm sm:text-base text-white/90">
              This is more than a service. It’s a journey, from hurt to hope, from fragmentation to
              fullness.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/intake')}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium text-white bg-[#740000] hover:bg-[#5A0000] border border-white/80 rounded transition-colors shrink-0 cursor-pointer"
          >
            <span>Start Your Journey</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
