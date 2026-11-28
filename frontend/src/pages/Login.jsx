import React from 'react';
import { Auth } from './Auth';

export const Login = ({ onNavigateManagerRegister, onNavigateEmployeeRegister, onNavigateForgotPassword, onSuccess }) => {
  return (
    <Auth
      initialMode="login"
      onSuccess={onSuccess}
      onNavigateForgotPassword={onNavigateForgotPassword}
      onNavigateManagerRegister={onNavigateManagerRegister}
      onNavigateEmployeeRegister={onNavigateEmployeeRegister}
    />
  );
};
