import { vi } from 'vitest';
import '@testing-library/jest-dom';

vi.mock('react-dom/client', async () => {
  const actual = await vi.importActual('react-dom/client') as {
    default: { createRoot: (container: HTMLElement) => { render: (ui: React.ReactNode) => void } };
    createRoot: (container: HTMLElement) => { render: (ui: React.ReactNode) => void };
  };
  const mockRoot = {
    render: vi.fn(),
  };
  const mockCreateRoot = vi.fn(() => mockRoot);
  return {
    ...actual,
    default: {
      ...actual.default,
      createRoot: mockCreateRoot,
    },
    createRoot: mockCreateRoot,
  };
});