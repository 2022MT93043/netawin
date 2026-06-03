import { http, HttpResponse } from 'msw';

export const mockAuthResponses = {
  login: http.post('/api/auth/login', () => {
    return HttpResponse.json(
      {
        success: true,
        data: {
          id: 'user-123',
          email: 'test@example.com',
          name: 'Test User',
          role: 'USER',
          avatar: 'https://api.example.com/avatars/user-123.jpg',
          permissions: ['read', 'create', 'update'],
        },
        token: 'mock-jwt-token',
        expiresIn: 86400,
      },
      { status: 200 },
    );
  }),

  register: http.post('/api/auth/register', () => {
    return HttpResponse.json(
      {
        success: true,
        data: {
          id: 'user-456',
          email: 'newuser@example.com',
          name: 'New User',
          role: 'USER',
        },
        message: 'User registered successfully',
      },
      { status: 201 },
    );
  }),

  logout: http.post('/api/auth/logout', () => {
    return HttpResponse.json(
      {
        success: true,
        message: 'Logged out successfully',
      },
      { status: 200 },
    );
  }),

  refresh: http.post('/api/auth/refresh', () => {
    return HttpResponse.json(
      {
        success: true,
        token: 'mock-new-jwt-token',
        expiresIn: 86400,
      },
      { status: 200 },
    );
  }),

  forgotPassword: http.post('/api/auth/forgot-password', () => {
    return HttpResponse.json(
      {
        success: true,
        message: 'Password reset email sent',
      },
      { status: 200 },
    );
  }),

  resetPassword: http.post('/api/auth/reset-password', () => {
    return HttpResponse.json(
      {
        success: true,
        message: 'Password reset successfully',
      },
      { status: 200 },
    );
  }),

  getProfile: http.get('/api/users/profile', () => {
    return HttpResponse.json(
      {
        success: true,
        data: {
          id: 'user-123',
          email: 'test@example.com',
          name: 'Test User',
          role: 'USER',
          avatar: 'https://api.example.com/avatars/user-123.jpg',
          permissions: ['read', 'create', 'update'],
        },
      },
      { status: 200 },
    );
  }),
};

export const mockErrorResponses = {
  unauthorized: () => {
    return HttpResponse.json(
      {
        success: false,
        error: 'Unauthorized',
        message: 'Invalid credentials',
      },
      { status: 401 },
    );
  },

  forbidden: () => {
    return HttpResponse.json(
      {
        success: false,
        error: 'Forbidden',
        message: 'You do not have permission',
      },
      { status: 403 },
    );
  },

  notFound: () => {
    return HttpResponse.json(
      {
        success: false,
        error: 'Not Found',
        message: 'Resource not found',
      },
      { status: 404 },
    );
  },

  badRequest: () => {
    return HttpResponse.json(
      {
        success: false,
        error: 'Bad Request',
        message: 'Invalid input',
      },
      { status: 400 },
    );
  },

  serverError: () => {
    return HttpResponse.json(
      {
        success: false,
        error: 'Internal Server Error',
        message: 'Something went wrong',
      },
      { status: 500 },
    );
  },
};
