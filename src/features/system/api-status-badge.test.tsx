import { render, screen } from '@testing-library/react-native';

import { ApiStatusBadge } from './api-status-badge';

describe('ApiStatusBadge', () => {
  it.each([
    ['checking', 'Verificando conexión…'],
    ['online', 'Servidor conectado'],
    ['offline', 'Sin conexión con el servidor'],
  ] as const)('shows the %s state', async (status, label) => {
    await render(<ApiStatusBadge status={status} />);
    expect(screen.getByText(label)).toBeOnTheScreen();
  });
});
