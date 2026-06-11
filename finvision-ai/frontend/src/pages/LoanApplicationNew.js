import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Tesseract from 'tesseract.js';

const API = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export default function LoanApplicationNew() {
  const [currentStep, setCurrentStep] = useState(1);
  const [user, setUser] = useState(null);
  const [consentGiven, setConsentGiven] = useState(false);
  const [consentTimestamp, setConsentTimestamp] = useState(null);
  const [realTimeEligibility, setRealTimeEligibility] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [documentVerification, setDocumentVerification] = useState({
    pan_verified: false,
    aadhaar_verified: false,
    pan_extracted: '',
    aadhaar_extracted: '',
    pan_processing: false,
    aadhaar_processing: false
  });
  const [autoSaveStatus, setAutoSaveStatus] = useState('');
  const [hasDraft, setHasDraft] = useState(false);
  
  const [formData, setFormData] = useState({
    // Step 1: Personal Information
    full_name: '',
    pan_number: '',
    aadhaar_number: '',
    date_of_birth: '',
    email: '',
    phone: '',
    
    // Step 2: Employment & Income
    employment_type: 'Salaried',
    company_name: '',
    designation: '',
    years_employed: '',
    monthly_income: '',
    other_income: '',
    
    // Step 3: Loan Details
    loan_type: 'Personal',
    loan_amount: '',
    loan_tenure: '12',
    loan_purpose: '',
    
    // Step 4: Documents
    pan_document: null,
    aadhaar_document: null,
    income_proof: null,
    address_proof: null
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Check for saved draft
      const savedDraft = localStorage.getItem(`loan_draft_${parsedUser.user_id}`);
      if (savedDraft) {
        const draft = JSON.parse(savedDraft);
        setHasDraft(true);
        
        // Ask user if they want to resume
        const resume = window.confirm(
          '📝 Draft Found!\n\n' +
          'We found a saved loan application draft from ' + new Date(draft.savedAt).toLocaleString() + '.\n\n' +
          'Would you like to resume from where you left off?\n\n' +
          'Click OK to resume, or Cancel to start fresh.'
        );
        
        if (resume) {
          setFormData(draft.formData);
          setCurrentStep(draft.currentStep || 1);
          setConsentGiven(draft.consentGiven || false);
          setConsentTimestamp(draft.consentTimestamp || null);
          setAutoSaveStatus('✓ Draft restored');
          setTimeout(() => setAutoSaveStatus(''), 3000);
        } else {
          // Clear draft if user wants to start fresh
          localStorage.removeItem(`loan_draft_${parsedUser.user_id}`);
          setHasDraft(false);
        }
      }
      
      // Pre-fill form with user data if no draft
      if (!savedDraft) {
        setFormData(prev => ({
          ...prev,
          full_name: parsedUser.name || '',
          monthly_income: parsedUser.employment?.monthly_income || '',
          employment_type: parsedUser.employment?.type || 'Salaried',
          company_name: parsedUser.employment?.company || ''
        }));
      }
    }
  }, []);

  // Auto-save effect - saves draft every time form data changes
  useEffect(() => {
    if (user && formData.full_name) {
      const saveDraft = () => {
        const draft = {
          formData,
          currentStep,
          consentGiven,
          consentTimestamp,
          savedAt: new Date().toISOString()
        };
        
        localStorage.setItem(`loan_draft_${user.user_id}`, JSON.stringify(draft));
        setAutoSaveStatus('💾 Auto-saved');
        
        // Clear status after 2 seconds
        setTimeout(() => setAutoSaveStatus(''), 2000);
      };
      
      // Debounce auto-save (wait 1 second after user stops typing)
      const timeoutId = setTimeout(saveDraft, 1000);
      
      return () => clearTimeout(timeoutId);
    }
  }, [formData, currentStep, consentGiven, consentTimestamp, user]);

  // Real-time eligibility calculation
  useEffect(() => {
    if (formData.monthly_income && formData.loan_amount && formData.loan_tenure) {
      calculateRealTimeEligibility();
    }
  }, [formData.monthly_income, formData.loan_amount, formData.loan_tenure]);

  const calculateRealTimeEligibility = () => {
    const income = parseFloat(formData.monthly_income) || 0;
    const loanAmount = parseFloat(formData.loan_amount) || 0;
    const tenure = parseInt(formData.loan_tenure) || 12;
    
    if (income > 0 && loanAmount > 0) {
      const emi = (loanAmount * 0.01) / tenure; // Simplified EMI calculation
      const emiToIncomeRatio = (emi / income) * 100;
      const maxEligibleAmount = income * 50; // 50x monthly income
      
      setRealTimeEligibility({
        eligible: emiToIncomeRatio < 50 && loanAmount <= maxEligibleAmount,
        emi: emi.toFixed(2),
        emiToIncomeRatio: emiToIncomeRatio.toFixed(2),
        maxEligibleAmount: maxEligibleAmount.toFixed(0),
        message: emiToIncomeRatio < 50 && loanAmount <= maxEligibleAmount 
          ? '✓ You are likely eligible for this loan'
          : '⚠️ Loan amount may be too high for your income'
      });
    }
  };

  const handleConsentChange = (e) => {
    const checked = e.target.checked;
    setConsentGiven(checked);
    if (checked) {
      const timestamp = new Date().toISOString();
      setConsentTimestamp(timestamp);
      // Log consent to backend
      logConsent(timestamp);
    }
  };

  const logConsent = async (timestamp) => {
    try {
      await axios.post(`${API}/loan/log-consent`, {
        user_id: user?.user_id,
        consent_type: 'PAN_AADHAAR_COLLECTION',
        timestamp: timestamp,
        ip_address: 'client_ip' // In production, get actual IP
      });
    } catch (err) {
      console.error('Error logging consent:', err);
    }
  };

  const maskAadhaar = (aadhaar) => {
    if (!aadhaar || aadhaar.length < 4) return aadhaar;
    return 'XXXX-XXXX-' + aadhaar.slice(-4);
  };

  const validatePAN = (pan) => {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan);
  };

  const validateAadhaar = (aadhaar) => {
    const aadhaarRegex = /^[0-9]{12}$/;
    return aadhaarRegex.test(aadhaar.replace(/\s/g, ''));
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (field, file) => {
    if (!file) return;
    
    // Store file reference
    setFormData(prev => ({ ...prev, [field]: file }));
    
    // Perform OCR with Amazon Textract for PAN and Aadhaar documents
    if (field === 'pan_document') {
      await verifyPANDocument(file);
    } else if (field === 'aadhaar_document') {
      await verifyAadhaarDocument(file);
    }
  };

  const verifyPANDocument = async (file) => {
    try {
      setDocumentVerification(prev => ({ ...prev, pan_processing: true }));
      
      // Use Tesseract.js to extract text from the uploaded image
      const result = await Tesseract.recognize(
        file,
        'eng',
        {
          logger: m => console.log(m) // Log progress
        }
      );
      
      const extractedText = result.data.text.toUpperCase();
      console.log('Extracted text from PAN:', extractedText);
      
      // Extract PAN number using regex pattern: ABCDE1234F
      const panRegex = /[A-Z]{5}[0-9]{4}[A-Z]{1}/g;
      const panMatches = extractedText.match(panRegex);
      
      if (!panMatches || panMatches.length === 0) {
        setDocumentVerification(prev => ({
          ...prev,
          pan_verified: false,
          pan_extracted: '',
          pan_processing: false
        }));
        alert('❌ Could not extract PAN number from document. Please ensure:\n• Image is clear and readable\n• PAN card is properly visible\n• Image is not blurry');
        return;
      }
      
      const extractedPAN = panMatches[0];
      const enteredPAN = formData.pan_number.toUpperCase();
      const matches = extractedPAN === enteredPAN;
      
      setDocumentVerification(prev => ({
        ...prev,
        pan_verified: matches,
        pan_extracted: extractedPAN,
        pan_processing: false
      }));
      
      if (matches) {
        alert('✅ PAN verification successful!\n\nEntered: ' + enteredPAN + '\nExtracted: ' + extractedPAN + '\n\nDocument matches entered details.');
      } else {
        alert('❌ PAN mismatch!\n\nEntered: ' + enteredPAN + '\nExtracted from document: ' + extractedPAN + '\n\nPlease upload the correct PAN card or update your PAN number.');
      }
    } catch (err) {
      console.error('Error verifying PAN:', err);
      setDocumentVerification(prev => ({ ...prev, pan_processing: false }));
      alert('❌ Error processing PAN document. Please try again with a clearer image.');
    }
  };

  const verifyAadhaarDocument = async (file) => {
    try {
      setDocumentVerification(prev => ({ ...prev, aadhaar_processing: true }));
      
      // Use Tesseract.js to extract text from the uploaded image
      const result = await Tesseract.recognize(
        file,
        'eng',
        {
          logger: m => console.log(m) // Log progress
        }
      );
      
      const extractedText = result.data.text;
      console.log('Extracted text from Aadhaar:', extractedText);
      
      // Extract Aadhaar number using regex pattern: 12 digits (with or without spaces)
      // Aadhaar format: XXXX XXXX XXXX or XXXXXXXXXXXX
      const aadhaarRegex = /\d{4}\s?\d{4}\s?\d{4}/g;
      const aadhaarMatches = extractedText.match(aadhaarRegex);
      
      if (!aadhaarMatches || aadhaarMatches.length === 0) {
        setDocumentVerification(prev => ({
          ...prev,
          aadhaar_verified: false,
          aadhaar_extracted: '',
          aadhaar_processing: false
        }));
        alert('❌ Could not extract Aadhaar number from document. Please ensure:\n• Image is clear and readable\n• Aadhaar card is properly visible\n• Image is not blurry\n• All 12 digits are visible');
        return;
      }
      
      // Remove spaces from extracted Aadhaar
      const extractedAadhaar = aadhaarMatches[0].replace(/\s/g, '');
      const enteredAadhaar = formData.aadhaar_number.replace(/\s/g, '');
      const matches = extractedAadhaar === enteredAadhaar;
      
      setDocumentVerification(prev => ({
        ...prev,
        aadhaar_verified: matches,
        aadhaar_extracted: extractedAadhaar,
        aadhaar_processing: false
      }));
      
      if (matches) {
        alert('✅ Aadhaar verification successful!\n\nEntered: ' + maskAadhaar(enteredAadhaar) + '\nExtracted: ' + maskAadhaar(extractedAadhaar) + '\n\nDocument matches entered details.');
      } else {
        alert('❌ Aadhaar mismatch!\n\nEntered: ' + maskAadhaar(enteredAadhaar) + '\nExtracted from document: ' + maskAadhaar(extractedAadhaar) + '\n\nPlease upload the correct Aadhaar card or update your Aadhaar number.');
      }
    } catch (err) {
      console.error('Error verifying Aadhaar:', err);
      setDocumentVerification(prev => ({ ...prev, aadhaar_processing: false }));
      alert('❌ Error processing Aadhaar document. Please try again with a clearer image.');
    }
  };

  const simulateOCR = async (file, docType) => {
    // This function is now replaced by verifyPANDocument and verifyAadhaarDocument
    console.log(`OCR processing ${docType}:`, file.name);
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        if (!consentGiven) {
          alert('Please provide consent to collect your personal information');
          return false;
        }
        if (!formData.full_name || !formData.email || !formData.phone) {
          alert('Please fill all required fields');
          return false;
        }
        if (formData.pan_number && !validatePAN(formData.pan_number)) {
          alert('Invalid PAN format. Format: ABCDE1234F');
          return false;
        }
        if (formData.aadhaar_number && !validateAadhaar(formData.aadhaar_number)) {
          alert('Invalid Aadhaar format. Must be 12 digits');
          return false;
        }
        return true;
      case 2:
        if (!formData.employment_type || !formData.monthly_income) {
          alert('Please fill all required employment fields');
          return false;
        }
        return true;
      case 3:
        if (!formData.loan_type || !formData.loan_amount || !formData.loan_purpose) {
          alert('Please fill all required loan details');
          return false;
        }
        return true;
      case 4:
        // Validate documents are uploaded
        if (!formData.pan_document || !formData.aadhaar_document || !formData.income_proof) {
          alert('Please upload all required documents (PAN, Aadhaar, Income Proof)');
          return false;
        }
        // Validate document verification
        if (!documentVerification.pan_verified) {
          alert('⚠️ PAN verification failed! The PAN number in your document does not match the entered PAN number. Please upload the correct document or update your PAN number.');
          return false;
        }
        if (!documentVerification.aadhaar_verified) {
          alert('⚠️ Aadhaar verification failed! The Aadhaar number in your document does not match the entered Aadhaar number. Please upload the correct document or update your Aadhaar number.');
          return false;
        }
        return true;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) return;
    
    setLoading(true);
    try {
      // Prepare application data without file objects
      const applicationData = {
        full_name: formData.full_name,
        pan_number: formData.pan_number,
        aadhaar_number: formData.aadhaar_number,
        date_of_birth: formData.date_of_birth,
        email: formData.email,
        phone: formData.phone,
        employment_type: formData.employment_type,
        company_name: formData.company_name,
        designation: formData.designation,
        years_employed: formData.years_employed,
        monthly_income: parseFloat(formData.monthly_income),
        other_income: parseFloat(formData.other_income) || 0,
        loan_type: formData.loan_type,
        loan_amount: parseFloat(formData.loan_amount),
        loan_tenure: formData.loan_tenure,
        loan_purpose: formData.loan_purpose,
        user_id: user?.user_id || 'GUEST',
        user_name: formData.full_name,
        cibil_score: user?.cibil_score || 750,
        finvision_score: user?.finvision_score || 820,
        eligibility_score: user?.eligibility_score || 795,
        consent_timestamp: consentTimestamp,
        aadhaar_masked: maskAadhaar(formData.aadhaar_number),
        // Document file names (not the file objects)
        pan_document_name: formData.pan_document?.name || '',
        aadhaar_document_name: formData.aadhaar_document?.name || '',
        income_proof_name: formData.income_proof?.name || '',
        address_proof_name: formData.address_proof?.name || ''
      };
      
      const res = await axios.post(`${API}/loan/apply-advanced`, applicationData);
      setResult(res.data);
      setCurrentStep(5); // Show result
      
      // Clear draft after successful submission
      if (user) {
        localStorage.removeItem(`loan_draft_${user.user_id}`);
        setAutoSaveStatus('✓ Application submitted - Draft cleared');
      }
    } catch (err) {
      alert('Error submitting application: ' + (err.response?.data?.detail || err.message));
    }
    setLoading(false);
  };

  const clearDraft = () => {
    if (window.confirm('Are you sure you want to clear the saved draft and start fresh?')) {
      if (user) {
        localStorage.removeItem(`loan_draft_${user.user_id}`);
        setHasDraft(false);
        setAutoSaveStatus('🗑️ Draft cleared');
        setTimeout(() => setAutoSaveStatus(''), 3000);
        
        // Reset form
        window.location.reload();
      }
    }
  };

  const renderStepIndicator = () => (
    <div style={{display: 'flex', justifyContent: 'center', marginBottom: '2rem', gap: '1rem'}}>
      {[1, 2, 3, 4].map(step => (
        <div key={step} style={{display: 'flex', alignItems: 'center'}}>
          <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: currentStep >= step ? '#3b82f6' : '#e2e8f0',
            color: currentStep >= step ? 'white' : '#64748b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: '600',
            fontSize: '1.1rem'
          }}>
            {step}
          </div>
          {step < 4 && (
            <div style={{
              width: '60px',
              height: '3px',
              background: currentStep > step ? '#3b82f6' : '#e2e8f0',
              marginLeft: '0.5rem'
            }} />
          )}
        </div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <div className="content-card">
      <h2 className="card-title">Step 1: Personal Information</h2>
      
      {/* DPDP Act 2023 Compliance - Consent */}
      <div style={{
        background: '#fff3cd',
        border: '2px solid #ffc107',
        borderRadius: '8px',
        padding: '1rem',
        marginBottom: '1.5rem'
      }}>
        <label style={{display: 'flex', alignItems: 'flex-start', gap: '0.75rem', cursor: 'pointer'}}>
          <input
            type="checkbox"
            checked={consentGiven}
            onChange={handleConsentChange}
            style={{width: '20px', height: '20px', marginTop: '2px', flexShrink: 0}}
          />
          <span style={{fontSize: '0.9rem', color: '#856404'}}>
            <strong>Consent for Data Collection (DPDP Act 2023):</strong><br/>
            I hereby provide my explicit consent to FinVision AI to collect, process, and store my PAN, Aadhaar, and other personal information for the purpose of loan application processing. I understand that my data will be securely stored and used only for this purpose.
          </span>
        </label>
        {consentTimestamp && (
          <p style={{fontSize: '0.75rem', color: '#856404', marginTop: '0.5rem', marginLeft: '2rem'}}>
            ✓ Consent recorded at: {new Date(consentTimestamp).toLocaleString()}
          </p>
        )}
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input
            type="text"
            className="form-input"
            value={formData.full_name}
            onChange={e => handleInputChange('full_name', e.target.value)}
            disabled={!consentGiven}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">PAN Number *</label>
          <input
            type="text"
            className="form-input"
            placeholder="ABCDE1234F"
            value={formData.pan_number}
            onChange={e => handleInputChange('pan_number', e.target.value.toUpperCase())}
            disabled={!consentGiven}
            maxLength="10"
            required
          />
          {formData.pan_number && !validatePAN(formData.pan_number) && (
            <p style={{color: '#ef4444', fontSize: '0.85rem', marginTop: '0.25rem'}}>
              Invalid PAN format
            </p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Aadhaar Number *</label>
          <input
            type="text"
            className="form-input"
            placeholder="123456789012"
            value={formData.aadhaar_number}
            onChange={e => handleInputChange('aadhaar_number', e.target.value.replace(/\D/g, ''))}
            disabled={!consentGiven}
            maxLength="12"
            required
          />
          {formData.aadhaar_number && (
            <p style={{color: '#64748b', fontSize: '0.85rem', marginTop: '0.25rem'}}>
              Display: {maskAadhaar(formData.aadhaar_number)}
            </p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Date of Birth *</label>
          <input
            type="date"
            className="form-input"
            value={formData.date_of_birth}
            onChange={e => handleInputChange('date_of_birth', e.target.value)}
            disabled={!consentGiven}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Email *</label>
          <input
            type="email"
            className="form-input"
            value={formData.email}
            onChange={e => handleInputChange('email', e.target.value)}
            disabled={!consentGiven}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Phone Number *</label>
          <input
            type="tel"
            className="form-input"
            placeholder="9876543210"
            value={formData.phone}
            onChange={e => handleInputChange('phone', e.target.value.replace(/\D/g, ''))}
            disabled={!consentGiven}
            maxLength="10"
            required
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="content-card">
      <h2 className="card-title">Step 2: Employment & Income</h2>
      
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Employment Type *</label>
          <select
            className="form-select"
            value={formData.employment_type}
            onChange={e => handleInputChange('employment_type', e.target.value)}
            required
          >
            <option>Salaried</option>
            <option>Self-employed</option>
            <option>Business Owner</option>
            <option>Freelancer</option>
            <option>Professional</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Company/Business Name *</label>
          <input
            type="text"
            className="form-input"
            value={formData.company_name}
            onChange={e => handleInputChange('company_name', e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Designation/Role</label>
          <input
            type="text"
            className="form-input"
            value={formData.designation}
            onChange={e => handleInputChange('designation', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Years Employed *</label>
          <input
            type="number"
            className="form-input"
            value={formData.years_employed}
            onChange={e => handleInputChange('years_employed', e.target.value)}
            min="0"
            max="50"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Monthly Income (₹) *</label>
          <input
            type="number"
            className="form-input"
            value={formData.monthly_income}
            onChange={e => handleInputChange('monthly_income', e.target.value)}
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Other Income (₹)</label>
          <input
            type="number"
            className="form-input"
            placeholder="Rental, investments, etc."
            value={formData.other_income}
            onChange={e => handleInputChange('other_income', e.target.value)}
            min="0"
          />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="content-card">
      <h2 className="card-title">Step 3: Loan Details</h2>
      
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Loan Type *</label>
          <select
            className="form-select"
            value={formData.loan_type}
            onChange={e => handleInputChange('loan_type', e.target.value)}
            required
          >
            <option>Personal</option>
            <option>Home</option>
            <option>Auto</option>
            <option>Business</option>
            <option>Education</option>
            <option>Gold</option>
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Loan Amount (₹) *</label>
          <input
            type="number"
            className="form-input"
            value={formData.loan_amount}
            onChange={e => handleInputChange('loan_amount', e.target.value)}
            min="10000"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Loan Tenure (months) *</label>
          <select
            className="form-select"
            value={formData.loan_tenure}
            onChange={e => handleInputChange('loan_tenure', e.target.value)}
            required
          >
            <option value="6">6 months</option>
            <option value="12">12 months</option>
            <option value="24">24 months</option>
            <option value="36">36 months</option>
            <option value="48">48 months</option>
            <option value="60">60 months</option>
            <option value="84">84 months</option>
            <option value="120">120 months</option>
          </select>
        </div>

        <div className="form-group" style={{gridColumn: '1 / -1'}}>
          <label className="form-label">Loan Purpose *</label>
          <textarea
            className="form-input"
            value={formData.loan_purpose}
            onChange={e => handleInputChange('loan_purpose', e.target.value)}
            rows="3"
            placeholder="Describe the purpose of this loan..."
            required
          />
        </div>
      </div>

      {/* Real-time Eligibility */}
      {realTimeEligibility && (
        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: realTimeEligibility.eligible ? '#d1fae5' : '#fee2e2',
          borderRadius: '8px',
          border: `2px solid ${realTimeEligibility.eligible ? '#10b981' : '#ef4444'}`
        }}>
          <h3 style={{
            color: realTimeEligibility.eligible ? '#065f46' : '#991b1b',
            marginBottom: '0.75rem',
            fontSize: '1.1rem'
          }}>
            {realTimeEligibility.message}
          </h3>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem'}}>
            <div>
              <p style={{fontSize: '0.85rem', color: '#64748b'}}>Estimated EMI</p>
              <p style={{fontWeight: '600', fontSize: '1.1rem'}}>₹{realTimeEligibility.emi}</p>
            </div>
            <div>
              <p style={{fontSize: '0.85rem', color: '#64748b'}}>EMI to Income Ratio</p>
              <p style={{fontWeight: '600', fontSize: '1.1rem'}}>{realTimeEligibility.emiToIncomeRatio}%</p>
            </div>
            <div>
              <p style={{fontSize: '0.85rem', color: '#64748b'}}>Max Eligible Amount</p>
              <p style={{fontWeight: '600', fontSize: '1.1rem'}}>₹{parseFloat(realTimeEligibility.maxEligibleAmount).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderStep4 = () => (
    <div className="content-card">
      <h2 className="card-title">Step 4: Document Upload & Verification</h2>
      <p style={{color: '#64748b', marginBottom: '1.5rem'}}>
        Upload clear copies of your documents. Files will be verified using OCR to match entered details.
      </p>
      
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">PAN Card *</label>
          <input
            type="file"
            className="form-input"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={e => handleFileUpload('pan_document', e.target.files[0])}
            required
          />
          {formData.pan_document && (
            <div style={{marginTop: '0.5rem'}}>
              <p style={{color: '#10b981', fontSize: '0.85rem'}}>
                📄 {formData.pan_document.name}
              </p>
              {documentVerification.pan_verified ? (
                <p style={{
                  color: '#10b981',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '0.25rem',
                  padding: '0.5rem',
                  background: '#d1fae5',
                  borderRadius: '6px'
                }}>
                  ✓ Verified: PAN matches document ({documentVerification.pan_extracted})
                </p>
              ) : documentVerification.pan_processing ? (
                <p style={{
                  color: '#f59e0b',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '0.25rem',
                  padding: '0.5rem',
                  background: '#fef3c7',
                  borderRadius: '6px'
                }}>
                  ⏳ Processing document with OCR... Please wait.
                </p>
              ) : documentVerification.pan_extracted ? (
                <p style={{
                  color: '#ef4444',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '0.25rem',
                  padding: '0.5rem',
                  background: '#fee2e2',
                  borderRadius: '6px'
                }}>
                  ✗ Mismatch: Extracted "{documentVerification.pan_extracted}" ≠ Entered "{formData.pan_number}"
                </p>
              ) : null}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Aadhaar Card *</label>
          <input
            type="file"
            className="form-input"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={e => handleFileUpload('aadhaar_document', e.target.files[0])}
            required
          />
          {formData.aadhaar_document && (
            <div style={{marginTop: '0.5rem'}}>
              <p style={{color: '#10b981', fontSize: '0.85rem'}}>
                📄 {formData.aadhaar_document.name}
              </p>
              {documentVerification.aadhaar_verified ? (
                <p style={{
                  color: '#10b981',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '0.25rem',
                  padding: '0.5rem',
                  background: '#d1fae5',
                  borderRadius: '6px'
                }}>
                  ✓ Verified: Aadhaar matches document ({maskAadhaar(documentVerification.aadhaar_extracted)})
                </p>
              ) : documentVerification.aadhaar_processing ? (
                <p style={{
                  color: '#f59e0b',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '0.25rem',
                  padding: '0.5rem',
                  background: '#fef3c7',
                  borderRadius: '6px'
                }}>
                  ⏳ Processing document with OCR... Please wait.
                </p>
              ) : documentVerification.aadhaar_extracted ? (
                <p style={{
                  color: '#ef4444',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  marginTop: '0.25rem',
                  padding: '0.5rem',
                  background: '#fee2e2',
                  borderRadius: '6px'
                }}>
                  ✗ Mismatch: Extracted "{maskAadhaar(documentVerification.aadhaar_extracted)}" ≠ Entered "{maskAadhaar(formData.aadhaar_number)}"
                </p>
              ) : null}
            </div>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Income Proof *</label>
          <input
            type="file"
            className="form-input"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={e => handleFileUpload('income_proof', e.target.files[0])}
            required
          />
          <p style={{fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem'}}>
            Salary slip, ITR, or bank statement
          </p>
          {formData.income_proof && (
            <p style={{color: '#10b981', fontSize: '0.85rem', marginTop: '0.25rem'}}>
              ✓ {formData.income_proof.name}
            </p>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Address Proof</label>
          <input
            type="file"
            className="form-input"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={e => handleFileUpload('address_proof', e.target.files[0])}
          />
          <p style={{fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem'}}>
            Utility bill, rental agreement, etc.
          </p>
          {formData.address_proof && (
            <p style={{color: '#10b981', fontSize: '0.85rem', marginTop: '0.25rem'}}>
              ✓ {formData.address_proof.name}
            </p>
          )}
        </div>
      </div>

      {/* Verification Summary */}
      {(formData.pan_document || formData.aadhaar_document) && (
        <div style={{
          marginTop: '1.5rem',
          padding: '1rem',
          background: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0'
        }}>
          <h3 style={{fontSize: '1rem', fontWeight: '600', marginBottom: '0.75rem'}}>
            📋 Document Verification Status
          </h3>
          <div style={{display: 'grid', gap: '0.5rem'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <span style={{fontSize: '1.2rem'}}>
                {documentVerification.pan_verified ? '✅' : '⏳'}
              </span>
              <span style={{fontSize: '0.9rem'}}>
                PAN Card: {documentVerification.pan_verified ? 'Verified' : 'Pending verification'}
              </span>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <span style={{fontSize: '1.2rem'}}>
                {documentVerification.aadhaar_verified ? '✅' : '⏳'}
              </span>
              <span style={{fontSize: '0.9rem'}}>
                Aadhaar Card: {documentVerification.aadhaar_verified ? 'Verified' : 'Pending verification'}
              </span>
            </div>
          </div>
        </div>
      )}

      <div style={{
        marginTop: '1.5rem',
        padding: '1rem',
        background: '#eff6ff',
        borderRadius: '8px',
        border: '1px solid #3b82f6'
      }}>
        <p style={{fontSize: '0.9rem', color: '#1e40af', marginBottom: '0.5rem'}}>
          <strong>🔍 Real OCR Verification:</strong> Your PAN and Aadhaar documents are automatically verified using Tesseract OCR technology.
        </p>
        <p style={{fontSize: '0.85rem', color: '#1e40af'}}>
          • The system extracts PAN/Aadhaar numbers from your uploaded images<br/>
          • Compares them with the details you entered in Step 1<br/>
          • You cannot proceed if verification fails<br/>
          • Ensure images are clear, well-lit, and all text is readable
        </p>
      </div>
    </div>
  );

  const renderResult = () => (
    <div className="content-card">
      <h2 className="card-title" style={{textAlign: 'center', color: '#10b981', marginBottom: '1.5rem'}}>
        ✓ Application Submitted Successfully!
      </h2>
      
      {result && (
        <>
          <div style={{
            background: '#e0f2fe',
            padding: '1.5rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
            border: '2px solid #0ea5e9',
            textAlign: 'center'
          }}>
            <p style={{fontSize: '0.9rem', color: '#0369a1', marginBottom: '0.5rem'}}>
              Application ID
            </p>
            <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#0c4a6e', fontFamily: 'monospace'}}>
              {result.application_id}
            </p>
          </div>

          <div className="result-grid">
            <div className="result-item">
              <p>AI Decision</p>
              <p style={{fontWeight: '600', color: result.decision === 'Eligible' ? '#10b981' : '#ef4444'}}>
                {result.decision}
              </p>
            </div>
            <div className="result-item">
              <p>Approved Amount</p>
              <p>₹{result.approved_amount?.toLocaleString()}</p>
            </div>
            <div className="result-item">
              <p>Interest Rate</p>
              <p>{result.interest_rate}</p>
            </div>
            <div className="result-item">
              <p>Status</p>
              <p style={{color: '#f59e0b', fontWeight: '600'}}>Pending Banker Review</p>
            </div>
          </div>

          <div style={{marginTop: '1.5rem', textAlign: 'center'}}>
            <button
              onClick={() => window.location.href = '/dashboard'}
              className="btn-primary"
            >
              Back to Dashboard
            </button>
          </div>
        </>
      )}
    </div>
  );

  return (
    <>
      <Navbar />
      <div className="loan-container">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Loan Application</h1>
          <p className="dashboard-subtitle">Complete 4-step application process</p>
          
          {/* Auto-save status indicator */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginTop: '1rem'
          }}>
            {autoSaveStatus && (
              <div style={{
                padding: '0.5rem 1rem',
                background: autoSaveStatus.includes('✓') ? '#d1fae5' : '#e0f2fe',
                color: autoSaveStatus.includes('✓') ? '#065f46' : '#0c4a6e',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                animation: 'fadeIn 0.3s ease-in'
              }}>
                {autoSaveStatus}
              </div>
            )}
            
            {hasDraft && currentStep < 5 && (
              <button
                onClick={clearDraft}
                style={{
                  padding: '0.5rem 1rem',
                  background: '#fee2e2',
                  color: '#991b1b',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={e => e.target.style.background = '#fecaca'}
                onMouseOut={e => e.target.style.background = '#fee2e2'}
              >
                🗑️ Clear Draft & Start Fresh
              </button>
            )}
          </div>
        </div>

        {user && currentStep < 5 && (
          <div className="content-card" style={{marginBottom: '1.5rem', background: '#f0f9ff'}}>
            <h3 style={{marginBottom: '1rem', color: '#1e40af'}}>Your Credit Profile</h3>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem'}}>
              <div style={{textAlign: 'center', padding: '0.75rem', background: '#eff6ff', borderRadius: '8px'}}>
                <p style={{fontSize: '0.75rem', color: '#64748b'}}>CIBIL Score</p>
                <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#3b82f6'}}>{user.cibil_score}</p>
              </div>
              <div style={{textAlign: 'center', padding: '0.75rem', background: '#f5f3ff', borderRadius: '8px'}}>
                <p style={{fontSize: '0.75rem', color: '#64748b'}}>FinVision Score</p>
                <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#8b5cf6'}}>{user.finvision_score}</p>
              </div>
              <div style={{textAlign: 'center', padding: '0.75rem', background: '#f0fdf4', borderRadius: '8px'}}>
                <p style={{fontSize: '0.75rem', color: '#64748b'}}>Eligibility Score</p>
                <p style={{fontSize: '1.5rem', fontWeight: '700', color: '#10b981'}}>{user.eligibility_score}</p>
              </div>
            </div>
          </div>
        )}

        {currentStep < 5 && renderStepIndicator()}

        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
        {currentStep === 5 && renderResult()}

        {currentStep < 5 && (
          <div style={{display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'space-between'}}>
            {currentStep > 1 && (
              <button
                onClick={prevStep}
                className="btn-primary"
                style={{background: '#64748b'}}
              >
                ← Previous
              </button>
            )}
            {currentStep < 4 && (
              <button
                onClick={nextStep}
                className="btn-primary"
                style={{marginLeft: 'auto'}}
              >
                Next →
              </button>
            )}
            {currentStep === 4 && (
              <button
                onClick={handleSubmit}
                className="btn-primary"
                disabled={loading}
                style={{marginLeft: 'auto'}}
              >
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
