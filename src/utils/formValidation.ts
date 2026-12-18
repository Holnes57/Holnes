export interface IntakeFormData {
  // Step 1: Order / Service selection
  selectedServiceId: string;
  sessionFormat: 'online' | 'in-person-request';
  sessionFrequency: 'weekly' | 'fortnightly' | 'programme-block';
  preferredTimeWindow: string;
  // Step 2: Personal Details (from uploaded PDF Page 5)
  fullName: string;
  dateOfBirth: string;
  address: string;
  postcode: string;
  telephoneNumber: string;
  mobileNumber: string;
  emailAddress: string;
  gpName: string;
  gpContactDetails: string;
  medication: string;
  // Step 3: Therapeutic preferences & wellbeing context
  incorporateSpiritualInterventions: boolean;
  incorporateTalkingTherapy: boolean;
  isUkResident: 'yes' | 'no' | '';
  primaryFocusAreas: string[];
  currentGoalsAndContext: string;
  emergencyContactNameAndPhone: string;
  // Step 4: Consent & Signature (from uploaded PDF Page 5-6)
  readAndUnderstoodAgreement: boolean;
  confirmedPersonalInfoAccurate: boolean;
  consentedSevenYearRetention: boolean;
  confirmedPaymentTerms12Hours: boolean;
  clientTypedName: string;
  signatureMode: 'draw' | 'type';
  signatureDataUrl: string;
  signedDate: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 7 && digits.length <= 16;
}

export function validateIntakeStep(step: number, data: IntakeFormData): ValidationResult {
  const errors: Record<string, string> = {};

  if (step === 1) {
    if (!data.selectedServiceId.trim()) {
      errors.selectedServiceId = 'Please select a counselling or coaching programme.';
    }
    if (!data.preferredTimeWindow.trim()) {
      errors.preferredTimeWindow = 'Please choose your preferred session day or time window.';
    }
  }

  if (step === 2) {
    if (!data.fullName.trim()) {
      errors.fullName = 'Full name is required.';
    }
    if (!data.dateOfBirth.trim()) {
      errors.dateOfBirth = 'Date of birth is required.';
    }
    if (!data.address.trim()) {
      errors.address = 'Address is required.';
    }
    if (!data.postcode.trim()) {
      errors.postcode = 'Postcode is required.';
    }
    if (!data.mobileNumber.trim() && !data.telephoneNumber.trim()) {
      errors.mobileNumber = 'Please provide at least a mobile or telephone number.';
    } else if (data.mobileNumber.trim() && !isValidPhone(data.mobileNumber)) {
      errors.mobileNumber = 'Please enter a valid mobile number (7–16 digits).';
    } else if (data.telephoneNumber.trim() && !isValidPhone(data.telephoneNumber)) {
      errors.telephoneNumber = 'Please enter a valid telephone number (7–16 digits).';
    }
    if (!data.emailAddress.trim()) {
      errors.emailAddress = 'Email address is required.';
    } else if (!isValidEmail(data.emailAddress)) {
      errors.emailAddress = 'Please enter a valid email address.';
    }
  }

  if (step === 3) {
    if (!data.isUkResident) {
      errors.isUkResident = 'Please indicate whether you are a UK resident.';
    }
    if (!data.currentGoalsAndContext.trim() || data.currentGoalsAndContext.trim().length < 10) {
      errors.currentGoalsAndContext =
        'Please share a brief note (at least 10 characters) on what brings you to Holnes and your desired outcomes.';
    }
  }

  if (step === 4) {
    if (!data.readAndUnderstoodAgreement) {
      errors.readAndUnderstoodAgreement = 'Please confirm you have read and understood the agreement.';
    }
    if (!data.confirmedPersonalInfoAccurate) {
      errors.confirmedPersonalInfoAccurate = 'Please confirm your personal information is accurate.';
    }
    if (!data.consentedSevenYearRetention) {
      errors.consentedSevenYearRetention = 'Please confirm GDPR record storage consent (7 years).';
    }
    if (!data.confirmedPaymentTerms12Hours) {
      errors.confirmedPaymentTerms12Hours =
        'Please acknowledge the advance bank transfer and 12-hour cancellation policy.';
    }
    if (!data.clientTypedName.trim()) {
      errors.clientTypedName = "Client's name is required for signing.";
    }
    if (data.signatureMode === 'draw' && !data.signatureDataUrl.trim()) {
      errors.signatureDataUrl = 'Please draw your signature or switch to Type signature.';
    }
    if (!data.signedDate.trim()) {
      errors.signedDate = 'Signature date is required.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatAgreementCopyText(
  data: IntakeFormData,
  serviceTitle: string,
  referenceCode: string
): string {
  return [
    'HOLNES CONTRACT — COUNSELLING & COACHING AGREEMENT',
    'HOLNES IS AN UMBRELLA COMPANY OF STORY BEFORE GLORY.',
    `Reference: ${referenceCode}`,
    `Date Signed: ${data.signedDate}`,
    '',
    '--- SELECTED PROGRAMME / ORDER ---',
    `Programme: ${serviceTitle}`,
    `Format: ${data.sessionFormat === 'online' ? 'Online (50 minutes)' : 'In-Person on Request (additional location cost may apply)'}`,
    `Frequency: ${data.sessionFrequency}`,
    `Preferred Time Window: ${data.preferredTimeWindow}`,
    `Spiritual Interventions: ${data.incorporateSpiritualInterventions ? 'Yes (incorporated as required)' : 'No'}`,
    `Talking Therapy: ${data.incorporateTalkingTherapy ? 'Yes (incorporated as required)' : 'No'}`,
    '',
    '--- PERSONAL DETAILS ---',
    `Full Name: ${data.fullName}`,
    `Date of Birth: ${data.dateOfBirth}`,
    `Address: ${data.address}`,
    `Postcode: ${data.postcode}`,
    `Telephone: ${data.telephoneNumber || 'N/A'}`,
    `Mobile: ${data.mobileNumber || 'N/A'}`,
    `Email Address: ${data.emailAddress}`,
    `UK Resident: ${data.isUkResident.toUpperCase()}`,
    `GP Name: ${data.gpName || 'Not provided'}`,
    `GP Contact Details: ${data.gpContactDetails || 'Not provided'}`,
    `Medication: ${data.medication || 'None disclosed'}`,
    '',
    '--- CLIENT CONSENT & GDPR ---',
    '- Confirmed read and understood the Holnes Counselling & Coaching Agreement (Sections 1-4).',
    '- Confirmed all personal information provided is accurate and correct.',
    '- Consented to secure storage of session records for 7 years (ANLP Ethical Framework & GDPR).',
    '- Acknowledged 12 hours cancellation notice and advance bank transfer terms.',
    `Client Name: ${data.clientTypedName}`,
    `Counsellor Name: Ronke Adebajo (Holnes – Coaching & Counselling)`,
    '',
    '--- ACCOUNT DETAILS FOR PAYMENT ---',
    'Account Name: Story Before Glory (Holnes Coaching & Counselling is an umbrella company)',
    'Account Number: 67333710',
    'Sort Code: 040006',
    '',
    'Contact: +44 7403892201 | info@holnes.co.uk | @Holnes_cc',
    'HOLNES – HEAL • HARMONISE • HOLISTIC',
  ].join('\n');
}

export function generateReferenceCode(prefix: 'HLN'): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${num}`;
}
