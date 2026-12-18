import { ArrowRight, Check, Clock, Globe } from 'lucide-react';
import { HOLNES_CONTACT, HOLNES_OFFERINGS } from '../data/holnesData';
import type { AppRoute } from './Navbar';

interface ServicesPageProps {
  onNavigate: (route: AppRoute, serviceId?: string) => void;
}

export function ServicesPage({ onNavigate }: ServicesPageProps) {
  return (
    <div className="bg-[#FCFCFC]">
      {/* Page Banner */}
      <section className="bg-[#740000] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F5ECC7] mb-3">
            Signature Offerings
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#F5ECC7] mb-4 max-w-3xl">
            Programmes for Healing, Harmony & Holistic Living
          </h1>
          <p className="text-base text-white/85 max-w-2xl leading-relaxed">
            Each 1–1 counselling and coaching session lasts {HOLNES_CONTACT.sessionMinutes} minutes
            and takes place online, with in-person sessions available on request. Select any
            programme below to begin your client intake and agreement.
          </p>
        </div>
      </section>

      {/* Offerings Grid */}
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {HOLNES_OFFERINGS.map((item, idx) => (
              <article
                key={item.id}
                className="bg-white border border-[#241D1B]/12 rounded-2xl p-8 flex flex-col justify-between hover:border-[#740000]/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs text-[#740000] font-semibold mb-3">
                    <span>0{idx + 1}. Programme Pathway</span>
                    <span className="text-[#6E6A6A] font-medium">{item.feeLabel}</span>
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-[#241D1B] mb-3">
                    {item.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#4A4240] mb-6">{item.summary}</p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#241D1B] pb-5 mb-5 border-b border-neutral-200">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#740000]" aria-hidden="true" />
                      {item.duration}
                    </span>
                    <span aria-hidden="true" className="text-neutral-300">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-[#740000]" aria-hidden="true" />
                      {item.format}
                    </span>
                  </div>

                  <ul className="space-y-2.5 mb-8">
                    {item.highlights.map((hl) => (
                      <li key={hl} className="flex items-start gap-2.5 text-sm text-[#4A4240]">
                        <Check className="w-4 h-4 text-[#740000] mt-0.5 shrink-0" aria-hidden="true" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('/intake', item.id)}
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 text-sm font-semibold text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
                >
                  <span>Select & Start Intake</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>

          {/* Client Intake & Agreement Banner */}
          <div className="mt-14 bg-[#FAF6E8] border border-[#740000]/15 rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#740000] mb-2">
                Ready to Begin
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#241D1B] mb-2">
                Complete Your Client Intake & Service Agreement
              </h2>
              <p className="text-sm text-[#4A4240] leading-relaxed">
                Review the Holnes Counselling & Coaching Agreement, confirm GDPR consent, and
                submit your personal details to reserve your 50-minute session.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/intake')}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors shrink-0 cursor-pointer"
            >
              <span>Open Intake & Agreement</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
