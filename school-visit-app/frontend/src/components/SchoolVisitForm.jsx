import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import {
  PURPOSES,
  PURPOSE_GUIDES,
  REPORT_STEPS,
  emptyForm,
  isSchoolVisit,
  normalizeFormState,
  handleFormModeChange,
  handleFormNewSchoolToggle,
  handleFormStateChange,
  validateStep1,
  validateStep2,
  validateStep3,
  validateAllSteps,
  generateVisitCopy,
} from './schoolVisitForm.utils';

export default function SchoolVisitForm({
  schoolMaster,
  currentUser,
  appSettings,
  draftToLoad,
  planToConvert,
  onDraftLoaded,
  onPlanLoaded,
  onReportCreated,
}) {
  const [form, setForm] = useState(() => {
    try {
      const saved = localStorage.getItem('schoolVisitDraft');
      const parsed = saved ? JSON.parse(saved) : null;
      return normalizeFormState(parsed, currentUser);
    } catch {
      return normalizeFormState(null, currentUser);
    }
  });

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [previewOpen, setPreviewOpen] = useState(false);
  const [successReport, setSuccessReport] = useState(null);
  const [pdfPreviewing, setPdfPreviewing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  const schools = Array.isArray(schoolMaster?.schools) ? schoolMaster.schools : [];
  const states = Array.isArray(schoolMaster?.states) ? schoolMaster.states : [];
  const hasSchoolMaster = states.length > 0 && schools.length > 0;
  const isNewSchool = form.isNewSchool === 'true';
  const isSchoolVisitMode = isSchoolVisit(form.workMode);
  const purposeGuide = PURPOSE_GUIDES[form.purposeOfVisit];
  const purposes =
    Array.isArray(appSettings?.visitPurposes) && appSettings.visitPurposes.length
      ? appSettings.visitPurposes
      : PURPOSES;
  const configuredWorkModes =
    Array.isArray(appSettings?.workModes) && appSettings.workModes.length
      ? appSettings.workModes
      : ['School Visit', 'Work From Home', 'Work From Office', 'Travel', 'Other'];
  const workModes = configuredWorkModes.includes('School Visit')
    ? configuredWorkModes
    : ['School Visit', ...configuredWorkModes];

  const generatedCopy = useMemo(
    () => generateVisitCopy(form.purposeOfVisit, form.guidedDetails || {}, form),
    [form.purposeOfVisit, form.guidedDetails, form.schoolName, form.course, form.nextVisitDate]
  );
  const useManualReportText = form.manualReportText === 'true' || !purposeGuide;
  const effectiveSessionSummary = useManualReportText ? form.sessionSummary : generatedCopy.sessionSummary;
  const effectiveActionItems = useManualReportText ? form.actionItems : generatedCopy.actionItems;

  useEffect(() => {
    localStorage.setItem('schoolVisitDraft', JSON.stringify(form));
  }, [form]);

  useEffect(() => {
    if (!draftToLoad) return;
    setForm(normalizeFormState(draftToLoad, currentUser));
    setCurrentStep(1);
    setErrors({});
    setMessage('Draft loaded.');
    onDraftLoaded?.();
  }, [draftToLoad, currentUser, onDraftLoaded]);

  useEffect(() => {
    if (!planToConvert) return;

    const converted = normalizeFormState(
      {
        sourcePlanId: planToConvert._id || '',
        isNewSchool: 'false',
        state: planToConvert.state || '',
        schoolName: planToConvert.schoolName || '',
        city: planToConvert.city || '',
        pointOfContact: planToConvert.pointOfContact || '',
        contactNo: planToConvert.contactNo || '',
        schoolEmail: planToConvert.schoolEmail || '',
        course: planToConvert.course || '',
        programManagerName: planToConvert.programManagerName || currentUser?.name || '',
        programManagerEmail: planToConvert.programManagerEmail || currentUser?.email || '',
        purposeOfVisit: planToConvert.purposeOfVisit || '',
        visitDate: planToConvert.plannedDate ? new Date(planToConvert.plannedDate).toISOString().slice(0, 10) : '',
        workMode: planToConvert.workMode || 'School Visit',
        actualLocation: planToConvert.plannedLocation || planToConvert.city || '',
        actualWorkDone: planToConvert.workPlanned || '',
        actionItems: planToConvert.workPlanned || '',
        remarks: planToConvert.planningNotes || '',
        nextVisitDate: '',
      },
      currentUser
    );

    setForm(converted);
    setCurrentStep(2);
    setErrors({});
    setMessage('Plan loaded. Complete the visit details and submit the report.');
    onPlanLoaded?.();
  }, [planToConvert, currentUser, onPlanLoaded]);

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      programManagerName: prev.programManagerName || currentUser?.name || '',
      programManagerEmail: prev.programManagerEmail || currentUser?.email || '',
    }));
  }, [currentUser?.name, currentUser?.email]);

  const filteredSchools = useMemo(() => {
    return schools
      .filter((school) => school && school.state === form.state)
      .sort((a, b) => (a?.schoolName || '').localeCompare(b?.schoolName || ''));
  }, [schools, form.state]);

  useEffect(() => {
    if (!isSchoolVisitMode || isNewSchool) return;

    const selected = schools.find(
      (school) => school && school.state === form.state && school.schoolName === form.schoolName
    );

    if (!selected) return;

    setForm((prev) => ({
      ...prev,
      city: selected.city || prev.city || '',
      pointOfContact: selected.pointOfContact || prev.pointOfContact || '',
      designation: selected.designation || prev.designation || '',
      contactNo: selected.contactNo || prev.contactNo || '',
      schoolEmail: selected.email || prev.schoolEmail || '',
      course: selected.course || prev.course || '',
    }));
  }, [form.state, form.schoolName, schools, isNewSchool, isSchoolVisitMode]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === 'isNewSchool') {
      setForm((prev) => handleFormNewSchoolToggle(prev, value));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.city;
        delete next.pointOfContact;
        delete next.contactNo;
        delete next.schoolName;
        return next;
      });
      return;
    }

    if (name === 'workMode') {
      setForm((prev) => handleFormModeChange(prev, value));
      setErrors({});
      return;
    }

    if (name === 'state') {
      setForm((prev) => handleFormStateChange(prev, value, schools));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.state;
        delete next.schoolName;
        return next;
      });
      return;
    }

    if (name === 'purposeOfVisit') {
      setForm((prev) => ({
        ...prev,
        purposeOfVisit: value,
        guidedDetails: {},
        sessionSummary: '',
        actionItems: '',
        manualReportText: 'false',
      }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.purposeOfVisit;
        Object.keys(next).forEach((key) => {
          if (key.startsWith('guided_')) delete next[key];
        });
        return next;
      });
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleGuidedDetailChange = (key, value) => {
    setForm((prev) => ({
      ...prev,
      guidedDetails: {
        ...(prev.guidedDetails || {}),
        [key]: value,
      },
    }));
    const errorKey = `guided_${key}`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[errorKey];
        return next;
      });
    }
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      const step1Errors = validateStep1(form, { schools, hasSchoolMaster });
      if (Object.keys(step1Errors).length > 0) {
        setErrors(step1Errors);
        setMessage('Please fix highlighted fields in Step 1 before proceeding.');
        return;
      }
      setErrors({});
      setMessage('');
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      const step2Errors = validateStep2(form, { useManualReportText, purposeGuide, generatedCopy });
      if (Object.keys(step2Errors).length > 0) {
        setErrors(step2Errors);
        setMessage('Please fix highlighted fields in Step 2 before proceeding.');
        return;
      }
      setErrors({});
      setMessage('');
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      const step3Errors = validateStep3(form);
      if (Object.keys(step3Errors).length > 0) {
        setErrors(step3Errors);
        setMessage('Please fix highlighted fields in Step 3 before proceeding.');
        return;
      }
      setErrors({});
      setMessage('');
      setCurrentStep(4);
    }
  };

  const handleStepChipClick = (targetStep) => {
    if (targetStep === currentStep) return;

    if (targetStep > currentStep) {
      if (currentStep === 1) {
        const s1 = validateStep1(form, { schools, hasSchoolMaster });
        if (Object.keys(s1).length > 0) {
          setErrors(s1);
          setMessage('Please complete required fields in Step 1.');
          return;
        }
      }
      if (targetStep > 2) {
        const s2 = validateStep2(form, { useManualReportText, purposeGuide, generatedCopy });
        if (Object.keys(s2).length > 0) {
          setErrors(s2);
          setMessage('Please complete required fields in Step 2.');
          return;
        }
      }
      if (targetStep > 3) {
        const s3 = validateStep3(form);
        if (Object.keys(s3).length > 0) {
          setErrors(s3);
          setMessage('Please complete required fields in Step 3.');
          return;
        }
      }
    }

    setErrors({});
    setMessage('');
    setCurrentStep(targetStep);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage('');

    const validation = validateAllSteps(form, {
      schools,
      hasSchoolMaster,
      useManualReportText,
      purposeGuide,
      generatedCopy,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      setCurrentStep(validation.firstInvalidStep);
      setMessage(`Please fix highlighted fields in Step ${validation.firstInvalidStep} before review.`);
      return;
    }

    setErrors({});
    setPreviewOpen(true);
    setCurrentStep(4);
  };

  const sendReport = async () => {
    setLoading(true);
    setMessage('');

    try {
      const data = new FormData();
      Object.entries({
        ...form,
        sessionSummary: effectiveSessionSummary,
        actionItems: effectiveActionItems,
      }).forEach(([key, value]) => {
        if (key === 'guidedDetails' || key === 'manualReportText') return;
        data.append(key, value);
      });
      const compressedPhotos = await Promise.all(photos.map(compressImage));
      compressedPhotos.forEach((file) => data.append('photos', file));

      const response = await api.post('/reports', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMessage(response.data.message);
      setSuccessReport({
        report: response.data.report,
        message: response.data.message,
        duplicateReport: response.data.duplicateReport,
      });
      setForm(emptyForm(currentUser));
      setCurrentStep(1);
      localStorage.removeItem('schoolVisitDraft');
      setPhotos([]);
      setPreviewOpen(false);
      onReportCreated?.();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create report');
    } finally {
      setLoading(false);
    }
  };

  const renderError = (field) => (errors && errors[field] ? <span className="field-error">{errors[field]}</span> : null);

  const clearDraft = () => {
    setForm(emptyForm(currentUser));
    setCurrentStep(1);
    setPhotos([]);
    setMessage('');
    setErrors({});
    localStorage.removeItem('schoolVisitDraft');
  };

  const saveNamedDraft = () => {
    const drafts = readDrafts();
    const id = `${Date.now()}`;
    localStorage.setItem(
      'schoolVisitDrafts',
      JSON.stringify(
        [
          { id, savedAt: new Date().toISOString(), form },
          ...drafts.filter(
            (draft) => draft?.form?.schoolName !== form.schoolName || draft?.form?.visitDate !== form.visitDate
          ),
        ].slice(0, 15)
      )
    );
    setMessage('Draft saved to My Drafts.');
  };

  const openPdfPreview = async () => {
    const validation = validateAllSteps(form, {
      schools,
      hasSchoolMaster,
      useManualReportText,
      purposeGuide,
      generatedCopy,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      setCurrentStep(validation.firstInvalidStep);
      setMessage(`Please fix highlighted fields in Step ${validation.firstInvalidStep} before PDF preview.`);
      return;
    }

    setPdfPreviewing(true);
    try {
      const response = await api.post(
        '/reports/preview-pdf',
        { ...form, sessionSummary: effectiveSessionSummary, actionItems: effectiveActionItems },
        { responseType: 'blob' }
      );
      const url = URL.createObjectURL(response.data);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (error) {
      setMessage(error.response?.data?.message || 'PDF preview failed.');
    } finally {
      setPdfPreviewing(false);
    }
  };

  const emailWarning = getEmailWarning(form.schoolEmail);

  return (
    <section className="panel report-panel">
      <div className="panel-header">
        <div>
          <span className="eyebrow">Report creation</span>
          <h2>Report wizard</h2>
        </div>
        <span className="panel-badge">{REPORT_STEPS[currentStep - 1]?.label || 'Review'}</span>
      </div>

      {successReport && (
        <div className="success-panel">
          <div>
            <span className="eyebrow">Completed</span>
            <h3>{successReport.message}</h3>
            {successReport.duplicateReport && (
              <p>Possible duplicate found for the same school, visit date, and purpose. Please review tracking.</p>
            )}
            {successReport.report?.emailLastError && (
              <p>Email error: {successReport.report.emailLastError}</p>
            )}
          </div>
          <div className="success-actions">
            {successReport.report?.pdfUrl && (
              <a href={successReport.report.pdfUrl} target="_blank" rel="noreferrer" className="button-link">
                Open PDF
              </a>
            )}
            <button type="button" className="ghost-button" onClick={() => setSuccessReport(null)}>
              Send Another
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="report-flow"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
            e.preventDefault();
          }
        }}
      >
        <section className="flow-section wizard-step-shell">
          <div className="wizard-step-header">
            <div>
              <span className="eyebrow">Guided flow</span>
              <h3>
                {isSchoolVisitMode
                  ? 'Close a visit without wrestling with a long form'
                  : 'Log internal work in a guided flow'}
              </h3>
              <p>Move step by step. The app will help build the summary, follow-up, preview, and delivery.</p>
            </div>
            <div className="wizard-step-strip">
              {REPORT_STEPS.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  className={`wizard-step-chip ${
                    currentStep === step.id ? 'active' : currentStep > step.id ? 'done' : ''
                  }`}
                  onClick={() => handleStepChipClick(step.id)}
                >
                  <span>{step.id}</span>
                  <strong>{step.label}</strong>
                  <small>{step.note}</small>
                </button>
              ))}
            </div>
          </div>
        </section>

        {currentStep === 1 && (
          <>
            <section className="flow-section school-select-section">
              <div className="flow-heading">
                <span>1</span>
                <div>
                  <h3>{isSchoolVisitMode ? 'Select school' : 'Work context'}</h3>
                  <p>
                    {isSchoolVisitMode
                      ? 'Use master data for existing schools, or switch to new school mode for sales visits.'
                      : 'Capture the internal work context without forcing school-specific details.'}
                  </p>
                </div>
              </div>
              {isSchoolVisitMode && (
                <div className="mode-toggle full-width">
                  <label className={!isNewSchool ? 'active' : ''}>
                    <input
                      type="radio"
                      name="isNewSchool"
                      value="false"
                      checked={!isNewSchool}
                      onChange={handleChange}
                    />
                    Existing school
                  </label>
                  <label className={isNewSchool ? 'active' : ''}>
                    <input
                      type="radio"
                      name="isNewSchool"
                      value="true"
                      checked={isNewSchool}
                      onChange={handleChange}
                    />
                    School not listed
                  </label>
                </div>
              )}
              <div className="form-grid">
                <label>
                  {isSchoolVisitMode ? 'State' : 'Region / Team'}
                  {isSchoolVisitMode && hasSchoolMaster && !isNewSchool ? (
                    <select name="state" value={form.state} onChange={handleChange} required>
                      <option value="">Select state</option>
                      {states.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input name="state" value={form.state} onChange={handleChange} required={isSchoolVisitMode} />
                  )}
                  {renderError('state')}
                </label>

                <label>
                  {isSchoolVisitMode ? 'School Name' : 'Work Item / Account'}
                  {isSchoolVisitMode && hasSchoolMaster && !isNewSchool ? (
                    <>
                      <input
                        name="schoolName"
                        value={form.schoolName}
                        onChange={handleChange}
                        list="school-options"
                        placeholder="Search and select school"
                        required
                      />
                      <datalist id="school-options">
                        {filteredSchools.map((school) => (
                          <option key={`${school.state}-${school.schoolName}`} value={school.schoolName} />
                        ))}
                      </datalist>
                    </>
                  ) : (
                    <input
                      name="schoolName"
                      value={form.schoolName}
                      onChange={handleChange}
                      required
                      placeholder={
                        isSchoolVisitMode
                          ? ''
                          : 'Internal review, lesson planning, call follow-up, content prep'
                      }
                    />
                  )}
                  {renderError('schoolName')}
                </label>
              </div>
            </section>

            <section className="school-profile">
              <div className="school-profile-header">
                <span>{isSchoolVisitMode ? 'School profile' : 'Work profile'}</span>
                <strong>
                  {form.schoolName ||
                    (isSchoolVisitMode
                      ? isNewSchool
                        ? 'New school details'
                        : 'No school selected'
                      : 'No work item added')}
                </strong>
              </div>
              {isSchoolVisitMode && isNewSchool && (
                <div className="help-text prospect-note">
                  This report will be saved as a new/prospect school visit. Add it to the master sheet later once confirmed.
                </div>
              )}
              <div className="profile-grid">
                <label>
                  {isSchoolVisitMode ? 'City' : 'Base Location'}
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    readOnly={isSchoolVisitMode && hasSchoolMaster && !isNewSchool}
                    required={isSchoolVisitMode && isNewSchool}
                  />
                  {renderError('city')}
                </label>

                <label>
                  {isSchoolVisitMode ? 'Point of Contact' : 'Stakeholder / Contact'}
                  <input
                    name="pointOfContact"
                    value={form.pointOfContact}
                    onChange={handleChange}
                    readOnly={isSchoolVisitMode && hasSchoolMaster && !isNewSchool}
                    required={isSchoolVisitMode && isNewSchool}
                  />
                  {renderError('pointOfContact')}
                </label>

                <label>
                  {isSchoolVisitMode ? 'Designation' : 'Role / Function'}
                  <input
                    name="designation"
                    value={form.designation}
                    onChange={handleChange}
                    readOnly={isSchoolVisitMode && hasSchoolMaster && !isNewSchool}
                  />
                </label>

                <label>
                  {isSchoolVisitMode ? 'Contact No' : 'Contact Number'}
                  <input
                    name="contactNo"
                    value={form.contactNo}
                    onChange={handleChange}
                    readOnly={isSchoolVisitMode && hasSchoolMaster && !isNewSchool}
                    required={isSchoolVisitMode && isNewSchool}
                  />
                  {renderError('contactNo')}
                </label>

                <label>
                  {isSchoolVisitMode ? 'School Email' : 'Work Email / Optional Recipient'}
                  <input
                    name="schoolEmail"
                    type="email"
                    value={form.schoolEmail}
                    onChange={handleChange}
                    required={isSchoolVisitMode}
                  />
                  {renderError('schoolEmail')}
                  {isSchoolVisitMode && emailWarning && !errors.schoolEmail && (
                    <span className="field-warning">{emailWarning}</span>
                  )}
                </label>

                <label>
                  {isSchoolVisitMode ? 'Course' : 'Program / Focus Area'}
                  <input
                    name="course"
                    value={form.course}
                    onChange={handleChange}
                    readOnly={isSchoolVisitMode && hasSchoolMaster && !isNewSchool}
                    placeholder={isNewSchool ? 'Interested course/program' : ''}
                  />
                </label>
              </div>
            </section>
          </>
        )}

        {currentStep === 2 && (
          <section className="flow-section">
            <div className="flow-heading">
              <span>2</span>
              <div>
                <h3>{isSchoolVisitMode ? 'Visit details' : 'Work details'}</h3>
                <p>
                  {isSchoolVisitMode
                    ? 'Add the visit purpose, summary, action items, and supporting evidence.'
                    : 'Add the internal work completed, summary, follow-up, and supporting evidence if any.'}
                </p>
              </div>
            </div>
            <div className="form-grid">
              <label>
                Program Manager Name
                <input
                  name="programManagerName"
                  value={form.programManagerName}
                  onChange={handleChange}
                  required
                />
                {renderError('programManagerName')}
              </label>

              <label>
                Program Manager Email
                <input
                  name="programManagerEmail"
                  type="email"
                  value={form.programManagerEmail}
                  onChange={handleChange}
                  required
                />
                {renderError('programManagerEmail')}
              </label>

              <label>
                {isSchoolVisitMode ? 'Purpose of Visit' : 'Work Category'}
                <select name="purposeOfVisit" value={form.purposeOfVisit} onChange={handleChange} required>
                  <option value="">Select purpose</option>
                  {purposes.map((purpose) => (
                    <option key={purpose} value={purpose}>
                      {purpose}
                    </option>
                  ))}
                </select>
                {renderError('purposeOfVisit')}
              </label>

              <label>
                Visit Date
                <input
                  name="visitDate"
                  type="date"
                  value={form.visitDate}
                  onChange={handleChange}
                  required
                />
                {renderError('visitDate')}
              </label>

              <label>
                Work Mode
                <select name="workMode" value={form.workMode} onChange={handleChange}>
                  {workModes.map((mode) => (
                    <option key={mode} value={mode}>
                      {mode}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Actual Location
                <input
                  name="actualLocation"
                  value={form.actualLocation}
                  onChange={handleChange}
                  placeholder="School / Home / Office / City"
                />
              </label>

              <label className="full-width">
                Actual Work Done
                <textarea
                  name="actualWorkDone"
                  value={form.actualWorkDone}
                  onChange={handleChange}
                  placeholder="What exactly was completed today by the PM?"
                  rows="4"
                  required
                />
                {renderError('actualWorkDone')}
              </label>

              {(purposeGuide || useManualReportText) && (
                <div className="full-width guided-builder">
                  {purposeGuide && (
                    <div className="template-toolbar">
                      <span>Fill quick points. The app will create the detailed report automatically.</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            manualReportText: prev.manualReportText === 'true' ? 'false' : 'true',
                            sessionSummary: prev.sessionSummary || generatedCopy.sessionSummary,
                            actionItems: prev.actionItems || generatedCopy.actionItems,
                          }))
                        }
                      >
                        {useManualReportText ? 'Use auto report' : 'Edit generated text'}
                      </button>
                    </div>
                  )}

                  {!useManualReportText && purposeGuide && (
                    <>
                      <div className="form-grid">
                        {purposeGuide.fields.map(([key, label, placeholder]) => (
                          <label key={key}>
                            {label}
                            <input
                              value={form.guidedDetails?.[key] || ''}
                              onChange={(event) => handleGuidedDetailChange(key, event.target.value)}
                              placeholder={placeholder}
                            />
                            {renderError(`guided_${key}`)}
                          </label>
                        ))}
                      </div>

                      <div className="preview-copy full-width">
                        <h3>Auto-generated session summary</h3>
                        <p>
                          {generatedCopy.sessionSummary ||
                            'Fill the quick points above to generate the session summary.'}
                        </p>
                        <h3>Auto-generated follow-up</h3>
                        <p>
                          {generatedCopy.actionItems ||
                            'Fill the quick points above to generate follow-up points.'}
                        </p>
                      </div>
                    </>
                  )}

                  {useManualReportText && (
                    <div className="form-grid">
                      <label className="full-width">
                        Session Summary
                        <textarea
                          name="sessionSummary"
                          value={form.sessionSummary}
                          onChange={handleChange}
                          placeholder="Briefly capture what was completed, who attended, and key discussion points."
                          rows="5"
                          required
                        />
                        {renderError('sessionSummary')}
                      </label>

                      <label className="full-width">
                        Action Items / Follow-up
                        <textarea
                          name="actionItems"
                          value={form.actionItems}
                          onChange={handleChange}
                          placeholder="List next steps, owner, and expected follow-up."
                          rows="4"
                        />
                        {renderError('actionItems')}
                      </label>
                    </div>
                  )}
                </div>
              )}

              <label>
                Next Visit Date
                <input
                  name="nextVisitDate"
                  type="date"
                  value={form.nextVisitDate}
                  onChange={handleChange}
                />
              </label>

              <label className="full-width">
                Remarks
                <textarea
                  name="remarks"
                  value={form.remarks}
                  onChange={handleChange}
                  rows="3"
                />
              </label>
            </div>
          </section>
        )}

        {currentStep === 3 && (
          <section className="flow-section send-section">
            <div className="flow-heading">
              <span>3</span>
              <div>
                <h3>Recipients and evidence</h3>
                <p>Add extra people only when needed. Common CC can be enabled later from backend settings.</p>
              </div>
            </div>
            <div className="form-grid">
              <label className="full-width">
                Additional CC Emails
                <input
                  name="ccEmails"
                  value={form.ccEmails}
                  onChange={handleChange}
                  placeholder="Optional: separate multiple emails with commas"
                />
                {renderError('ccEmails')}
              </label>

              <label className="full-width">
                Session Photos
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setPhotos(Array.from(e.target.files || []))}
                />
              </label>

              {photos.length > 0 && (
                <div className="full-width help-text">
                  {photos.map((file) => (
                    <div key={file.name}>{file.name}</div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {currentStep === 4 && (
          <section className="flow-section review-section">
            <div className="flow-heading">
              <span>4</span>
              <div>
                <h3>Report Summary & Review</h3>
                <p>Review the completed details before sending the report.</p>
              </div>
            </div>
            <div className="preview-grid" style={{ marginBottom: '1.5rem' }}>
              <div>
                <span>To</span>
                <strong>{form.schoolEmail || 'Internal log only'}</strong>
              </div>
              <div>
                <span>Reply-to</span>
                <strong>{form.programManagerEmail}</strong>
              </div>
              <div>
                <span>{isSchoolVisitMode ? 'School' : 'Work Item'}</span>
                <strong>
                  {form.schoolName} {isNewSchool ? '(New / Prospect)' : ''}
                </strong>
              </div>
              <div>
                <span>{isSchoolVisitMode ? 'Purpose' : 'Category'}</span>
                <strong>{form.purposeOfVisit}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{form.visitDate}</strong>
              </div>
              <div>
                <span>Work Mode</span>
                <strong>{form.workMode || 'School Visit'}</strong>
              </div>
              <div>
                <span>Location</span>
                <strong>{form.actualLocation || 'Not added'}</strong>
              </div>
              <div>
                <span>CC</span>
                <strong>{form.ccEmails || 'No additional CC'}</strong>
              </div>
            </div>
            <div className="preview-copy">
              <h3>Actual Work Done</h3>
              <p>{form.actualWorkDone}</p>
              <h3>Session Summary</h3>
              <p>{effectiveSessionSummary}</p>
              <h3>Action Items</h3>
              <p>{effectiveActionItems || 'No action items added.'}</p>
            </div>
          </section>
        )}

        <div className="submit-bar">
          <div>
            <span>{currentStep < 4 ? `Step ${currentStep} of 4` : 'Final review'}</span>
            <strong>
              {currentStep === 1 && 'Pick the school or work context first, then move into the actual outcome.'}
              {currentStep === 2 && 'Capture actual work done and let the app build the summary and action items.'}
              {currentStep === 3 && 'Add recipients and evidence before preview.'}
              {currentStep === 4 && 'Preview the final report and confirm before sending.'}
            </strong>
          </div>
          <button
            type="button"
            className="ghost-button"
            onClick={() => setCurrentStep((step) => Math.max(1, step - 1))}
            disabled={loading || currentStep === 1}
          >
            Back
          </button>
          {currentStep < 4 && (
            <button
              type="button"
              className="ghost-button"
              onClick={handleNextStep}
              disabled={loading}
            >
              Next
            </button>
          )}
          <button type="button" className="ghost-button" onClick={clearDraft} disabled={loading}>
            Clear Draft
          </button>
          <button type="button" className="ghost-button" onClick={saveNamedDraft} disabled={loading}>
            Save Draft
          </button>
          <button
            type="button"
            className="ghost-button"
            onClick={openPdfPreview}
            disabled={loading || pdfPreviewing}
          >
            {pdfPreviewing ? 'Preparing...' : 'PDF Preview'}
          </button>
          <button type="submit" disabled={loading} className="primary-button">
            {loading ? 'Submitting...' : 'Open Review'}
          </button>
        </div>

        {message && <div className="status-text">{message}</div>}
      </form>

      {previewOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="preview-modal">
            <div className="panel-header">
              <div>
                <span className="eyebrow">Final check</span>
                <h2>Preview before sending</h2>
              </div>
              <button
                type="button"
                className="icon-button"
                onClick={() => setPreviewOpen(false)}
              >
                Close
              </button>
            </div>
            <div className="preview-grid">
              <div>
                <span>To</span>
                <strong>{form.schoolEmail || 'Internal log only'}</strong>
              </div>
              <div>
                <span>Reply-to</span>
                <strong>{form.programManagerEmail}</strong>
              </div>
              <div>
                <span>{isSchoolVisitMode ? 'School' : 'Work Item'}</span>
                <strong>
                  {form.schoolName} {isNewSchool ? '(New / Prospect)' : ''}
                </strong>
              </div>
              <div>
                <span>{isSchoolVisitMode ? 'Purpose' : 'Category'}</span>
                <strong>{form.purposeOfVisit}</strong>
              </div>
              <div>
                <span>Date</span>
                <strong>{form.visitDate}</strong>
              </div>
              <div>
                <span>Work Mode</span>
                <strong>{form.workMode || 'School Visit'}</strong>
              </div>
              <div>
                <span>Location</span>
                <strong>{form.actualLocation || 'Not added'}</strong>
              </div>
              <div>
                <span>CC</span>
                <strong>{form.ccEmails || 'No additional CC'}</strong>
              </div>
            </div>
            <div className="preview-copy">
              <h3>Actual Work Done</h3>
              <p>{form.actualWorkDone}</p>
              <h3>Session Summary</h3>
              <p>{effectiveSessionSummary}</p>
              <h3>Action Items</h3>
              <p>{effectiveActionItems || 'No action items added.'}</p>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="ghost-button"
                onClick={() => setPreviewOpen(false)}
              >
                Edit
              </button>
              <button
                type="button"
                className="primary-button"
                onClick={sendReport}
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Confirm and Send'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function readDrafts() {
  try {
    return JSON.parse(localStorage.getItem('schoolVisitDrafts') || '[]');
  } catch {
    localStorage.removeItem('schoolVisitDrafts');
    return [];
  }
}

function getEmailWarning(email) {
  const value = String(email || '').toLowerCase();
  if (!value) return '';
  if (/@(gmail|yahoo|outlook|hotmail)\./.test(value)) {
    return 'Personal email detected. Confirm this is the official school recipient.';
  }
  if (!value.includes('.')) return 'Email domain looks incomplete.';
  return '';
}

async function compressImage(file) {
  if (!file.type.startsWith('image/') || file.size < 900_000) return file;

  const image = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });

  const maxWidth = 1600;
  const scale = Math.min(1, maxWidth / image.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  URL.revokeObjectURL(image.src);

  if (!blob) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' });
}
