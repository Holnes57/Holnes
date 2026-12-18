import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  Printer,
  Shield,
} from 'lucide-react';
import {
  CONSENT_STATEMENTS,
  CONTRACT_INTRO,
  CONTRACT_SECTIONS,
  GDPR_SECTIONS,
  HOLNES_CONTACT,
  HOLNES_OFFERINGS,
  INTAKE_STEP_TITLES,
} from '../data/holnesData';
import {
  formatAgreementCopyText,
  generateReferenceCode,
  validateIntakeStep,
  type IntakeFormData,
} from '../utils/formValidation';
import { SignaturePad } from './SignaturePad';

interface IntakePageProps {
  initialServiceId?: string;
}

interface SavedIntakeSubmission {
  referenceCode: string;
  submittedAt: string;
  data: IntakeFormData;
  serviceTitle: string;
}

const STORAGE_DRAFT_KEY = 'holnes_intake_draft_v1';
const STORAGE_SUBMITTED_KEY = 'holnes_intake_submitted_v1';

const FOCUS_AREA_OPTIONS = [
  'Emotional healing & past wounds',
  'Inner harmony & stress regulation',
  'Boundaries & relationships',
  'Spiritual alignment & purpose',
  'Self-mastery & mindset reframing',
  'Mother & daughter reconciliation',
];

function getDefaultIntake(serviceId?: string): IntakeFormData {
  return {
    selectedServiceId: serviceId || HOLNES_OFFERINGS[0].id,
    sessionFormat: 'online',
    sessionFrequency: 'weekly',
    preferredTimeWindow: 'Weekday mornings (09:00–12:00)',
    fullName: '',
    dateOfBirth: '',
    address: '',
    postcode: '',
    telephoneNumber: '',
    mobileNumber: '',
    emailAddress: '',
    gpName: '',
    gpContactDetails: '',
    medication: '',
    incorporateSpiritualInterventions: true,
    incorporateTalkingTherapy: true,
    isUkResident: '',
    primaryFocusAreas: [],
    currentGoalsAndContext: '',
    emergencyContactNameAndPhone: '',
    readAndUnderstoodAgreement: false,
    confirmedPersonalInfoAccurate: false,
    consentedSevenYearRetention: false,
    confirmedPaymentTerms12Hours: false,
    clientTypedName: '',
    signatureMode: 'type',
    signatureDataUrl: '',
    signedDate: new Date().toISOString().slice(0, 10),
  };
}

export function IntakePage({ initialServiceId }: IntakePageProps) {
  const [step, setStep] = useState(1);
  const [showFullContract, setShowFullContract] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<IntakeFormData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as IntakeFormData;
        return {
          ...getDefaultIntake(initialServiceId),
          ...parsed,
          selectedServiceId: initialServiceId || parsed.selectedServiceId || HOLNES_OFFERINGS[0].id,
        };
      }
    } catch {
      // ignore storage errors
    }
    return getDefaultIntake(initialServiceId);
  });

  const [submittedRecord, setSubmittedRecord] = useState<SavedIntakeSubmission | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SUBMITTED_KEY);
      return saved ? (JSON.parse(saved) as SavedIntakeSubmission) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (initialServiceId) {
      setFormData((prev) => ({ ...prev, selectedServiceId: initialServiceId }));
    }
  }, [initialServiceId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(formData));
    } catch {
      // ignore storage errors
    }
  }, [formData]);

  const selectedOffering =
    HOLNES_OFFERINGS.find((item) => item.id === formData.selectedServiceId) || HOLNES_OFFERINGS[0];

  const updateField = <K extends keyof IntakeFormData>(key: K, value: IntakeFormData[K]) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const toggleFocusArea = (area: string) => {
    setFormData((prev) => {
      const exists = prev.primaryFocusAreas.includes(area);
      return {
        ...prev,
        primaryFocusAreas: exists
          ? prev.primaryFocusAreas.filter((item) => item !== area)
          : [...prev.primaryFocusAreas, area],
      };
    });
  };

  const handleCopy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // fallback not required
    }
  };

  const handleNext = () => {
    const result = validateIntakeStep(step, formData);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (step === 2 && !formData.clientTypedName.trim() && formData.fullName.trim()) {
      setFormData((prev) => ({ ...prev, clientTypedName: prev.fullName }));
    }
    setStep((prev) => Math.min(4, prev + 1));
    window.scrollTo({ top: 320, behavior: 'smooth' });
  };

  const handleBack = () => {
    setErrors({});
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = () => {
    const result = validateIntakeStep(4, formData);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    const submission: SavedIntakeSubmission = {
      referenceCode: generateReferenceCode('HLN'),
      submittedAt: new Date().toISOString(),
      data: formData,
      serviceTitle: selectedOffering.title,
    };
    setSubmittedRecord(submission);
    try {
      localStorage.setItem(STORAGE_SUBMITTED_KEY, JSON.stringify(submission));
    } catch {
      // ignore storage errors
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDownloadCopy = (record: SavedIntakeSubmission) => {
    const content = formatAgreementCopyText(record.data, record.serviceTitle, record.referenceCode);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Holnes-Agreement-${record.referenceCode}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetSubmission = () => {
    setSubmittedRecord(null);
    setStep(1);
    try {
      localStorage.removeItem(STORAGE_SUBMITTED_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-[#FCFCFC] min-h-screen">
      {/* Header Banner */}
      <section className="relative bg-[#740000] text-white overflow-hidden py-14 sm:py-16 no-print">
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#F5ECC7] mb-2">
              {CONTRACT_INTRO.heading} · {CONTRACT_INTRO.umbrella}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#F5ECC7]">
              Client Intake Form & Service Agreement
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/90 max-w-2xl leading-relaxed">
              Select your Holnes programme, review the Counselling & Coaching Agreement and GDPR
              terms, complete your personal details, and sign electronically.
            </p>
          </div>
          {!submittedRecord && (
            <a
              href="#intake-form"
              className="inline-flex items-center justify-center px-5 py-3 text-xs font-semibold tracking-wider uppercase text-[#740000] bg-[#F5ECC7] hover:bg-white rounded transition-colors whitespace-nowrap shrink-0"
            >
              Jump to Intake Form
            </a>
          )}
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        {/* Submitted Confirmation View */}
        {submittedRecord ? (
          <section
            aria-label="Signed Agreement Confirmation"
            className="bg-white border border-[#740000]/25 rounded-2xl p-8 sm:p-10 space-y-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-9 h-9 text-[#740000] shrink-0 mt-1" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#740000]">
                    Agreement Signed & Intake Confirmed
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#241D1B] mt-1">
                    Thank You, {submittedRecord.data.fullName}
                  </h2>
                  <p className="text-sm text-[#4A4240] mt-1">
                    Reference: <strong className="tabular-nums text-[#241D1B]">{submittedRecord.referenceCode}</strong> · Both parties retain a copy as confirmation of their shared understanding.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#241D1B] border border-[#241D1B]/25 hover:border-[#740000] hover:text-[#740000] rounded transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Print Copy</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadCopy(submittedRecord)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Download Agreement</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-[#FAF6E8] rounded-xl p-6 space-y-3 text-sm">
                <h3 className="font-serif text-lg font-bold text-[#241D1B]">
                  Order & Session Summary
                </h3>
                <p>
                  <span className="text-[#6E6A6A]">Programme:</span>{' '}
                  <strong className="text-[#241D1B]">{submittedRecord.serviceTitle}</strong>
                </p>
                <p>
                  <span className="text-[#6E6A6A]">Session Length & Format:</span> 50 minutes ·{' '}
                  {submittedRecord.data.sessionFormat === 'online'
                    ? 'Online'
                    : 'In-Person on Request'}
                </p>
                <p>
                  <span className="text-[#6E6A6A]">Schedule Preference:</span>{' '}
                  {submittedRecord.data.preferredTimeWindow}
                </p>
                <p>
                  <span className="text-[#6E6A6A]">Spiritual Interventions:</span>{' '}
                  {submittedRecord.data.incorporateSpiritualInterventions ? 'Included' : 'Not requested'}
                </p>
                <p>
                  <span className="text-[#6E6A6A]">Talking Therapy:</span>{' '}
                  {submittedRecord.data.incorporateTalkingTherapy ? 'Included' : 'Not requested'}
                </p>
              </div>

              <div className="bg-[#FAF6E8] rounded-xl p-6 space-y-3 text-sm">
                <h3 className="font-serif text-lg font-bold text-[#241D1B]">
                  4. Account Details for Payment
                </h3>
                <p className="text-xs text-[#4A4240]">
                  Sessions must be paid in full in advance or before each session by bank transfer:
                </p>
                <p>
                  <span className="text-[#6E6A6A]">Account Name:</span>{' '}
                  <strong className="text-[#241D1B]">{HOLNES_CONTACT.payment.accountName}</strong>
                </p>
                <p className="tabular-nums">
                  <span className="text-[#6E6A6A]">Account Number:</span>{' '}
                  <strong className="text-[#241D1B]">{HOLNES_CONTACT.payment.accountNumber}</strong>
                </p>
                <p className="tabular-nums">
                  <span className="text-[#6E6A6A]">Sort Code:</span>{' '}
                  <strong className="text-[#241D1B]">{HOLNES_CONTACT.payment.sortCode}</strong>
                </p>
              </div>
            </div>

            <div className="border-t border-neutral-200 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#6E6A6A] mb-1">
                  Client Signature & Date
                </p>
                {submittedRecord.data.signatureMode === 'draw' &&
                submittedRecord.data.signatureDataUrl ? (
                  <img
                    src={submittedRecord.data.signatureDataUrl}
                    alt="Client signature"
                    className="h-14 border border-neutral-200 rounded bg-white px-2"
                  />
                ) : (
                  <p className="font-signature text-3xl text-[#241D1B]">
                    {submittedRecord.data.clientTypedName}
                  </p>
                )}
                <p className="text-xs text-[#4A4240] mt-1">
                  Signed by {submittedRecord.data.clientTypedName} on {submittedRecord.data.signedDate}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-[#6E6A6A] mb-1">
                  Counsellor & Practice
                </p>
                <p className="font-signature text-3xl text-[#740000]">Ronke Adebajo</p>
                <p className="text-xs text-[#4A4240] mt-1">
                  {HOLNES_CONTACT.organisationTitle} · {HOLNES_CONTACT.telephone} ·{' '}
                  {HOLNES_CONTACT.email}
                </p>
              </div>
            </div>

            <div className="pt-4 flex justify-end no-print">
              <button
                type="button"
                onClick={handleResetSubmission}
                className="text-xs font-semibold text-[#740000] hover:underline cursor-pointer"
              >
                Submit another intake or update details
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Part A: Full Holnes Contract — Counselling & Coaching Agreement (from uploaded PDF) */}
            <section
              aria-labelledby="agreement-heading"
              className="bg-white border border-[#241D1B]/12 rounded-2xl overflow-hidden"
            >
              <div className="bg-[#FAF6E8] px-6 sm:px-8 py-5 border-b border-[#740000]/12 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-[#740000]" aria-hidden="true" />
                  <div>
                    <h2 id="agreement-heading" className="font-serif text-xl sm:text-2xl font-bold text-[#241D1B]">
                      {CONTRACT_INTRO.title}
                    </h2>
                    <p className="text-xs text-[#6E6A6A]">
                      {CONTRACT_INTRO.umbrella}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowFullContract((prev) => !prev)}
                  aria-expanded={showFullContract}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#740000] bg-white border border-[#740000]/25 rounded-lg hover:bg-[#740000]/5 transition-colors cursor-pointer"
                >
                  <span>{showFullContract ? 'Collapse Terms' : 'Read Full Agreement'}</span>
                  {showFullContract ? (
                    <ChevronUp className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {showFullContract && (
                <div className="px-6 sm:px-8 py-8 space-y-8 text-sm leading-relaxed text-[#4A4240]">
                  <div className="space-y-3">
                    {CONTRACT_INTRO.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>

                  {CONTRACT_SECTIONS.map((sec) => (
                    <div key={sec.id} className="pt-5 border-t border-neutral-200 space-y-3">
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#241D1B]">
                        {sec.number ? `${sec.number}. ${sec.title}` : sec.title}
                      </h3>
                      {sec.paragraphs.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                      {sec.bullets && sec.bullets.length > 0 && (
                        <ul className="list-disc pl-5 space-y-2">
                          {sec.bullets.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}

                  {/* Consent for GDPR */}
                  <div className="pt-6 border-t border-neutral-200 space-y-5">
                    <div className="flex items-center gap-2 text-[#740000]">
                      <Shield className="w-5 h-5" aria-hidden="true" />
                      <h3 className="font-serif text-xl font-bold text-[#241D1B]">
                        Consent for GDPR
                      </h3>
                    </div>
                    {GDPR_SECTIONS.map((gdpr) => (
                      <div key={gdpr.id} className="space-y-2.5">
                        <h4 className="font-serif text-base font-bold text-[#241D1B]">
                          {gdpr.title}
                        </h4>
                        {gdpr.paragraphs.map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Contact Details from PDF Page 4 */}
                  <div className="bg-[#FAF6E8] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm">
                    <div>
                      <p className="font-bold text-[#241D1B]">{HOLNES_CONTACT.organisationTitle}</p>
                      <p className="text-[#4A4240]">
                        Telephone: {HOLNES_CONTACT.telephone} · Email: {HOLNES_CONTACT.email}
                      </p>
                    </div>
                    <p className="font-semibold text-[#740000]">{HOLNES_CONTACT.tagline}</p>
                  </div>
                </div>
              )}
            </section>

            {/* Part B: Interactive Multi-Step Intake & Order Form (styled in Holnes #F5ECC7 cream container) */}
            <section id="intake-form" className="scroll-mt-24" aria-labelledby="intake-form-heading">
              <div className="mb-6">
                <h2
                  id="intake-form-heading"
                  className="font-serif text-2xl sm:text-3xl font-bold text-[#241D1B] mb-2"
                >
                  Client Intake & Session Order
                </h2>
                <p className="text-sm text-[#4A4240] max-w-2xl">
                  Before we begin working together, this form helps us understand your personal
                  details, current wellbeing, and how we can support you safely under the{' '}
                  {HOLNES_CONTACT.ethicalBody} ethical framework.
                </p>
              </div>

              <div className="bg-[#F5ECC7]/55 border border-[#740000]/15 rounded-2xl p-6 sm:p-10">
                {/* Progress Status (matching Balm & Nook's "Page X out of N") */}
                <div className="mb-8">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#740000] mb-2">
                    <span role="status">
                      Page {step} out of {INTAKE_STEP_TITLES.length}
                    </span>
                    <span className="text-[#241D1B]">{INTAKE_STEP_TITLES[step - 1]}</span>
                  </div>
                  <div className="h-1.5 bg-white/80 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#740000] transition-all duration-200"
                      style={{ width: `${(step / INTAKE_STEP_TITLES.length) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Step 1: Service & Session Order */}
                {step === 1 && (
                  <div className="space-y-6">
                    <h3 className="font-serif text-2xl font-bold text-[#241D1B]">
                      Select Your Programme or Session
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {HOLNES_OFFERINGS.map((offering) => {
                        const isSelected = formData.selectedServiceId === offering.id;
                        return (
                          <button
                            key={offering.id}
                            type="button"
                            onClick={() => updateField('selectedServiceId', offering.id)}
                            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-white border-[#740000] ring-1 ring-[#740000]'
                                : 'bg-white/80 border-neutral-300 hover:border-[#740000]/50'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-serif text-base font-bold text-[#241D1B]">
                                {offering.shortLabel}
                              </span>
                              {isSelected && (
                                <span className="w-5 h-5 rounded-full bg-[#740000] text-white flex items-center justify-center shrink-0">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#6E6A6A] mt-1">
                              {offering.duration} · {offering.format}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                    {errors.selectedServiceId && (
                      <p className="text-xs font-medium text-[#740000]">
                        {errors.selectedServiceId}
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="intake-format"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Session Format
                        </label>
                        <select
                          id="intake-format"
                          value={formData.sessionFormat}
                          onChange={(e) =>
                            updateField(
                              'sessionFormat',
                              e.target.value as IntakeFormData['sessionFormat']
                            )
                          }
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        >
                          <option value="online">Online (50 minutes standard)</option>
                          <option value="in-person-request">
                            In-Person on Request (additional location cost may apply)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="intake-frequency"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Preferred Frequency
                        </label>
                        <select
                          id="intake-frequency"
                          value={formData.sessionFrequency}
                          onChange={(e) =>
                            updateField(
                              'sessionFrequency',
                              e.target.value as IntakeFormData['sessionFrequency']
                            )
                          }
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        >
                          <option value="weekly">Weekly</option>
                          <option value="fortnightly">Fortnightly</option>
                          <option value="programme-block">6-Week Programme Cohort</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="intake-time"
                        className="block text-sm font-medium text-[#241D1B] mb-1.5"
                      >
                        Preferred Day / Time Window <span className="text-[#740000]">*</span>
                      </label>
                      <select
                        id="intake-time"
                        value={formData.preferredTimeWindow}
                        onChange={(e) => updateField('preferredTimeWindow', e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                      >
                        <option>Weekday mornings (09:00–12:00)</option>
                        <option>Weekday afternoons (12:00–17:00)</option>
                        <option>Weekday evenings (17:00–20:00)</option>
                        <option>Saturday mornings (09:30–13:00)</option>
                      </select>
                      {errors.preferredTimeWindow && (
                        <p className="text-xs font-medium text-[#740000] mt-1">
                          {errors.preferredTimeWindow}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Personal Details (Exact fields from PDF Page 5) */}
                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-[#241D1B]">
                        Personal Details
                      </h3>
                      <p className="text-xs text-[#4A4240] mt-1">
                        Stored securely under GDPR and never included in anonymised session notes.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="intake-fullname"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Full Name <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-fullname"
                          type="text"
                          value={formData.fullName}
                          onChange={(e) => updateField('fullName', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="Your full legal name"
                        />
                        {errors.fullName && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="intake-dob"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Date of Birth <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-dob"
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={(e) => updateField('dateOfBirth', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        />
                        {errors.dateOfBirth && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.dateOfBirth}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="intake-address"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Address <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-address"
                          type="text"
                          value={formData.address}
                          onChange={(e) => updateField('address', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="Street, town or city"
                        />
                        {errors.address && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.address}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="intake-postcode"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Postcode <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-postcode"
                          type="text"
                          value={formData.postcode}
                          onChange={(e) => updateField('postcode', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="e.g. SW1A 1AA"
                        />
                        {errors.postcode && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.postcode}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <label
                          htmlFor="intake-tel"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Telephone Number
                        </label>
                        <input
                          id="intake-tel"
                          type="tel"
                          value={formData.telephoneNumber}
                          onChange={(e) => updateField('telephoneNumber', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="Optional landline"
                        />
                        {errors.telephoneNumber && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.telephoneNumber}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="intake-mobile"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Mobile Number <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-mobile"
                          type="tel"
                          value={formData.mobileNumber}
                          onChange={(e) => updateField('mobileNumber', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="+44 7..."
                        />
                        {errors.mobileNumber && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.mobileNumber}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="intake-email"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Email Address <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-email"
                          type="email"
                          value={formData.emailAddress}
                          onChange={(e) => updateField('emailAddress', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="you@example.com"
                        />
                        {errors.emailAddress && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.emailAddress}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="intake-gp-name"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          GP’s Name
                        </label>
                        <input
                          id="intake-gp-name"
                          type="text"
                          value={formData.gpName}
                          onChange={(e) => updateField('gpName', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="Doctor or GP name"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="intake-gp-contact"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          GP’s Contact Details
                        </label>
                        <input
                          id="intake-gp-contact"
                          type="text"
                          value={formData.gpContactDetails}
                          onChange={(e) => updateField('gpContactDetails', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="Surgery name & phone number"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="intake-medication"
                        className="block text-sm font-medium text-[#241D1B] mb-1.5"
                      >
                        Medication (if applicable)
                      </label>
                      <input
                        id="intake-medication"
                        type="text"
                        value={formData.medication}
                        onChange={(e) => updateField('medication', e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="List current prescribed medication or write 'None'"
                      />
                    </div>
                  </div>
                )}

                {/* Step 3: Wellbeing, Safeguarding & Therapy Preferences */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-[#241D1B]">
                        Wellbeing & Therapeutic Preferences
                      </h3>
                      <p className="text-xs text-[#4A4240] mt-1">
                        Helps us tailor spiritual interventions, talking therapy, and safeguarding
                        care responsibly.
                      </p>
                    </div>

                    <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-3">
                      <p className="text-sm font-semibold text-[#241D1B]">
                        Session Approach (Section 3 of Agreement)
                      </p>
                      <label className="flex items-start gap-3 text-sm text-[#4A4240] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.incorporateTalkingTherapy}
                          onChange={(e) =>
                            updateField('incorporateTalkingTherapy', e.target.checked)
                          }
                          className="mt-1 accent-[#740000] w-4 h-4"
                        />
                        <span>
                          Incorporate <strong>talking therapy</strong> and NLP coaching techniques
                          into my sessions.
                        </span>
                      </label>
                      <label className="flex items-start gap-3 text-sm text-[#4A4240] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.incorporateSpiritualInterventions}
                          onChange={(e) =>
                            updateField('incorporateSpiritualInterventions', e.target.checked)
                          }
                          className="mt-1 accent-[#740000] w-4 h-4"
                        />
                        <span>
                          Incorporate <strong>spiritual interventions</strong> into my sessions as
                          required.
                        </span>
                      </label>
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-[#241D1B] mb-2">
                        Are you a UK resident? <span className="text-[#740000]">*</span>
                      </span>
                      <div className="flex items-center gap-6">
                        {(['yes', 'no'] as const).map((choice) => (
                          <label
                            key={choice}
                            className="inline-flex items-center gap-2 text-sm text-[#241D1B] cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="uk-resident"
                              value={choice}
                              checked={formData.isUkResident === choice}
                              onChange={() => updateField('isUkResident', choice)}
                              className="accent-[#740000] w-4 h-4"
                            />
                            <span className="capitalize">{choice}</span>
                          </label>
                        ))}
                      </div>
                      {errors.isUkResident && (
                        <p className="text-xs font-medium text-[#740000] mt-1">
                          {errors.isUkResident}
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="block text-sm font-medium text-[#241D1B] mb-2">
                        Areas You Would Like to Focus On
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {FOCUS_AREA_OPTIONS.map((area) => {
                          const active = formData.primaryFocusAreas.includes(area);
                          return (
                            <button
                              key={area}
                              type="button"
                              onClick={() => toggleFocusArea(area)}
                              className={`text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                                active
                                  ? 'bg-[#740000] text-white border-[#740000]'
                                  : 'bg-white text-[#4A4240] border-neutral-300 hover:border-[#740000]'
                              }`}
                            >
                              {area}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="intake-goals"
                        className="block text-sm font-medium text-[#241D1B] mb-1.5"
                      >
                        What brings you to Holnes & what outcomes are you hoping for?{' '}
                        <span className="text-[#740000]">*</span>
                      </label>
                      <textarea
                        id="intake-goals"
                        rows={4}
                        value={formData.currentGoalsAndContext}
                        onChange={(e) => updateField('currentGoalsAndContext', e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="Share briefly what you are navigating and what wholeness looks like for you..."
                      />
                      {errors.currentGoalsAndContext && (
                        <p className="text-xs font-medium text-[#740000] mt-1">
                          {errors.currentGoalsAndContext}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="intake-emergency"
                        className="block text-sm font-medium text-[#241D1B] mb-1.5"
                      >
                        Emergency Contact (Name & Phone)
                      </label>
                      <input
                        id="intake-emergency"
                        type="text"
                        value={formData.emergencyContactNameAndPhone}
                        onChange={(e) =>
                          updateField('emergencyContactNameAndPhone', e.target.value)
                        }
                        className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        placeholder="Trusted contact in case of emergency"
                      />
                    </div>

                    <div className="bg-white/90 border border-[#740000]/20 rounded-xl p-4 flex items-start gap-3 text-xs text-[#4A4240]">
                      <AlertCircle className="w-4 h-4 text-[#740000] shrink-0 mt-0.5" aria-hidden="true" />
                      <p>
                        <strong>Safeguarding & Urgent Support:</strong> Counselling and coaching are
                        not emergency or crisis services. If you are in immediate distress in the UK,
                        please contact NHS 111, Samaritans (116 123), or emergency services (999).
                      </p>
                    </div>
                  </div>
                )}

                {/* Step 4: Client's Consent, Digital Signature & Payment Details (PDF Pages 5-6) */}
                {step === 4 && (
                  <div className="space-y-7">
                    <div>
                      <h3 className="font-serif text-2xl font-bold text-[#241D1B]">
                        Client’s Consent & Payment Details
                      </h3>
                      <p className="text-xs text-[#4A4240] mt-1">
                        Please confirm each statement below and sign to complete your agreement.
                      </p>
                    </div>

                    {/* Exact Consent Checkboxes from PDF Page 5 */}
                    <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
                      <label className="flex items-start gap-3 text-sm text-[#4A4240] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.readAndUnderstoodAgreement}
                          onChange={(e) =>
                            updateField('readAndUnderstoodAgreement', e.target.checked)
                          }
                          className="mt-1 accent-[#740000] w-4 h-4 shrink-0"
                        />
                        <span>{CONSENT_STATEMENTS[0]}</span>
                      </label>
                      {errors.readAndUnderstoodAgreement && (
                        <p className="text-xs font-medium text-[#740000] pl-7">
                          {errors.readAndUnderstoodAgreement}
                        </p>
                      )}

                      <label className="flex items-start gap-3 text-sm text-[#4A4240] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.confirmedPersonalInfoAccurate}
                          onChange={(e) =>
                            updateField('confirmedPersonalInfoAccurate', e.target.checked)
                          }
                          className="mt-1 accent-[#740000] w-4 h-4 shrink-0"
                        />
                        <span>{CONSENT_STATEMENTS[1]}</span>
                      </label>
                      {errors.confirmedPersonalInfoAccurate && (
                        <p className="text-xs font-medium text-[#740000] pl-7">
                          {errors.confirmedPersonalInfoAccurate}
                        </p>
                      )}

                      <label className="flex items-start gap-3 text-sm text-[#4A4240] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.consentedSevenYearRetention}
                          onChange={(e) =>
                            updateField('consentedSevenYearRetention', e.target.checked)
                          }
                          className="mt-1 accent-[#740000] w-4 h-4 shrink-0"
                        />
                        <span>{CONSENT_STATEMENTS[2]}</span>
                      </label>
                      {errors.consentedSevenYearRetention && (
                        <p className="text-xs font-medium text-[#740000] pl-7">
                          {errors.consentedSevenYearRetention}
                        </p>
                      )}

                      <label className="flex items-start gap-3 text-sm text-[#4A4240] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.confirmedPaymentTerms12Hours}
                          onChange={(e) =>
                            updateField('confirmedPaymentTerms12Hours', e.target.checked)
                          }
                          className="mt-1 accent-[#740000] w-4 h-4 shrink-0"
                        />
                        <span>
                          I understand that fees are payable in full in advance by bank transfer and
                          that cancellations with less than 12 hours’ notice incur the full session
                          fee.
                        </span>
                      </label>
                      {errors.confirmedPaymentTerms12Hours && (
                        <p className="text-xs font-medium text-[#740000] pl-7">
                          {errors.confirmedPaymentTerms12Hours}
                        </p>
                      )}
                    </div>

                    {/* Client Name, Date & Counsellor Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="intake-client-name"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Client’s Name <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-client-name"
                          type="text"
                          value={formData.clientTypedName}
                          onChange={(e) => updateField('clientTypedName', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                          placeholder="Full name of client"
                        />
                        {errors.clientTypedName && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.clientTypedName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="intake-signed-date"
                          className="block text-sm font-medium text-[#241D1B] mb-1.5"
                        >
                          Date <span className="text-[#740000]">*</span>
                        </label>
                        <input
                          id="intake-signed-date"
                          type="date"
                          value={formData.signedDate}
                          onChange={(e) => updateField('signedDate', e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border border-neutral-300 bg-white text-sm text-[#241D1B] focus:outline-none focus:border-[#740000]"
                        />
                        {errors.signedDate && (
                          <p className="text-xs font-medium text-[#740000] mt-1">
                            {errors.signedDate}
                          </p>
                        )}
                      </div>
                    </div>

                    <SignaturePad
                      mode={formData.signatureMode}
                      onModeChange={(mode) => updateField('signatureMode', mode)}
                      typedName={formData.clientTypedName}
                      dataUrl={formData.signatureDataUrl}
                      onChangeDataUrl={(url) => updateField('signatureDataUrl', url)}
                      error={errors.signatureDataUrl}
                    />

                    {/* Section 4. Account Details for Payment (verbatim PDF Page 6) */}
                    <div className="bg-white border border-[#241D1B]/15 rounded-xl p-6 space-y-4">
                      <div>
                        <h4 className="font-serif text-lg font-bold text-[#241D1B]">
                          4. Account Details for Payment
                        </h4>
                        <p className="text-xs text-[#6E6A6A] mt-0.5">
                          Please pay in full in advance or before each session via bank transfer.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                        <div className="bg-[#FAF6E8] rounded-lg p-3.5">
                          <p className="text-xs text-[#6E6A6A]">Account Name</p>
                          <p className="font-semibold text-[#241D1B] mt-0.5">
                            {HOLNES_CONTACT.payment.accountName}
                          </p>
                        </div>

                        <div className="bg-[#FAF6E8] rounded-lg p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs text-[#6E6A6A]">Account Number</p>
                            <p className="font-semibold text-[#241D1B] tabular-nums mt-0.5">
                              {HOLNES_CONTACT.payment.accountNumber}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy('acc', HOLNES_CONTACT.payment.accountNumber)
                            }
                            aria-label="Copy account number"
                            className="p-2 rounded text-[#740000] hover:bg-white transition-colors cursor-pointer"
                          >
                            {copiedField === 'acc' ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        <div className="bg-[#FAF6E8] rounded-lg p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs text-[#6E6A6A]">Sort Code</p>
                            <p className="font-semibold text-[#241D1B] tabular-nums mt-0.5">
                              {HOLNES_CONTACT.payment.sortCode}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy('sort', HOLNES_CONTACT.payment.sortCode)}
                            aria-label="Copy sort code"
                            className="p-2 rounded text-[#740000] hover:bg-white transition-colors cursor-pointer"
                          >
                            {copiedField === 'sort' ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Controls */}
                <div className="mt-8 pt-6 border-t border-[#740000]/15 flex items-center justify-between gap-4">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={handleBack}
                      className="px-6 py-3 text-sm font-semibold text-[#241D1B] bg-white border border-neutral-300 hover:border-[#241D1B] rounded transition-colors cursor-pointer"
                    >
                      Previous
                    </button>
                  ) : (
                    <span className="text-xs text-[#6E6A6A]">
                      Step {step} of {INTAKE_STEP_TITLES.length}
                    </span>
                  )}

                  {step < INTAKE_STEP_TITLES.length ? (
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-8 py-3 text-sm font-semibold text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      className="px-8 py-3 text-sm font-semibold text-white bg-[#740000] hover:bg-[#5A0000] rounded transition-colors cursor-pointer"
                    >
                      Sign & Submit Intake
                    </button>
                  )}
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
