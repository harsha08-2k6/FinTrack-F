import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  Building2, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Receipt, 
  PieChart, 
  Layers, 
  Copy, 
  Check, 
  AlertCircle,
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import { authService } from '../services/authService';
import { departmentApi } from '../services/departmentApi';

export const ManagerRegister = ({ onNavigateLogin, onNavigateEmployeeRegister }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    departmentId: '',
    designation: ''
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [departments, setDepartments] = useState([]);
  const [loadingDepartments, setLoadingDepartments] = useState(true);
  const [departmentsError, setDepartmentsError] = useState('');

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [generatedId, setGeneratedId] = useState('');
  const [globalError, setGlobalError] = useState('');
  const [copied, setCopied] = useState(false);

  const fetchDepartments = async () => {
    setLoadingDepartments(true);
    setDepartmentsError('');
    try {
      const depts = await departmentApi.getAllDepartments();
      setDepartments(Array.isArray(depts) ? depts : []);
    } catch (err) {
      setDepartmentsError(err.message || 'Unable to load department directory from backend.');
    } finally {
      setLoadingDepartments(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'fullName':
        if (!value.trim()) error = 'Full name is required.';
        else if (value.trim().length < 2) error = 'Name must be at least 2 characters.';
        break;
      case 'email':
        if (!value.trim()) error = 'Corporate email address is required.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) error = 'Please enter a valid email address.';
        break;
      case 'phoneNumber':
        if (!value.trim()) error = 'Phone number is required.';
        else if (!/^[0-9+()\s-]{7,20}$/.test(value.trim())) error = 'Please enter a valid phone number.';
        break;
      case 'departmentId':
        if (!value) error = 'Please select your department.';
        break;
      case 'designation':
        if (!value.trim()) error = 'Designation is required.';
        break;
      default:
        break;
    }
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (globalError) setGlobalError('');
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setFieldErrors(prev => ({ ...prev, [name]: error }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGlobalError('');

    const errors = {};
    Object.keys(formData).forEach(key => {
      const err = validateField(key, formData[key]);
      if (err) errors[key] = err;
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const response = await authService.registerManager({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phoneNumber: formData.phoneNumber.trim(),
        departmentId: Number(formData.departmentId),
        designation: formData.designation.trim()
      });

      const assignedId = response?.managerId || response?.employeeId || response?.id || '';
      setGeneratedId(assignedId);
      setSubmitted(true);
    } catch (err) {
      setGlobalError(err.message || 'Manager registration failed. Please verify your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyId = () => {
    if (generatedId) {
      navigator.clipboard.writeText(generatedId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1.5rem',
      backgroundColor: '#F1F5F9',
      fontFamily: 'var(--font-main, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif)'
    }}>
      {/* Centered Two-Column Split Container */}
      <div style={{
        maxWidth: '1040px',
        width: '100%',
        background: '#FFFFFF',
        borderRadius: '24px',
        boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.12)',
        display: 'grid',
        gridTemplateColumns: '1.05fr 1fr',
        overflow: 'hidden',
        border: '1px solid #E2E8F0',
        transition: 'all 0.3s ease'
      }}>
        
        {/* LEFT COLUMN: Deep Navy Showcase Card */}
        <div style={{
          background: 'linear-gradient(170deg, #090E17 0%, #0F172A 60%, #0D1B2A 100%)',
          color: '#FFFFFF',
          padding: '3.5rem 3rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
          borderRadius: '20px',
          margin: '12px'
        }}>
          {/* Subtle Ambient Glow */}
          <div style={{
            position: 'absolute',
            top: '-80px',
            right: '-80px',
            width: '280px',
            height: '280px',
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.18) 0%, transparent 70%)',
            pointerEvents: 'none'
          }} />

          <div>
            {/* Top Brand Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '2.5rem' }}>
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)'
              }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18" />
                  <path d="m19 9-5 5-4-4-3 3" />
                </svg>
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '800', letterSpacing: '-0.01em', color: '#FFFFFF' }}>
                FinTrack
              </h2>
            </div>

            {/* Headline */}
            <div>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                padding: '0.25rem 0.65rem',
                borderRadius: '20px',
                background: 'rgba(16, 185, 129, 0.15)',
                color: '#10B981',
                fontSize: '0.75rem',
                fontWeight: '700',
                marginBottom: '1rem',
                letterSpacing: '0.05em'
              }}>
                TRACK. ANALYZE. SAVE.
              </div>
              <h1 style={{
                fontSize: '2.3rem',
                fontWeight: '800',
                lineHeight: 1.18,
                color: '#F8FAFC',
                marginBottom: '1.25rem',
                letterSpacing: '-0.03em'
              }}>
                Department budgets,<br />
                <span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic', color: '#10B981', fontWeight: '400', marginRight: '0.25rem' }}>
                  seamlessly
                </span>
                managed.
              </h1>

              <p style={{
                fontSize: '0.925rem',
                color: '#94A3B8',
                lineHeight: 1.6,
                marginBottom: '2rem'
              }}>
                Review and approve team claims, track department budget utilization, and maintain fiscal compliance.
              </p>
            </div>

            {/* Feature List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <Briefcase size={14} color="#10B981" />
                </div>
                <span style={{ fontSize: '0.85rem', color: '#CBD5E1', fontWeight: '500' }}>
                  Automatic Manager ID (MGR-YYYY-XXXX)
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <TrendingUp size={14} color="#10B981" />
                </div>
                <span style={{ fontSize: '0.85rem', color: '#CBD5E1', fontWeight: '500' }}>
                  Scoped Approvals for Authorized Department Only
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <ShieldCheck size={14} color="#10B981" />
                </div>
                <span style={{ fontSize: '0.85rem', color: '#CBD5E1', fontWeight: '500' }}>
                  Admin Approval & Single-Use Password Link
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <Layers size={14} color="#10B981" />
                </div>
                <span style={{ fontSize: '0.85rem', color: '#CBD5E1', fontWeight: '500' }}>
                  Zero Fake Data — Real Database Persistence
                </span>
              </div>
            </div>
          </div>

          {/* Footer Platform note */}
          <div style={{
            fontSize: '0.8rem',
            color: '#64748B',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '1.25rem',
            marginTop: '2rem'
          }}>
            FinTrack Corporate Financial Intelligence
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Registration Form / Success */}
        <div style={{
          padding: '3rem 2.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          {submitted ? (
            /* SUCCESS STATE WITH GENERATED ID */
            <div style={{ textAlign: 'center', animation: 'fadeIn 0.3s ease-in' }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: '#ECFDF5',
                border: '2px solid #10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
                color: '#10B981'
              }}>
                <CheckCircle2 size={34} />
              </div>

              <h2 style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
                Registration Submitted
              </h2>
              
              {/* GENERATED ID DISPLAY CARD */}
              <div style={{
                background: '#F8FAFC',
                border: '1.5px dashed #CBD5E1',
                borderRadius: '12px',
                padding: '1.25rem',
                margin: '1.25rem 0',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '0.72rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748B', marginBottom: '0.35rem' }}>
                  Generated Manager ID
                </div>
                <div style={{
                  fontSize: '1.65rem',
                  fontWeight: '800',
                  color: '#0F172A',
                  letterSpacing: '0.05em',
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem'
                }}>
                  <span>{generatedId}</span>
                  <button
                    onClick={handleCopyId}
                    type="button"
                    title="Copy Manager ID"
                    style={{
                      background: copied ? '#10B981' : '#E2E8F0',
                      color: copied ? '#FFFFFF' : '#334155',
                      border: 'none',
                      borderRadius: '6px',
                      padding: '0.35rem 0.6rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      fontSize: '0.72rem',
                      fontWeight: '700',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              {/* Exact Prompt Message */}
              <div style={{
                background: '#F0FDF4',
                border: '1px solid #BBF7D0',
                borderRadius: '12px',
                padding: '1.15rem',
                color: '#166534',
                fontSize: '0.875rem',
                lineHeight: 1.55,
                textAlign: 'left',
                marginBottom: '1.75rem'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: '700', marginBottom: '0.35rem', color: '#15803D' }}>
                  <ShieldCheck size={16} />
                  <span>Next Step: Admin Approval & Password Creation</span>
                </div>
                <p style={{ margin: 0 }}>
                  “Your registration has been submitted successfully and is awaiting Admin approval. After approval, you will receive an email with a secure link to create your own password.”
                </p>
              </div>

              <button
                type="button"
                onClick={onNavigateLogin}
                style={{
                  width: '100%',
                  height: '46px',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  transition: 'background 0.15s ease'
                }}
              >
                <span>Return to Sign In</span>
                <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            /* REGISTRATION FORM */
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '6px',
                  background: '#F0FDF4',
                  color: '#16A34A',
                  fontSize: '0.72rem',
                  fontWeight: '800',
                  marginBottom: '0.65rem',
                  letterSpacing: '0.04em'
                }}>
                  ROLE_MANAGER
                </div>
                <h1 style={{
                  fontSize: '1.85rem',
                  fontWeight: '800',
                  color: '#0F172A',
                  letterSpacing: '-0.02em',
                  marginBottom: '0.35rem'
                }}>
                  Register as Manager
                </h1>
                <p style={{ fontSize: '0.875rem', color: '#64748B', margin: 0 }}>
                  Fill in your corporate details. Your unique Manager ID will be generated automatically.
                </p>
              </div>

              {globalError && (
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.65rem',
                  padding: '0.75rem 1rem',
                  background: '#FEF2F2',
                  border: '1px solid #FECACA',
                  borderRadius: '10px',
                  color: '#DC2626',
                  fontSize: '0.85rem',
                  marginBottom: '1.25rem'
                }}>
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{globalError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {/* Full Name */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                    Full Name *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      name="fullName"
                      placeholder="e.g. Sarah Jenkins"
                      value={formData.fullName}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      style={{
                        width: '100%',
                        height: '44px',
                        padding: '0 0.85rem 0 2.4rem',
                        border: `1.5px solid ${fieldErrors.fullName ? '#EF4444' : '#E2E8F0'}`,
                        borderRadius: '10px',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        background: '#F8FAFC',
                        transition: 'border-color 0.15s ease'
                      }}
                    />
                    <User size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {fieldErrors.fullName && (
                    <span style={{ fontSize: '0.75rem', color: '#EF4444', marginTop: '0.25rem', display: 'block' }}>
                      {fieldErrors.fullName}
                    </span>
                  )}
                </div>

                {/* Corporate Email Address */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                    Corporate Email Address *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="email"
                      name="email"
                      placeholder="e.g. sarah.jenkins@fintrack.corp"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      style={{
                        width: '100%',
                        height: '44px',
                        padding: '0 0.85rem 0 2.4rem',
                        border: `1.5px solid ${fieldErrors.email ? '#EF4444' : '#E2E8F0'}`,
                        borderRadius: '10px',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        background: '#F8FAFC',
                        transition: 'border-color 0.15s ease'
                      }}
                    />
                    <Mail size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {fieldErrors.email && (
                    <span style={{ fontSize: '0.75rem', color: '#EF4444', marginTop: '0.25rem', display: 'block' }}>
                      {fieldErrors.email}
                    </span>
                  )}
                </div>

                {/* Phone & Designation Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                      Phone Number *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="tel"
                        name="phoneNumber"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        style={{
                          width: '100%',
                          height: '44px',
                          padding: '0 0.85rem 0 2.4rem',
                          border: `1.5px solid ${fieldErrors.phoneNumber ? '#EF4444' : '#E2E8F0'}`,
                          borderRadius: '10px',
                          fontSize: '0.9rem',
                          outline: 'none',
                          boxSizing: 'border-box',
                          background: '#F8FAFC'
                        }}
                      />
                      <Phone size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                    {fieldErrors.phoneNumber && (
                      <span style={{ fontSize: '0.75rem', color: '#EF4444', marginTop: '0.25rem', display: 'block' }}>
                        {fieldErrors.phoneNumber}
                      </span>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                      Designation *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="text"
                        name="designation"
                        placeholder="e.g. Operations Director"
                        value={formData.designation}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        style={{
                          width: '100%',
                          height: '44px',
                          padding: '0 0.85rem 0 2.4rem',
                          border: `1.5px solid ${fieldErrors.designation ? '#EF4444' : '#E2E8F0'}`,
                          borderRadius: '10px',
                          fontSize: '0.9rem',
                          outline: 'none',
                          boxSizing: 'border-box',
                          background: '#F8FAFC'
                        }}
                      />
                      <Briefcase size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                    {fieldErrors.designation && (
                      <span style={{ fontSize: '0.75rem', color: '#EF4444', marginTop: '0.25rem', display: 'block' }}>
                        {fieldErrors.designation}
                      </span>
                    )}
                  </div>
                </div>

                {/* Department Selection */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: '700', color: '#334155' }}>
                      Department *
                    </label>
                    {departmentsError && (
                      <button
                        type="button"
                        onClick={fetchDepartments}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#0284C7',
                          fontSize: '0.75rem',
                          fontWeight: '700',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: 0
                        }}
                      >
                        <RefreshCw size={12} />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>

                  <div style={{ position: 'relative' }}>
                    <select
                      name="departmentId"
                      value={formData.departmentId}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={loadingDepartments}
                      style={{
                        width: '100%',
                        height: '44px',
                        padding: '0 0.85rem 0 2.4rem',
                        border: `1.5px solid ${fieldErrors.departmentId ? '#EF4444' : '#E2E8F0'}`,
                        borderRadius: '10px',
                        fontSize: '0.9rem',
                        outline: 'none',
                        background: '#F8FAFC',
                        boxSizing: 'border-box',
                        color: formData.departmentId ? '#0F172A' : '#94A3B8'
                      }}
                    >
                      {loadingDepartments ? (
                        <option value="">Loading departments directory...</option>
                      ) : departmentsError ? (
                        <option value="">Failed to load departments — click Retry</option>
                      ) : departments.length === 0 ? (
                        <option value="">No departments configured yet in database</option>
                      ) : (
                        <>
                          <option value="">Select your department...</option>
                          {departments.map(d => (
                            <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>
                          ))}
                        </>
                      )}
                    </select>
                    <Building2 size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                  {fieldErrors.departmentId && (
                    <span style={{ fontSize: '0.75rem', color: '#EF4444', marginTop: '0.25rem', display: 'block' }}>
                      {fieldErrors.departmentId}
                    </span>
                  )}
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading || loadingDepartments}
                  style={{
                    marginTop: '0.4rem',
                    width: '100%',
                    height: '46px',
                    background: loading ? '#94A3B8' : '#0F172A',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    fontWeight: '700',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {loading ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      <span>Submitting Registration...</span>
                    </>
                  ) : (
                    <>
                      <span>Register as Manager</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Cross-navigation links */}
              <div style={{ marginTop: '1.5rem', paddingTop: '1.25rem', borderTop: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: '0.5rem', textAlign: 'center' }}>
                <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                  Registering as an Employee?{' '}
                  <button
                    type="button"
                    onClick={onNavigateEmployeeRegister}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#0284C7',
                      fontWeight: '700',
                      cursor: 'pointer',
                      padding: 0,
                      fontSize: '0.85rem'
                    }}
                  >
                    Register as Employee →
                  </button>
                </div>

                <div style={{ fontSize: '0.85rem', color: '#64748B' }}>
                  Already have an approved corporate account?{' '}
                  <button
                    type="button"
                    onClick={onNavigateLogin}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#0F172A',
                      fontWeight: '700',
                      cursor: 'pointer',
                      padding: 0,
                      fontSize: '0.85rem'
                    }}
                  >
                    Sign In
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManagerRegister;
