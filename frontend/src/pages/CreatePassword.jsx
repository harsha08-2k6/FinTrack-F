import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, CheckCircle2, AlertCircle, ArrowRight, ShieldCheck, UserCheck, Mail } from 'lucide-react';
import { authService } from '../services/authService';
import { getPasswordRuleResults, isStrongPassword } from '../utils/passwordValidation';

export const CreatePassword = ({ onNavigateLogin }) => {
  const [token, setToken] = useState('');
  const [tokenMeta, setTokenMeta] = useState(null);
  const [validating, setValidating] = useState(true);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get('token');
    if (tokenParam) {
      const cleanToken = tokenParam.trim();
      setToken(cleanToken);
      authService.validateSetupToken(cleanToken)
        .then(meta => {
          if (meta && meta.valid) {
            setTokenMeta(meta);
          } else {
            setError(meta?.message || 'This password setup link is invalid, expired, or has already been used.');
          }
        })
        .catch(err => {
          setError(err.message || 'Unable to validate password setup token. Please check your link.');
        })
        .finally(() => {
          setValidating(false);
        });
    } else {
      setError('Password setup token is missing from the URL. Please verify you clicked the full link from your approval email.');
      setValidating(false);
    }
  }, []);

  const passwordRules = getPasswordRuleResults(newPassword);
  const passwordStrong = isStrongPassword(newPassword);
  const passwordsMatch = confirmPassword.length > 0 && newPassword === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Invalid or missing password setup token.');
      return;
    }

    if (!passwordStrong) {
      setError('Please ensure your password satisfies all security criteria below.');
      return;
    }

    if (!passwordsMatch) {
      setError('Confirm password does not match new password.');
      return;
    }

    setLoading(true);
    try {
      await authService.createPassword(token, newPassword, confirmPassword);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Password creation failed. The setup link may have expired or already been used.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0F172A',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem'
      }}>
        <div style={{
          maxWidth: '560px',
          width: '100%',
          background: '#1E293B',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '2.5rem',
          textAlign: 'center',
          color: '#FFFFFF',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.4)'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'rgba(16, 185, 129, 0.15)',
            border: '2px solid #10B981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.5rem',
            color: '#10B981'
          }}>
            <CheckCircle2 size={36} />
          </div>

          <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '1rem', color: '#F8FAFC' }}>
            Account Activated!
          </h2>

          <p style={{
            fontSize: '1rem',
            lineHeight: 1.6,
            color: '#CBD5E1',
            background: '#0F172A',
            padding: '1.25rem',
            borderRadius: '10px',
            border: '1px solid #334155',
            marginBottom: '2rem',
            textAlign: 'left'
          }}>
            Your password has been created successfully. Your FinTrack account is now active. You can log in using your registered email address and password.
          </p>

          <button
            onClick={onNavigateLogin}
            style={{
              padding: '0.85rem 2rem',
              background: '#10B981',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              fontWeight: '700',
              fontSize: '0.95rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
          >
            <span>Proceed to Login</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0F172A',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem'
    }}>
      <div style={{
        maxWidth: '480px',
        width: '100%',
        background: '#FFFFFF',
        borderRadius: '16px',
        padding: '2.5rem',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
      }}>
        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'rgba(16, 185, 129, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#10B981',
            margin: '0 auto 1rem'
          }}>
            <ShieldCheck size={26} />
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
            Create Your Password
          </h1>
          <p style={{ color: '#64748B', fontSize: '0.875rem', marginTop: '0.35rem' }}>
            Set your corporate credentials to activate your approved FinTrack account.
          </p>
        </div>

        {/* User Identity Banner (Email & Assigned Role) */}
        {tokenMeta && (
          <div style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            marginBottom: '1.5rem',
            fontSize: '0.85rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Mail size={14} />
                <span>Account Email:</span>
              </span>
              <strong style={{ color: '#0F172A' }}>{tokenMeta.email}</strong>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <UserCheck size={14} />
                <span>Assigned Role:</span>
              </span>
              <span style={{
                background: tokenMeta.rawRole === 'ROLE_MANAGER' ? '#E0F2FE' : '#ECFDF5',
                color: tokenMeta.rawRole === 'ROLE_MANAGER' ? '#0369A1' : '#059669',
                padding: '2px 8px',
                borderRadius: '6px',
                fontWeight: '700',
                fontSize: '0.75rem'
              }}>
                {tokenMeta.role} ({tokenMeta.rawRole})
              </span>
            </div>
          </div>
        )}

        {validating && (
          <div style={{ textAlign: 'center', padding: '1rem', color: '#64748B', fontSize: '0.875rem' }}>
            Verifying your password setup token...
          </div>
        )}

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.75rem',
            padding: '0.85rem 1rem',
            background: '#FEF2F2',
            border: '1px solid #FEE2E2',
            borderRadius: '10px',
            color: '#DC2626',
            fontSize: '0.875rem',
            marginBottom: '1.5rem'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {/* New Password */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#334155', marginBottom: '0.35rem' }}>
              New Password *
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 2.5rem 0.75rem 2.5rem',
                  border: '1px solid #CBD5E1',
                  borderRadius: '9px',
                  fontSize: '0.9rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <Lock size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#94A3B8'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '700', color: '#334155', marginBottom: '0.35rem' }}>
              Confirm New Password *
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem 2.5rem 0.75rem 2.5rem',
                  border: `1px solid ${confirmPassword ? (passwordsMatch ? '#10B981' : '#EF4444') : '#CBD5E1'}`,
                  borderRadius: '9px',
                  fontSize: '0.9rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <Lock size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
            {confirmPassword && !passwordsMatch && (
              <span style={{ fontSize: '0.75rem', color: '#DC2626', marginTop: '0.25rem', display: 'block' }}>
                Passwords do not match
              </span>
            )}
          </div>

          {/* Password Validation Checklist */}
          <div style={{
            background: '#F8FAFC',
            border: '1px solid #E2E8F0',
            borderRadius: '9px',
            padding: '0.75rem 1rem',
            fontSize: '0.8rem'
          }}>
            <div style={{ fontWeight: '700', color: '#475569', marginBottom: '0.5rem' }}>Password Requirements:</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
              {passwordRules.map((rule, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: rule.valid ? '#059669' : '#94A3B8' }}>
                  <span>{rule.valid ? '✓' : '○'}</span>
                  <span>{rule.label}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !passwordStrong || !passwordsMatch || !token}
            style={{
              marginTop: '0.5rem',
              padding: '0.85rem',
              background: (!passwordStrong || !passwordsMatch || !token || loading) ? '#94A3B8' : '#0F172A',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '10px',
              fontWeight: '700',
              fontSize: '0.95rem',
              cursor: (!passwordStrong || !passwordsMatch || !token || loading) ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Activating Account...' : 'Create Password & Activate Account'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem' }}>
          <button
            type="button"
            onClick={onNavigateLogin}
            style={{ background: 'none', border: 'none', color: '#059669', fontWeight: '700', cursor: 'pointer' }}
          >
            Return to Login
          </button>
        </div>
      </div>
    </div>
  );
};
