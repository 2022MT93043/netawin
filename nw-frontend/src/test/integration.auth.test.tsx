import { describe, it, expect } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { render } from '@testing-library/react';
import { createMockLoginFormData, createMockRegisterFormData } from '@/test/factories';

/**
 * Integration Tests for Authentication Flow
 */
describe('Auth Flow Integration', () => {
  describe('Login Flow', () => {
    it('should complete full login workflow', async () => {
      const user = userEvent.setup();
      render(<RouterProvider router={router} />);

      // Navigate to login page
      const loginLink = screen.getByRole('link', { name: /sign in/i });
      await user.click(loginLink);

      await waitFor(() => {
        expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
      });

      // Fill in login form
      const formData = createMockLoginFormData();
      await user.type(screen.getByLabelText(/email address/i), formData.email);
      await user.type(screen.getByLabelText(/password/i), formData.password);

      // Submit form
      const submitButton = screen.getByRole('button', { name: /sign in/i });
      await user.click(submitButton);

      // Should redirect to dashboard after successful login
      await waitFor(
        () => {
          expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
        },
        { timeout: 3000 },
      );
    });

    it('should display error on invalid credentials', async () => {
      const user = userEvent.setup();
      render(<RouterProvider router={router} />);

      // Navigate to login
      await waitFor(() => {
        expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      });

      // Fill with invalid credentials
      await user.type(screen.getByLabelText(/email address/i), 'wrong@example.com');
      await user.type(screen.getByLabelText(/password/i), 'WrongPassword123!');

      // Submit
      await user.click(screen.getByRole('button', { name: /sign in/i }));

      // Should show error message
      await waitFor(() => {
        expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
      });
    });
  });

  describe('Register Flow', () => {
    it('should complete full registration workflow', async () => {
      const user = userEvent.setup();
      render(<RouterProvider router={router} />);

      // Navigate to register page
      const registerLink = screen.getByRole('link', { name: /create one/i });
      await user.click(registerLink);

      await waitFor(() => {
        expect(screen.getByText('Create your account')).toBeInTheDocument();
      });

      // Fill in registration form
      const formData = createMockRegisterFormData();
      await user.type(screen.getByLabelText(/email address/i), formData.email);
      await user.type(screen.getByLabelText(/^password/i), formData.password);
      await user.type(screen.getByLabelText(/confirm password/i), formData.confirmPassword);
      await user.type(screen.getByLabelText(/full name/i), formData.fullName);
      await user.click(screen.getByRole('checkbox', { name: /agree to terms/i }));

      // Submit form
      const submitButton = screen.getByRole('button', { name: /create account/i });
      await user.click(submitButton);

      // Should show success or redirect
      await waitFor(
        () => {
          expect(
            screen.getByText(/account created successfully|sign in to your account/i),
          ).toBeInTheDocument();
        },
        { timeout: 3000 },
      );
    });

    it('should validate password confirmation', async () => {
      const user = userEvent.setup();
      render(<RouterProvider router={router} />);

      // Navigate to register
      await waitFor(() => {
        expect(screen.getByText('Create your account')).toBeInTheDocument();
      });

      const formData = createMockRegisterFormData({ confirmPassword: 'DifferentPassword123!' });

      await user.type(screen.getByLabelText(/^password/i), formData.password);
      await user.type(screen.getByLabelText(/confirm password/i), formData.confirmPassword);

      await user.click(screen.getByRole('button', { name: /create account/i }));

      // Should show validation error
      await waitFor(() => {
        expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
      });
    });
  });

  describe('Password Reset Flow', () => {
    it('should navigate through forgot password flow', async () => {
      const user = userEvent.setup();
      render(<RouterProvider router={router} />);

      // Go to login
      await waitFor(() => {
        expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
      });

      // Click forgot password
      const forgotLink = screen.getByRole('link', { name: /forgot password/i });
      await user.click(forgotLink);

      // Should be on forgot password page
      await waitFor(() => {
        expect(screen.getByText(/forgot your password/i)).toBeInTheDocument();
      });

      // Submit email
      await user.type(screen.getByLabelText(/email address/i), 'test@example.com');
      await user.click(screen.getByRole('button', { name: /send reset link/i }));

      // Should show confirmation
      await waitFor(() => {
        expect(screen.getByText(/check your email/i)).toBeInTheDocument();
      });
    });
  });

  describe('Protected Routes', () => {
    it('should redirect to login when accessing protected route without auth', async () => {
      render(<RouterProvider router={router} />);

      // Try to navigate to dashboard without being logged in
      window.history.pushState({}, 'Dashboard', '/dashboard');

      await waitFor(() => {
        expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
      });
    });
  });
});
