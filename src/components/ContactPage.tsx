import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, Phone, Send, ShieldCheck } from 'lucide-react';
import { HOLNES_CONTACT, HOLNES_OFFERINGS } from '../data/holnesData';
import { isValidEmail } from '../utils/formValidation';
import type { ClientReview } from '../utils/clarityBooking';
import { ClarityCallScheduler } from './ClarityCallScheduler';
import type { AppRoute } from './Navbar';

export type ContactTab = 'booking' | 'enquiry' | 'review';

interface ContactPageProps {
  initialTab?: ContactTab;
  onNavigate: (route: AppRoute) => void;
}

const REVIEWS_STORAGE_KEY = 'holnes_client_reviews_v1';

export function ContactPage({ initialTab = 'enquiry', onNavigate }: ContactPageProps) {
  const [activeTab, setActiveTab] = useState<ContactTab>(initialTab);

  // Enquiry state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('1–1 Counselling & Coaching Enquiry');
  const [message, setMessage] = useState('');
  const [enquiryError, setEnquiryError] = useState('');
  const [enquirySubmitted, setEnquirySubmitted] = useState(false);

  // Review state
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewProgramme, setReviewProgramme] = useState(HOLNES_OFFERINGS[0].shortLabel);
  const [reviewQuote, setReviewQuote] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviews, setReviews] = useState<ClientReview[]>(() => {
    try {
      const saved = localStorage.getItem(REVIEWS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ClientReview[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleEnquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setEnquiryError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(email)) {
      setEnquiryError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setEnquiryError('Please share a brief message (at least 10 characters).');
      return;
    }
    setEnquiryError('');
    setEnquirySubmitted(true);
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim()) {
      setReviewError('Please enter your name or initials.');
      return;
    }
    if (reviewQuote.trim().length < 12) {
      setReviewError('Please share a short reflection (at least 12 characters).');
      return;
    }
    const newReview: ClientReview = {
      id: `rev-${Date.now()}`,
      author: reviewAuthor.trim(),
      programme: reviewProgramme,
      quote: reviewQuote.trim(),
      createdAt: new Date().toISOString(),
    };
    const updated = [newReview, ...reviews];
    setReviews(updated);
    try {
      localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setReviewError('');
    setReviewSubmitted(true);
    setReviewAuthor('');
    setReviewQuote('');
  };

  return (
    <div className="bg-[#FCFCFC] min-h-screen">
      {/* Top Light Band matching Image 1 ("Get in touch" heading without any portrait image) */}
      <section className="bg-white pt-12 pb-8 border-b border-neutral-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#241D1B] mb-2">
            {activeTab === 'booking' ? 'Book a Session · 30-Min Free Clarity Call' : 'Holnes Coaching & Counselling'}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#740000]">
            {activeTab === 'booking' ? 'Book a Session' : 'Get in touch'}
          </h1>
        </div>
      </section>

      {/* Solid Crimson Band */}
      <section className="bg-[#740000] text-white py-12 sm:py-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="text-sm sm:text-base text-white/95 max-w-2xl leading-relaxed">
            Use the booking tab to schedule a 30-minute free clarity call, or fill out the enquiry
            form to send us a message. Already worked with us? We’d love to hear your feedback.
            Click the review tab to share your experience.
          </p>

          <div role="tablist" aria-label="Booking, Enquiry and Review tabs" className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'booking'}
              onClick={() => setActiveTab('booking')}
              className={`px-6 py-3 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'booking'
                  ? 'bg-[#F5ECC7] text-[#740000] ring-2 ring-white'
                  : 'bg-[#F5ECC7]/90 text-[#740000] hover:bg-[#F5ECC7]'
              }`}
            >
              30-Min Free Clarity Call
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'enquiry'}
              onClick={() => setActiveTab('enquiry')}
              className={`px-6 py-3 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'enquiry'
                  ? 'bg-[#F5ECC7] text-[#740000] ring-2 ring-white'
                  : 'bg-[#F5ECC7]/90 text-[#740000] hover:bg-[#F5ECC7]'
              }`}
            >
              Send an Enquiry
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'review'}
              onClick={() => setActiveTab('review')}
              className={`px-6 py-3 text-sm font-semibold rounded-lg transition-colors cursor-pointer ${
                activeTab === 'review'
                  ? 'bg-[#F5ECC7] text-[#740000] ring-2 ring-white'
                  : 'bg-[#F5ECC7]/90 text-[#740000] hover:bg-[#F5ECC7]'
              }`}
            >
              Leave us a review
            </button>
          </div>
        </div>
      </section>

      {/* Tab Content Panel */}
      <section className="py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'booking' && <ClarityCallScheduler onNavigate={onNavigate} />}

          {activeTab === 'enquiry' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-[#FAF6E8] border border-[#740000]/15 rounded-xl p-6 space-y-4 text-sm">
                  <p className="font-serif font-bold text-[#241D1B] text-lg">
                    {HOLNES_CONTACT.organisationTitle}
                  </p>
                  <p className="text-xs text-[#6E6A6A] font-medium">
                    {HOLNES_CONTACT.umbrellaNotice}
                  </p>
                  <div className="pt-2 space-y-3 border-t border-[#740000]/12">
                    <p className="flex items-center gap-2.5 text-[#4A4240]">
                      <Phone className="w-4 h-4 text-[#740000]" aria-hidden="true" />
                      <a href="tel:+447403892201" className="hover:text-[#740000] font-medium">
                        {HOLNES_CONTACT.telephone}
                      </a>
                    </p>
                    <p className="flex items-center gap-2.5 text-[#4A4240]">
                      <Mail className="w-4 h-4 text-[#740000]" aria-hidden="true" />
                      <a
                        href={`mailto:${HOLNES_CONTACT.email}`}
                        className="hover:text-[#740000] font-medium"
                      >
                        {HOLNES_CONTACT.email}
                      </a>
                    </p>
                    <p className="text-xs text-[#6E6A6A]">
                      Social media: {HOLNES_CONTACT.socialHandle}
                    </p>
                  </div>
                </div>

                <div className="bg-white border border-[#241D1B]/12 rounded-xl p-6 space-y-3 text-sm text-[#4A4240]">
                  <div className="flex items-center gap-2 text-[#241D1B] font-serif font-bold text-base">
                    <ShieldCheck className="w-4 h-4 text-[#740000]" aria-hidden="true" />
                    <span>Confidentiality & Records</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    All enquiries and client records are handled confidentially in accordance with
                    GDPR and the {HOLNES_CONTACT.ethicalBody} ethical framework.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="bg-white border border-[#241D1B]/12 rounded-2xl p-8 sm:p-10">
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#241D1B] mb-2">
                    Send an Enquiry
                  </h2>
                  <p className="text-sm text-[#4A4240] mb-8">
                    Ready to book? Switch to the{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('booking')}
                      className="text-[#740000] font-semibold underline underline-offset-4 cursor-pointer"
                    >
                      30-Min Free Clarity Call
                    </button>{' '}
                    tab or go to the{' '}
                    <button
                      type="button"
                      onClick={() => onNavigate('/intake')}
                      className="text-[#740000] font-semibold underline underline-offset-4 cursor-pointer"
                    >
                      Client Intake & Service Agreement
                    </button>
                    .
                  </p>

                  {enquirySubmitted ? (
                    <div className="bg-[#FAF6E8] border border-[#740000]/20 rounded-xl p-8 text-center">
                      <CheckCircle2
                        className="w-10 h-10 text-[#740000] mx-auto mb-3"
                        aria-hidden="true"
                      />
                      <h3 className="font-serif text-2xl font-bold text-[#241D1B] mb-2">
                        Message Received
                      </h3>
                      <p className="text-sm text-[#4A4240] max-w-md mx-auto mb-6">
                        Thank you, {name}. Your enquiry regarding <strong>{topic}</strong> has been
                        recorded. We aim to respond via {email} within two working days.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEnquirySubmitted(false);
                          setName('');
                          setEmail('');
                          setMessage('');
                        }}
                        className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#740000] hover:bg-[#5A0000] rounded cursor-pointer"
                      >
                        Send Another Enquiry
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleEnquirySubmit} className="space-y-5" noValidate>
                      {enquiryError && (
                        <div
                          role="alert"
                          className="p-3.5 rounded-lg bg-[#740000]/8 border border-[#740000]/30 text-sm text-[#740000] font-medium"
                        >
                          {enquiryError}
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Full Name <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000] focus:ring-1 focus:ring-[#740000]"
                          placeholder="Your full name"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Email Address <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000] focus:ring-1 focus:ring-[#740000]"
                          placeholder="you@example.com"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-topic"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Enquiry Topic
                        </label>
                        <select
                          id="contact-topic"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000] focus:ring-1 focus:ring-[#740000]"
                        >
                          <option>1–1 Counselling & Coaching Enquiry</option>
                          <option>The 3H Journey (6-Weeks Group)</option>
                          <option>Mother & Daughter Harmonious Experience</option>
                          <option>GDPR / Personal Records Request</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="contact-message"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Message <span className="text-[#740000]">*</span>
                        </label>
                        <textarea
                          id="contact-message"
                          rows={5}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000] focus:ring-1 focus:ring-[#740000]"
                          placeholder="How can we support you?"
                        />
                      </div>

                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
                      >
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>Send Message</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'review' && (
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="bg-white border border-[#241D1B]/12 rounded-2xl p-8 sm:p-10">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#241D1B] mb-2">
                  Share Your Experience
                </h2>
                <p className="text-sm text-[#4A4240] mb-6">
                  Your reflection encourages others taking their first step toward healing and
                  harmony.
                </p>

                {reviewSubmitted && (
                  <div className="mb-6 bg-[#FAF6E8] border border-[#740000]/20 rounded-xl p-4 flex items-center gap-3 text-sm text-[#241D1B]">
                    <CheckCircle2 className="w-5 h-5 text-[#740000] shrink-0" aria-hidden="true" />
                    <span>Thank you for sharing your review with Holnes.</span>
                  </div>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-4" noValidate>
                  {reviewError && (
                    <div
                      role="alert"
                      className="p-3 rounded-lg bg-[#740000]/8 border border-[#740000]/30 text-sm text-[#740000] font-medium"
                    >
                      {reviewError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="review-author"
                        className="block text-sm font-medium text-[#241D1B] mb-1.5"
                      >
                        Your Name or Initials <span className="text-[#740000]">*</span>
                      </label>
                      <input
                        id="review-author"
                        type="text"
                        value={reviewAuthor}
                        onChange={(e) => setReviewAuthor(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="e.g. Sarah T."
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="review-programme"
                        className="block text-sm font-medium text-[#241D1B] mb-1.5"
                      >
                        Programme Attended
                      </label>
                      <select
                        id="review-programme"
                        value={reviewProgramme}
                        onChange={(e) => setReviewProgramme(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                      >
                        {HOLNES_OFFERINGS.map((o) => (
                          <option key={o.id} value={o.shortLabel}>
                            {o.shortLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-quote"
                      className="block text-sm font-medium text-[#241D1B] mb-1.5"
                    >
                      Your Review <span className="text-[#740000]">*</span>
                    </label>
                    <textarea
                      id="review-quote"
                      rows={4}
                      value={reviewQuote}
                      onChange={(e) => setReviewQuote(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                      placeholder="How did your sessions with Holnes support your journey?"
                    />
                  </div>

                  <button
                    type="submit"
                    className="px-7 py-3.5 text-sm font-semibold text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
                  >
                    Submit Review
                  </button>
                </form>
              </div>

              {reviews.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-serif text-xl font-bold text-[#241D1B]">Recent Reviews</h3>
                  {reviews.map((rev) => (
                    <blockquote
                      key={rev.id}
                      className="bg-[#FAF6E8]/75 border border-[#740000]/15 rounded-xl p-6 space-y-2"
                    >
                      <p className="text-sm italic text-[#4A4240]">“{rev.quote}”</p>
                      <footer className="text-xs text-[#6E6A6A]">
                        <strong className="text-[#241D1B]">{rev.author}</strong> · {rev.programme}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
