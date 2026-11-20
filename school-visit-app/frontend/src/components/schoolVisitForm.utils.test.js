import test from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyForm,
  handleFormModeChange,
  handleFormNewSchoolToggle,
  handleFormStateChange,
  isPlaceholderDots,
  isSchoolVisit,
  normalizeFormState,
  validateAllSteps,
  validateStep1,
  validateStep2,
  validateStep3,
  PURPOSE_GUIDES,
} from './schoolVisitForm.utils.js';

const mockSchools = [
  {
    state: 'Telangana/AP',
    schoolName: 'Hyderabad Public School',
    city: 'Hyderabad',
    pointOfContact: 'Principal Sharma',
    designation: 'Principal',
    contactNo: '9876543210',
    email: 'hps@example.com',
    course: 'STEM Robotics',
  },
  {
    state: 'Karnataka',
    schoolName: 'Bangalore Model School',
    city: 'Bangalore',
    pointOfContact: 'Vice Principal Rao',
    designation: 'VP',
    contactNo: '9123456780',
    email: 'bms@example.com',
    course: 'OpenCode 3.0',
  },
];

// Test 1: School Visit never switches to Work Context without explicit user action
test('1. School Visit never switches to Work Context without explicit user action', () => {
  const defaults = emptyForm({ name: 'Karthik', email: 'karthik@superteacher.in' });
  assert.equal(isSchoolVisit(defaults.workMode), true);
  assert.equal(defaults.workMode, 'School Visit');

  // Passing undefined, null, or empty string safely defaults to School Visit
  assert.equal(isSchoolVisit(undefined), true);
  assert.equal(isSchoolVisit(null), true);
  assert.equal(isSchoolVisit(''), true);
  assert.equal(isSchoolVisit('School Visit'), true);
  assert.equal(isSchoolVisit('school visit'), true);
  assert.equal(isSchoolVisit('  School Visit  '), true);

  // Only explicit non-school values return false
  assert.equal(isSchoolVisit('Work From Home'), false);
  assert.equal(isSchoolVisit('Travel'), false);
  assert.equal(isSchoolVisit('Other'), false);

  // Normalizing a form with missing or undefined workMode preserves School Visit
  const normalized = normalizeFormState({ schoolName: 'Test School' });
  assert.equal(normalized.workMode, 'School Visit');
  assert.equal(isSchoolVisit(normalized.workMode), true);
});

// Test 2: Valid existing-school reports pass validation
test('2. Valid existing-school reports pass validation', () => {
  const form = {
    ...emptyForm(),
    state: 'Telangana/AP',
    schoolName: 'Hyderabad Public School',
    schoolEmail: 'hps@example.com',
    programManagerName: 'Karthik',
    programManagerEmail: 'karthik@superteacher.in',
    purposeOfVisit: 'Teachers Training',
    visitDate: '2026-11-20',
    workMode: 'School Visit',
    actualWorkDone: 'Conducted 3-hour hands-on teacher training for CS faculty.',
    guidedDetails: {
      topic: 'LMS Lesson Planning',
      grades: 'Grade 3 to 5',
      attendees: '14 teachers',
      handsOn: 'Created 2 sample lesson activities in portal',
      questions: 'Clarified login and reset flow',
      outcome: 'Teachers ready for term 2',
      nextStep: 'Check in next week',
    },
  };

  const validation = validateAllSteps(form, {
    schools: mockSchools,
    hasSchoolMaster: true,
    purposeGuide: PURPOSE_GUIDES['Teachers Training'],
  });

  assert.equal(validation.isValid, true);
  assert.deepEqual(validation.errors, {});
  assert.equal(validation.firstInvalidStep, 0);
});

// Test 3: Valid new-school reports pass validation
test('3. Valid new-school reports pass validation', () => {
  const form = {
    ...emptyForm(),
    isNewSchool: 'true',
    state: 'Tamil Nadu',
    schoolName: 'Chennai Greenfield Academy',
    city: 'Chennai',
    pointOfContact: 'Dr. Swaminathan',
    designation: 'Correspondent',
    contactNo: '9840012345',
    schoolEmail: 'admin@chennaigreenfield.edu',
    programManagerName: 'Karthik',
    programManagerEmail: 'karthik@superteacher.in',
    purposeOfVisit: 'New School Visit / Demo',
    visitDate: '2026-11-20',
    workMode: 'School Visit',
    actualWorkDone: 'Presented STEM Robotics lab curriculum to school management.',
    guidedDetails: {
      requirement: 'Robotics lab for grades 6 to 8',
      demoShown: 'Line follower kit and LMS portal',
      grades: 'Grade 6 to 8',
      peopleMet: 'Correspondent and Academic Director',
      interestLevel: 'High interest, requested proposal',
      questions: 'Commercial terms and trainer support',
      nextStep: 'Send proposal by Monday',
    },
  };

  const validation = validateAllSteps(form, {
    schools: mockSchools,
    hasSchoolMaster: true,
    purposeGuide: PURPOSE_GUIDES['New School Visit / Demo'],
  });

  assert.equal(validation.isValid, true);
  assert.deepEqual(validation.errors, {});
});

// Test 4: Valid internal work reports pass validation without requiring school fields
test('4. Valid internal work reports pass validation without requiring school fields', () => {
  const form = {
    ...emptyForm(),
    workMode: 'Work From Home',
    schoolName: 'Term 2 Curriculum Review & Question Bank Prep', // acts as Work Item
    programManagerName: 'Karthik',
    programManagerEmail: 'karthik@superteacher.in',
    purposeOfVisit: 'Other Works',
    visitDate: '2026-11-20',
    actualWorkDone: 'Reviewed Grade 4 science worksheets and prepared trainer slides.',
    manualReportText: 'true',
    sessionSummary: 'Completed review of 12 chapters and created activity deck.',
    actionItems: 'Share deck with team lead for sign-off.',
  };

  assert.equal(isSchoolVisit(form.workMode), false);

  const step1Errors = validateStep1(form, { schools: mockSchools, hasSchoolMaster: true });
  assert.deepEqual(step1Errors, {}); // does not require state or school email

  const validation = validateAllSteps(form, {
    schools: mockSchools,
    hasSchoolMaster: true,
  });

  assert.equal(validation.isValid, true);
  assert.deepEqual(validation.errors, {});
});

// Test 5: Hidden or irrelevant fields do not block submission
test('5. Hidden or irrelevant fields do not block submission', () => {
  // Existing school report: city, pointOfContact, contactNo are read-only / auto-filled from master;
  // even if empty in a sparse sheet row, they do not block submission if schoolEmail and schoolName are present.
  const form = {
    ...emptyForm(),
    state: 'Telangana/AP',
    schoolName: 'Hyderabad Public School',
    schoolEmail: 'hps@example.com',
    city: '', // omitted in sparse master row
    pointOfContact: '',
    contactNo: '',
    programManagerName: 'Karthik',
    programManagerEmail: 'karthik@superteacher.in',
    purposeOfVisit: 'Admin Related Work',
    visitDate: '2026-11-20',
    workMode: 'School Visit',
    actualWorkDone: 'Met with accounts desk for invoice submission.',
    manualReportText: 'true',
    sessionSummary: 'Submitted invoice for term 1 books and obtained acknowledgement receipt.',
    actionItems: 'Follow up on payment processing in 10 days.',
  };

  const validation = validateAllSteps(form, { schools: mockSchools, hasSchoolMaster: true });
  assert.equal(validation.isValid, true);
});

// Test 6: Validation errors preserve entered values
test('6. Validation errors preserve entered values', () => {
  const form = {
    ...emptyForm(),
    state: 'Telangana/AP',
    schoolName: 'Hyderabad Public School',
    schoolEmail: 'invalid-email-address', // invalid email
    actualWorkDone: 'Conducted classroom visit',
  };

  const step1 = validateStep1(form, { schools: mockSchools, hasSchoolMaster: true });
  assert.equal(Boolean(step1.schoolEmail), true);

  // Form data is NOT mutated by validation
  assert.equal(form.schoolName, 'Hyderabad Public School');
  assert.equal(form.actualWorkDone, 'Conducted classroom visit');
  assert.equal(form.state, 'Telangana/AP');
});

// Test 7: Draft restoration preserves reporting mode
test('7. Draft restoration preserves reporting mode', () => {
  const draftSchool = {
    schoolName: 'Hyderabad Public School',
    state: 'Telangana/AP',
    workMode: 'School Visit',
    purposeOfVisit: 'Teachers Training',
  };

  const restoredSchool = normalizeFormState(draftSchool, { name: 'Karthik', email: 'karthik@superteacher.in' });
  assert.equal(restoredSchool.workMode, 'School Visit');
  assert.equal(isSchoolVisit(restoredSchool.workMode), true);

  // Even if draft was saved with undefined or empty workMode, safely defaults to School Visit
  const draftLegacy = {
    schoolName: 'Bangalore Model School',
    state: 'Karnataka',
  };
  const restoredLegacy = normalizeFormState(draftLegacy);
  assert.equal(restoredLegacy.workMode, 'School Visit');
  assert.equal(isSchoolVisit(restoredLegacy.workMode), true);
});

// Test 8: Plan conversion preserves reporting context
test('8. Plan conversion preserves reporting context', () => {
  const plan = {
    _id: 'plan123',
    state: 'Karnataka',
    schoolName: 'Bangalore Model School',
    city: 'Bangalore',
    pointOfContact: 'Vice Principal Rao',
    contactNo: '9123456780',
    schoolEmail: 'bms@example.com',
    course: 'OpenCode 3.0',
    programManagerName: 'Karthik',
    programManagerEmail: 'karthik@superteacher.in',
    purposeOfVisit: 'Induction Training',
    plannedDate: '2026-11-20T00:00:00.000Z',
    workMode: 'School Visit',
    workPlanned: 'Onboarding session for 5 teachers',
  };

  const form = normalizeFormState({
    sourcePlanId: plan._id,
    state: plan.state,
    schoolName: plan.schoolName,
    city: plan.city,
    pointOfContact: plan.pointOfContact,
    contactNo: plan.contactNo,
    schoolEmail: plan.schoolEmail,
    course: plan.course,
    programManagerName: plan.programManagerName,
    programManagerEmail: plan.programManagerEmail,
    purposeOfVisit: plan.purposeOfVisit,
    visitDate: plan.plannedDate.slice(0, 10),
    workMode: plan.workMode || 'School Visit',
    actualWorkDone: plan.workPlanned,
  });

  assert.equal(form.workMode, 'School Visit');
  assert.equal(isSchoolVisit(form.workMode), true);
  assert.equal(form.schoolName, 'Bangalore Model School');
  assert.equal(form.state, 'Karnataka');
});

// Test 9: Data preservation across state, school, and mode updates
test('9. Data preservation across state, school, and mode updates', () => {
  const original = {
    ...emptyForm(),
    state: 'Telangana/AP',
    schoolName: 'Hyderabad Public School',
    city: 'Hyderabad',
    pointOfContact: 'Principal Sharma',
    schoolEmail: 'hps@example.com',
    purposeOfVisit: 'Teachers Training',
    visitDate: '2026-11-20',
    actualWorkDone: 'Detailed training notes...',
    sessionSummary: 'Session was successful...',
    remarks: 'Principal requested follow-up next quarter.',
  };

  // Changing mode preserves all entered text and notes
  const switchedToWfh = handleFormModeChange(original, 'Work From Home');
  assert.equal(switchedToWfh.workMode, 'Work From Home');
  assert.equal(switchedToWfh.schoolName, 'Hyderabad Public School');
  assert.equal(switchedToWfh.actualWorkDone, 'Detailed training notes...');
  assert.equal(switchedToWfh.sessionSummary, 'Session was successful...');

  // Switching back to School Visit keeps everything intact
  const switchedBack = handleFormModeChange(switchedToWfh, 'School Visit');
  assert.equal(switchedBack.workMode, 'School Visit');
  assert.equal(isSchoolVisit(switchedBack.workMode), true);
  assert.equal(switchedBack.schoolName, 'Hyderabad Public School');
  assert.equal(switchedBack.schoolEmail, 'hps@example.com');

  // Toggling New School preserves existing contact details rather than wiping them
  const toggledNew = handleFormNewSchoolToggle(original, 'true');
  assert.equal(toggledNew.isNewSchool, 'true');
  assert.equal(toggledNew.schoolEmail, 'hps@example.com');
  assert.equal(toggledNew.pointOfContact, 'Principal Sharma');

  // State change preserves notes and dates
  const stateChanged = handleFormStateChange(original, 'Karnataka', mockSchools);
  assert.equal(stateChanged.state, 'Karnataka');
  assert.equal(stateChanged.actualWorkDone, 'Detailed training notes...');
  assert.equal(stateChanged.sessionSummary, 'Session was successful...');
});

// Test 10: Placeholder dots validation does not block normal text with ellipsis
test('10. Placeholder dots validation does not block normal text with ellipsis', () => {
  // Pure placeholder dots should be rejected
  assert.equal(isPlaceholderDots('...'), true);
  assert.equal(isPlaceholderDots('  ....  '), true);
  assert.equal(isPlaceholderDots('.....'), true);

  // Legitimate text containing ellipses must NOT be rejected
  assert.equal(isPlaceholderDots('Met with principal... agreed on syllabus'), false);
  assert.equal(isPlaceholderDots('Lab software installed... verification pending'), false);
  assert.equal(isPlaceholderDots('Grade 4... 5... and 6 covered'), false);

  const formWithEllipsis = {
    ...emptyForm(),
    state: 'Telangana/AP',
    schoolName: 'Hyderabad Public School',
    schoolEmail: 'hps@example.com',
    programManagerName: 'Karthik',
    programManagerEmail: 'karthik@superteacher.in',
    purposeOfVisit: 'Other Works',
    visitDate: '2026-11-20',
    actualWorkDone: 'Session conducted smoothly... teachers participated actively.',
    manualReportText: 'true',
    sessionSummary: 'Discussed timetable and student logins... all teachers created accounts.',
    actionItems: 'Follow up next week... check lesson usage.',
  };

  const validation = validateAllSteps(formWithEllipsis, { schools: mockSchools, hasSchoolMaster: true });
  assert.equal(validation.isValid, true);
  assert.deepEqual(validation.errors, {});
});
