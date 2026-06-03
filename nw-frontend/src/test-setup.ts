/// <reference types="vitest/globals" />
import '@testing-library/jest-dom';
import { setupServer } from 'msw/node';
import { mockAuthResponses } from './test/mock-api';

/**
 * Setup Mock Service Worker for API mocking
 */
const server = setupServer(
  mockAuthResponses.login,
  mockAuthResponses.register,
  mockAuthResponses.logout,
  mockAuthResponses.refresh,
  mockAuthResponses.forgotPassword,
  mockAuthResponses.resetPassword,
  mockAuthResponses.getProfile,
);

/**
 * Start server before all tests
 */
beforeAll(() => server.listen());

/**
 * Reset handlers after each test
 */
afterEach(() => server.resetHandlers());

/**
 * Clean up after all tests
 */
afterAll(() => server.close());
