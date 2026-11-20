export const PURPOSES = [
  'New School Visit / Demo',
  'Teachers Copy',
  'Induction Training',
  'Teachers Training',
  'Robotics Training',
  'Admin Related Work',
  'Software Installation',
  'Other Works',
];

export const PURPOSE_GUIDES = {
  'New School Visit / Demo': {
    fields: [
      ['requirement', 'Requirement discussed', 'STEM program for middle school, coding lab setup, etc.'],
      ['demoShown', 'Demo / product shown', 'OpenCode, Robotics, LMS, LMMS, etc.'],
      ['grades', 'Grades / classes', 'Grade 3 to 8'],
      ['peopleMet', 'Decision makers met', 'Principal, academic coordinator, management team'],
      ['interestLevel', 'Interest level', 'Interested / evaluating / needs follow-up'],
      ['questions', 'Questions or objections', 'Pricing, timetable, teacher readiness, lab setup'],
      ['nextStep', 'Next step', 'Share proposal, schedule second demo, collect requirements'],
    ],
  },
  'Teachers Copy': {
    fields: [
      ['materials', 'Materials handed over', 'Teacher copy, lesson plan book, kits, worksheets'],
      ['quantity', 'Quantity / count', '12 teacher copies'],
      ['grades', 'Classes / grades covered', 'Grade 1 to 5'],
      ['receivedBy', 'Received by', 'Name and designation'],
      ['usage', 'Usage explained', 'How teachers should use the material in class'],
      ['pending', 'Pending material, if any', 'None / extra copies / missing kits'],
      ['nextStep', 'Next step', 'Confirm allocation, send pending materials, collect acknowledgement'],
    ],
  },
  'Induction Training': {
    fields: [
      ['program', 'Program / module introduced', 'OpenCode 3.0, Robotics, STEM, LMS onboarding'],
      ['platform', 'Platform covered', 'LMS, LMMS, app, portal, dashboard'],
      ['grades', 'Grades / classes', 'Grade 1 to 8'],
      ['participants', 'Participants', 'Principal, coordinator, teachers, admin team'],
      ['workflow', 'Workflow explained', 'Login, class setup, lesson flow, reporting, support process'],
      ['questions', 'Questions clarified', 'Access, timetable, usage expectations, support'],
      ['readiness', 'Readiness / status', 'Ready to start / access pending / internal alignment needed'],
      ['nextStep', 'Next step', 'Complete login setup, schedule teacher training, share resources'],
    ],
  },
  'Teachers Training': {
    fields: [
      ['topic', 'Topic covered', 'LMS usage, lesson planning, classroom activities'],
      ['grades', 'Grades / subjects', 'Grade 3 to 5, Computer Science'],
      ['attendees', 'Teachers attended', '12 teachers'],
      ['handsOn', 'Hands-on activity', 'Lesson creation, activity planning, dashboard practice'],
      ['questions', 'Questions / issues raised', 'Login issue, lesson tracking, classroom flow'],
      ['outcome', 'Training outcome', 'Teachers understood workflow and are ready to use'],
      ['nextStep', 'Next step', 'Follow-up support after one week, collect usage feedback'],
    ],
  },
  'Robotics Training': {
    fields: [
      ['concept', 'Concept / topic', 'Sensors, motors, circuits, robot movement'],
      ['kit', 'Kit / components used', 'Robotics kit, motor, sensor, controller'],
      ['grades', 'Grades / participants', 'Grade 6 to 8 students / teachers'],
      ['activity', 'Activity completed', 'Built line follower, tested motor movement'],
      ['participation', 'Participation level', 'Active participation, group activity completed'],
      ['issues', 'Issues / material gaps', 'None / missing component / charging issue'],
      ['outcome', 'Learning outcome', 'Students understood basic robot movement'],
      ['nextStep', 'Next step', 'Next robotics session, replacement material, practice activity'],
    ],
  },
  'Admin Related Work': {
    fields: [
      ['workDone', 'Work completed / reviewed', 'Documentation, payment follow-up, approval, material check'],
      ['peopleMet', 'People met', 'Admin officer, coordinator, accounts team'],
      ['status', 'Current status', 'Completed / pending with school / pending with SuperTeacher'],
      ['pending', 'Pending item', 'PO, payment, approval, material receipt'],
      ['blocker', 'Blocker / dependency', 'Management approval, document pending, payment timeline'],
      ['owner', 'Owner', 'School admin / program manager / accounts team'],
      ['nextStep', 'Next step', 'Close pending item, share document, follow up by date'],
    ],
  },
  'Software Installation': {
    fields: [
      ['software', 'Software / system installed', 'Lab software, LMS desktop app, coding platform, robotics software'],
      ['scope', 'Lab / devices covered', 'Lab 1, 12 systems, staff desktop, smart class setup'],
      ['status', 'Installation status', 'Completed / partly completed / pending on some systems'],
      ['issues', 'Issues faced', 'Internet issue, admin password pending, system compatibility issue'],
      ['validation', 'Validation / testing done', 'Login tested, lesson opened, module checked, printer/network checked'],
      ['owner', 'Support owner / coordinator', 'School IT admin, lab assistant, program manager'],
      ['nextStep', 'Next step', 'Complete pending systems, share usage note, schedule follow-up support'],
    ],
  },
  'Other Works': {
    fields: [
      ['workType', 'Type of work', 'Special assignment, review visit, event support, audit, documentation'],
      ['objective', 'Objective', 'What was the goal of this work today?'],
      ['peopleInvolved', 'People involved', 'Principal, coordinator, internal team, school staff'],
      ['outcome', 'Outcome / progress', 'Completed, partly completed, reviewed, escalated'],
      ['issues', 'Issues / dependencies', 'Approval pending, coordination issue, system issue, timeline dependency'],
      ['owner', 'Owner / next owner', 'Program manager, school team, sales head, ops team'],
      ['nextStep', 'Next step', 'Follow-up action, escalation, documentation, revisit date'],
    ],
  },
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const REPORT_STEPS = [
  { id: 1, label: 'Context', note: 'School or work context' },
  { id: 2, label: 'Outcome', note: 'What happened today' },
  { id: 3, label: 'Delivery', note: 'Recipients and evidence' },
  { id: 4, label: 'Review', note: 'Preview and send' },
];

export function isSchoolVisit(workMode) {
  if (!workMode) return true;
  return String(workMode).trim().toLowerCase() === 'school visit';
}

export function isPlaceholderDots(value) {
  return /^\s*\.{3,}\s*$/.test(String(value || ''));
}

export function emptyForm(currentUser = {}) {
  return {
    sourcePlanId: '',
    isNewSchool: 'false',
    state: '',
    schoolName: '',
    city: '',
    pointOfContact: '',
    designation: '',
    contactNo: '',
    schoolEmail: '',
    course: '',
    programManagerName: currentUser?.name || '',
    programManagerEmail: currentUser?.email || '',
    ccEmails: '',
    purposeOfVisit: '',
    visitDate: '',
    workMode: 'School Visit',
    actualLocation: '',
    actualWorkDone: '',
    sessionSummary: '',
    actionItems: '',
    guidedDetails: {},
    manualReportText: 'false',
    nextVisitDate: '',
    remarks: '',
  };
}

export function normalizeFormState(rawForm, currentUser = {}) {
  const defaults = emptyForm(currentUser);
  if (!rawForm || typeof rawForm !== 'object') return defaults;

  const rawWorkMode = String(rawForm.workMode || '').trim();
  const normalizedWorkMode = rawWorkMode || 'School Visit';
  const isNewSchoolStr = rawForm.isNewSchool === true || rawForm.isNewSchool === 'true' ? 'true' : 'false';

  return {
    ...defaults,
    ...rawForm,
    workMode: normalizedWorkMode,
    isNewSchool: isNewSchoolStr,
    programManagerName: rawForm.programManagerName || currentUser?.name || defaults.programManagerName,
    programManagerEmail: rawForm.programManagerEmail || currentUser?.email || defaults.programManagerEmail,
    guidedDetails: rawForm.guidedDetails && typeof rawForm.guidedDetails === 'object' ? rawForm.guidedDetails : {},
    manualReportText: rawForm.manualReportText === true || rawForm.manualReportText === 'true' ? 'true' : 'false',
  };
}

export function handleFormModeChange(prevForm, newMode) {
  const normalizedNewMode = String(newMode || 'School Visit').trim() || 'School Visit';
  const isTargetSchoolVisit = isSchoolVisit(normalizedNewMode);

  return {
    ...prevForm,
    workMode: normalizedNewMode,
    // Preserve existing entered values so user never loses their data!
    isNewSchool: isTargetSchoolVisit ? prevForm.isNewSchool : 'false',
  };
}

export function handleFormNewSchoolToggle(prevForm, nextIsNewSchoolValue) {
  const isNewSchool = nextIsNewSchoolValue === true || nextIsNewSchoolValue === 'true';

  return {
    ...prevForm,
    isNewSchool: isNewSchool ? 'true' : 'false',
    // Preserve all entered values across toggle!
    purposeOfVisit: isNewSchool && !prevForm.purposeOfVisit ? 'New School Visit / Demo' : prevForm.purposeOfVisit,
  };
}

export function handleFormStateChange(prevForm, newState, schools = []) {
  const isSchoolVisitMode = isSchoolVisit(prevForm.workMode);
  const isNewSchool = prevForm.isNewSchool === 'true';

  // If internal or new school, simply update state without wiping anything
  if (!isSchoolVisitMode || isNewSchool) {
    return { ...prevForm, state: newState };
  }

  // If existing school mode: check if the currently selected school belongs to newState
  const currentSchoolBelongsToNewState = schools.some(
    (s) => s && s.state === newState && s.schoolName === prevForm.schoolName
  );

  return {
    ...prevForm,
    state: newState,
    // Clear school selection only if it genuinely doesn't match the new state
    schoolName: currentSchoolBelongsToNewState ? prevForm.schoolName : '',
    city: currentSchoolBelongsToNewState ? prevForm.city : '',
    pointOfContact: currentSchoolBelongsToNewState ? prevForm.pointOfContact : '',
    designation: currentSchoolBelongsToNewState ? prevForm.designation : '',
    contactNo: currentSchoolBelongsToNewState ? prevForm.contactNo : '',
    schoolEmail: currentSchoolBelongsToNewState ? prevForm.schoolEmail : '',
    course: currentSchoolBelongsToNewState ? prevForm.course : '',
  };
}

export function validateStep1(form, { schools = [], hasSchoolMaster = true } = {}) {
  const errors = {};
  const isSchoolVisitMode = isSchoolVisit(form.workMode);
  const isNewSchool = form.isNewSchool === 'true';

  if (isSchoolVisitMode) {
    if (!String(form.state || '').trim()) {
      errors.state = 'Please select a state.';
    }

    const trimmedSchoolName = String(form.schoolName || '').trim();
    if (!trimmedSchoolName) {
      errors.schoolName = 'Please select or enter a school name.';
    } else if (!isNewSchool && hasSchoolMaster && form.state) {
      const selectedExists = schools.some(
        (school) => school && school.state === form.state && school.schoolName === trimmedSchoolName
      );
      if (!selectedExists) {
        errors.schoolName = "Select a school from the master list or choose 'School not listed'.";
      }
    }

    if (isNewSchool) {
      if (!String(form.city || '').trim()) errors.city = 'Please enter the city for this school.';
      if (!String(form.pointOfContact || '').trim()) errors.pointOfContact = 'Please enter the point of contact.';
      if (!String(form.contactNo || '').trim()) errors.contactNo = 'Please enter a contact number.';
    }

    const trimmedSchoolEmail = String(form.schoolEmail || '').trim();
    if (!trimmedSchoolEmail) {
      errors.schoolEmail = 'Please enter the school recipient email.';
    } else if (!EMAIL_PATTERN.test(trimmedSchoolEmail)) {
      errors.schoolEmail = 'Please enter a valid school email address (e.g. principal@school.edu).';
    }
  } else {
    // Internal work mode
    if (!String(form.schoolName || '').trim()) {
      errors.schoolName = 'Please enter the work item or account description.';
    }
  }

  return errors;
}

export function validateStep2(form, { purposeGuide = null } = {}) {
  const errors = {};

  if (!String(form.programManagerName || '').trim()) {
    errors.programManagerName = 'Please enter sender name.';
  }

  const trimmedPmEmail = String(form.programManagerEmail || '').trim();
  if (!trimmedPmEmail || !EMAIL_PATTERN.test(trimmedPmEmail)) {
    errors.programManagerEmail = 'Please enter a valid sender email address.';
  }

  if (!String(form.purposeOfVisit || '').trim()) {
    errors.purposeOfVisit = isSchoolVisit(form.workMode) ? 'Please select the purpose of visit.' : 'Please select the work category.';
  }

  if (!String(form.visitDate || '').trim()) {
    errors.visitDate = 'Please select the date.';
  }

  if (!String(form.actualWorkDone || '').trim()) {
    errors.actualWorkDone = 'Please enter the actual work completed.';
  }

  const useManual = form.manualReportText === 'true' || !purposeGuide;

  if (!useManual && purposeGuide?.fields) {
    purposeGuide.fields.forEach(([key, label], index) => {
      if (index < 5 && !String(form.guidedDetails?.[key] || '').trim()) {
        errors[`guided_${key}`] = `Please fill in: ${label}.`;
      }
    });
  }

  if (useManual) {
    const summary = String(form.sessionSummary || '').trim();
    if (!summary) {
      errors.sessionSummary = 'Please enter the session summary.';
    } else if (isPlaceholderDots(summary)) {
      errors.sessionSummary = 'Please replace placeholder dots with actual visit notes.';
    }

    const action = String(form.actionItems || '').trim();
    if (isPlaceholderDots(action)) {
      errors.actionItems = 'Please replace placeholder dots with actual follow-up details.';
    }
  }

  return errors;
}

export function validateStep3(form) {
  const errors = {};

  if (form.ccEmails) {
    const ccList = String(form.ccEmails)
      .split(',')
      .map((e) => e.trim())
      .filter(Boolean);

    const invalidCc = ccList.find((email) => !EMAIL_PATTERN.test(email));
    if (invalidCc) {
      errors.ccEmails = `Invalid CC email format: ${invalidCc}`;
    }
  }

  return errors;
}

export function validateAllSteps(form, options = {}) {
  const step1Errors = validateStep1(form, options);
  const step2Errors = validateStep2(form, options);
  const step3Errors = validateStep3(form, options);

  const errors = {
    ...step1Errors,
    ...step2Errors,
    ...step3Errors,
  };

  const step1HasErrors = Object.keys(step1Errors).length > 0;
  const step2HasErrors = Object.keys(step2Errors).length > 0;
  const step3HasErrors = Object.keys(step3Errors).length > 0;

  let firstInvalidStep = 0;
  let summaryMessage = '';

  if (step1HasErrors) {
    firstInvalidStep = 1;
    summaryMessage = 'Please complete the required fields in Step 1 (Context).';
  } else if (step2HasErrors) {
    firstInvalidStep = 2;
    summaryMessage = 'Please complete the required fields in Step 2 (Outcome).';
  } else if (step3HasErrors) {
    firstInvalidStep = 3;
    summaryMessage = 'Please fix the recipient email format in Step 3 (Delivery).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    stepErrors: {
      1: step1Errors,
      2: step2Errors,
      3: step3Errors,
    },
    firstInvalidStep,
    summaryMessage,
  };
}

export function generateVisitCopy(purpose, details = {}, form = {}) {
  const value = (key, fallback = '') => String(details[key] || fallback || '').trim();
  const school = form.schoolName || 'the school';
  const course = form.course ? ` for ${form.course}` : '';
  const nextStep = value('nextStep', 'Follow-up will be planned based on school requirements.');

  if (purpose === 'New School Visit / Demo') {
    return {
      sessionSummary: `A new school visit/demo discussion was conducted with ${school}. The discussion focused on ${value('requirement', 'the school requirement')}${course}. The team presented ${value('demoShown', 'the relevant SuperTeacher solution')} for ${value('grades', 'the applicable grades/classes')}. The interaction included ${value('peopleMet', 'the relevant school stakeholders')}, and the school's current interest/status was recorded as ${value('interestLevel', 'to be followed up')}. Key questions or concerns discussed were: ${value('questions', 'none specifically recorded')}.`,
      actionItems: `Next step: ${nextStep}. Program/sales team will continue follow-up with the school and share any required proposal, demo details, or supporting material.`,
    };
  }

  if (purpose === 'Teachers Copy') {
    return {
      sessionSummary: `Teacher copy/material handover was completed at ${school}. The materials handed over were ${value('materials', 'teacher copies/materials')}, covering ${value('grades', 'the applicable classes/grades')}. Quantity/count recorded: ${value('quantity', 'as per requirement')}. The materials were received by ${value('receivedBy', 'the school representative')}. Usage expectations were explained as: ${value('usage', 'materials to be used for classroom implementation')}. Pending material or coordination requirement: ${value('pending', 'none recorded')}.`,
      actionItems: `Next step: ${nextStep}. The school team may verify allocation of the materials internally, and the program manager will close any pending material or support requirement.`,
    };
  }

  if (purpose === 'Induction Training') {
    return {
      sessionSummary: `An induction/orientation session was conducted at ${school}. The session introduced ${value('program', 'the selected program/module')}${course} and covered ${value('platform', 'the relevant platform/tools')} for ${value('grades', 'the applicable grades/classes')}. Participants included ${value('participants', 'the school team')}. The workflow explained during the session included ${value('workflow', 'login, usage process, classroom implementation, reporting, and support flow')}. Questions clarified during the session included: ${value('questions', 'none specifically recorded')}. Current readiness/status: ${value('readiness', 'to be followed up')}.`,
      actionItems: `Next step: ${nextStep}. The school team will align internally on access and usage readiness, while the program manager will support pending setup, resources, or training requirements.`,
    };
  }

  if (purpose === 'Teachers Training') {
    return {
      sessionSummary: `A teacher training session was conducted at ${school}. The training covered ${value('topic', 'the planned topic/module')} for ${value('grades', 'the applicable grades/subjects')}. ${value('attendees', 'Teachers')} participated in the session. The hands-on component included ${value('handsOn', 'guided practice and classroom usage demonstration')}. Questions or issues raised during the session were: ${value('questions', 'none specifically recorded')}. Training outcome: ${value('outcome', 'teachers understood the workflow and are ready for classroom usage')}.`,
      actionItems: `Next step: ${nextStep}. Teachers may continue practice/review of the covered workflow, and the program manager will collect any follow-up questions or support needs.`,
    };
  }

  if (purpose === 'Robotics Training') {
    return {
      sessionSummary: `A robotics training/session was conducted at ${school}. The session covered ${value('concept', 'the planned robotics concept')} using ${value('kit', 'the relevant robotics kit/components')} with ${value('grades', 'the applicable participants')}. The activity completed was ${value('activity', 'guided robotics practice')}. Participation level observed: ${value('participation', 'active participation')}. Issues or material gaps noted: ${value('issues', 'none recorded')}. Learning outcome: ${value('outcome', 'participants understood the concept covered during the session')}.`,
      actionItems: `Next step: ${nextStep}. The school team may continue practice on the activity, and SuperTeacher will support any kit, material, or next-session requirement.`,
    };
  }

  if (purpose === 'Admin Related Work') {
    return {
      sessionSummary: `Administrative coordination was completed/reviewed at ${school}. Work completed or reviewed: ${value('workDone', 'administrative coordination')}. People met: ${value('peopleMet', 'the concerned school team')}. Current status: ${value('status', 'to be followed up')}. Pending item, if any: ${value('pending', 'none recorded')}. Blocker/dependency: ${value('blocker', 'none recorded')}. Owner for closure: ${value('owner', 'program manager/school team as applicable')}.`,
      actionItems: `Next step: ${nextStep}. The owner will work towards closure of the pending item and the program manager will track completion.`,
    };
  }

  if (purpose === 'Software Installation') {
    return {
      sessionSummary: `A software installation/support activity was carried out at ${school}. The system/software covered was ${value('software', 'the required software/setup')}${course}. Scope covered: ${value('scope', 'the planned lab/devices/systems')}. Current installation status: ${value('status', 'to be followed up')}. Issues faced during installation/support: ${value('issues', 'none specifically recorded')}. Validation/testing completed included ${value('validation', 'basic usage and access checks')}. Support owner/coordinator involved: ${value('owner', 'school coordinator / program manager')}.`,
      actionItems: `Next step: ${nextStep}. Pending systems, access issues, or testing gaps will be closed by the concerned owner with follow-up support from SuperTeacher where needed.`,
    };
  }

  if (purpose === 'Other Works') {
    return {
      sessionSummary: `A special work item was carried out for ${school}. Type of work: ${value('workType', 'special assignment / support activity')}. Objective of the work: ${value('objective', 'the required day objective')}. People involved: ${value('peopleInvolved', 'the relevant stakeholders')}. Outcome/progress recorded: ${value('outcome', 'work completed or reviewed')}. Issues or dependencies noted: ${value('issues', 'none specifically recorded')}. Current/next owner: ${value('owner', 'program manager / concerned stakeholder')}.`,
      actionItems: `Next step: ${nextStep}. The next owner will take closure actions, and the program manager will continue the required follow-up or documentation.`,
    };
  }

  return {
    sessionSummary: '',
    actionItems: '',
  };
}
