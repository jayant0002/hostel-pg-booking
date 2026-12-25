import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { AuthProvider, useAuth } from './AuthContext';

function AuthState() {
  const { user, login, logout } = useAuth();

  return (
    <div>
      <span>{user?.name || 'Logged out'}</span>
      <span>{user?.role || 'No role'}</span>
      <button onClick={() => login({ name: 'Ada Lovelace', role: 'admin' }, 'test-token')}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

beforeEach(() => {
  localStorage.clear();
});

test('updates auth state immediately and clears persisted credentials on logout', () => {
  render(
    <AuthProvider>
      <AuthState />
    </AuthProvider>
  );

  fireEvent.click(screen.getByRole('button', { name: 'Login' }));

  expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  expect(screen.getByText('admin')).toBeInTheDocument();
  expect(localStorage.getItem('user')).toBe(JSON.stringify({ name: 'Ada Lovelace', role: 'admin' }));
  expect(localStorage.getItem('token')).toBe('test-token');

  fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

  expect(screen.getByText('Logged out')).toBeInTheDocument();
  expect(localStorage.getItem('user')).toBeNull();
  expect(localStorage.getItem('token')).toBeNull();
});

test('restores the authenticated user from localStorage on mount', () => {
  localStorage.setItem('user', JSON.stringify({ name: 'Ada Lovelace', role: 'admin' }));
  localStorage.setItem('token', 'test-token');

  render(
    <AuthProvider>
      <AuthState />
    </AuthProvider>
  );

  expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  expect(screen.getByText('admin')).toBeInTheDocument();
});
