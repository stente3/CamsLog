import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('App', () => {
  it('renders the token preview screen using the design token classes', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Train log' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Primary' })).toBeInTheDocument();
  });
});
