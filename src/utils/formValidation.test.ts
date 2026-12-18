import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatAgreementCopyText,
  isValidEmail,
  isValidPhone,
  validateIntakeStep,
  type IntakeFormData,
} from './formValidation';

function makeValidIntake(): IntakeFormData {
  return {
    selectedServiceId: 'healing-inner-self',
    sessionFormat: 'online',
    sessionFrequency: 'weekly',
    preferredTimeWindow: 'Weekday mornings (09:00–12:00)',
    fullName: 'Amara Okafor',
    dateOfBirth: '1991-04-12',
    address: '14 Meadowbrook Gardens, London',
    postcode: 'SW1A 1AA',
    telephoneNumber: '',
    mobileNumber: '+44 7700 900123',
    emailAddress: 'amara@example.com',
    gpName: 'Dr. Patel',
    gpContactDetails: 'Oakwood Surgery, 020 7946 0192',
    medication: 'None',
    incorporateSpiritualInterventions: true,
    incorporateTalkingTherapy: true,
    isUkResident: 'yes',
    primaryFocusAreas: ['Emotional healing', 'Boundaries'],
    currentGoalsAndContext: 'Seeking calm, emotional clarity, and deeper inner harmony.',
    emergencyContactNameAndPhone: 'Tunde Okafor, +44 7700 900456',
    readAndUnderstoodAgreement: true,
    confirmedPersonalInfoAccurate: true,
    consentedSevenYearRetention: true,
    confirmedPaymentTerms12Hours: true,
    clientTypedName: 'Amara Okafor',
    signatureMode: 'type',
    signatureDataUrl: '',
    signedDate: '2026-12-17',
  };
}

test('email and phone helpers validate correctly', () => {
  assert.equal(isValidEmail('info@holnes.co.uk'), true);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidPhone('+44 7403892201'), true);
  assert.equal(isValidPhone('123'), false);
});

test('intake step 2 requires full personal details and valid email/phone', () => {
  const valid = makeValidIntake();
  assert.equal(validateIntakeStep(2, valid).valid, true);

  const missing = { ...valid, fullName: '', emailAddress: 'bad', mobileNumber: '' };
  const result = validateIntakeStep(2, missing);
  assert.equal(result.valid, false);
  assert.ok(result.errors.fullName);
  assert.ok(result.errors.emailAddress);
  assert.ok(result.errors.mobileNumber);
});

test('intake step 4 requires all consent checkboxes and signature', () => {
  const valid = makeValidIntake();
  assert.equal(validateIntakeStep(4, valid).valid, true);

  const drawMissingSig = { ...valid, signatureMode: 'draw' as const, signatureDataUrl: '' };
  const res = validateIntakeStep(4, drawMissingSig);
  assert.equal(res.valid, false);
  assert.ok(res.errors.signatureDataUrl);

  const unchecked = { ...valid, consentedSevenYearRetention: false };
  assert.equal(validateIntakeStep(4, unchecked).valid, false);
});

test('formatAgreementCopyText includes uploaded PDF payment details and umbrella notice', () => {
  const copy = formatAgreementCopyText(
    makeValidIntake(),
    'Healing the Inner Self (1–1 Therapeutic Programme)',
    'HLN-104920'
  );
  assert.match(copy, /STORY BEFORE GLORY/i);
  assert.match(copy, /67333710/);
  assert.match(copy, /040006/);
  assert.match(copy, /\+44 7403892201/);
  assert.match(copy, /Amara Okafor/);
});
