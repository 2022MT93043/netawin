import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/pages/auth/LoginPage';
import { render } from '@/test/test-utils';
import { createMockLoginFormData } from '@/test/factories';

/**
 * Unit Tests for LoginPage Component
 */
describe('LoginPage', () => {
  describe('Component Rendering', () => {
    it('should render login form with all fields', () => {
      render(<LoginPage />, { route: '/auth/login' });

      expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
      expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    });

    it('should display signup link', () => {
      render(<LoginPage />, { route: '/auth/login' });

      const signupLink = screen.getByRole('link', { name: /create one/i });
      expect(signupLink).toBeInTheDocument();
      expect(signupLink).toHaveAttribute('href', '/auth/register');
    });

    it('should display forgot password link', () => {
      render(<LoginPage />, { route: '/auth/login' });

      const forgotLink = screen.getByRole('link', { name: /forgot password/i });
      expect(forgotLink).toBeInTheDocument();
      expect(forgotLink).toHaveAttribute('href', '/auth/forgot-password');
    });

    it('should have remember me checkbox', () => {
      render(<LoginPage />, { route: '/auth/login' });

      expect(screen.getByRole('checkbox', { name: /remember me/i })).toBeInTheDocument();
    });
  });

  describe('Form Validation', () => {
    it('should show email validation error', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const emailInput = screen.getByLabelText(/email address/i);
      await user.type(emailInput, 'invalid-email');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText(/invalid email address/i)).toBeInTheDocument();
      });
    });

    it('should show password validation error', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const passwordInput = screen.getByLabelText(/password/i);
      await user.type(passwordInput, 'short');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(screen.getByText(/password must be at least 8 characters/i)).toBeInTheDocument();
      });
    });

    it('should not show validation errors for valid inputs', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const formData = createMockLoginFormData();
      const emailInput = screen.getByLabelText(/email address/i);
      const passwordInput = screen.getByLabelText(/password/i);

      await user.type(emailInput, formData.email);
      await user.type(passwordInput, formData.password);

      const submitButton = screen.getByRole('button', { name: /sign in/i });
      await user.click(submitButton);

      // Wait for form submission
      await waitFor(() => {
        expect(screen.queryByText(/invalid email address/i)).not.toBeInTheDocument();
        expect(
          screen.queryByText(/password must be at least 8 characters/i),
        ).not.toBeInTheDocument();
      });
    });
  });

  describe('User Interactions', () => {
    it('should allow typing in email field', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const emailInput = screen.getByLabelText(/email address/i) as HTMLInputElement;
      await user.type(emailInput, 'test@example.com');

      expect(emailInput.value).toBe('test@example.com');
    });

    it('should allow typing in password field', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const passwordInput = screen.getByLabelText(/password/i) as HTMLInputElement;
      await user.type(passwordInput, 'Password123!');

      expect(passwordInput.value).toBe('Password123!');
    });

    it('should toggle remember me checkbox', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const rememberCheckbox = screen.getByRole('checkbox', {
        name: /remember me/i,
      }) as HTMLInputElement;

      expect(rememberCheckbox.checked).toBe(false);
      await user.click(rememberCheckbox);
      expect(rememberCheckbox.checked).toBe(true);
    });

    it('should submit form with valid data', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const formData = createMockLoginFormData();

      await user.type(screen.getByLabelText(/email address/i), formData.email);
      await user.type(screen.getByLabelText(/password/i), formData.password);
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Wait for async login operation
      await waitFor(() => {
        expect(screen.queryByText(/signing in/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Remember Me Functionality', () => {
    it('should store remember me preference in localStorage', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const formData = createMockLoginFormData({ rememberMe: true });

      await user.type(screen.getByLabelText(/email address/i), formData.email);
      await user.type(screen.getByLabelText(/password/i), formData.password);
      await user.click(screen.getByRole('checkbox', { name: /remember me/i }));
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(localStorage.getItem('nw_remember_me')).toBe('1');
      });
    });

    it('should clear remember me from localStorage when unchecked', async () => {
      const user = userEvent.setup();
      localStorage.setItem('nw_remember_me', '1');

      render(<LoginPage />, { route: '/auth/login' });

      const formData = createMockLoginFormData({ rememberMe: false });

      await user.type(screen.getByLabelText(/email address/i), formData.email);
      await user.type(screen.getByLabelText(/password/i), formData.password);
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(localStorage.getItem('nw_remember_me')).toBeNull();
      });
    });
  });

  describe('Accessibility', () => {
    it('should have proper aria attributes for error states', async () => {
      const user = userEvent.setup();
      render(<LoginPage />, { route: '/auth/login' });

      const emailInput = screen.getByLabelText(/email address/i);
      await user.type(emailInput, 'invalid');
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      await waitFor(() => {
        expect(emailInput).toHaveAttribute('aria-invalid', 'true');
      });
    });

    it('should have proper form structure', () => {
      render(<LoginPage />, { route: '/auth/login' });

      const form = screen.getByRole('button', { name: /sign in/i }).closest('form');
      expect(form).toBeInTheDocument();
      expect(form).toHaveAttribute('noValidate');
    });
  });
});
