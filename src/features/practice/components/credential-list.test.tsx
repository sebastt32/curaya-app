import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Credential } from '@/shared/api/types';

import { CredentialList } from './credential-list';

function credential(overrides: Partial<Credential>): Credential {
  return {
    id: 'c1',
    type: 'degree',
    title: 'Médico cirujano',
    institution: 'Universidad Nacional',
    issuedYear: 2015,
    status: 'pending',
    rejectionReason: null,
    createdAt: '2026-11-01T10:00:00.000Z',
    ...overrides,
  };
}

describe('CredentialList', () => {
  it('shows status badges and the rejection reason', async () => {
    await render(
      <CredentialList
        credentials={[
          credential({ id: 'a', status: 'approved', title: 'Grado' }),
          credential({ id: 'b', status: 'rejected', title: 'Curso', rejectionReason: 'Ilegible' }),
        ]}
        onDelete={jest.fn()}
        deletingId={null}
      />,
    );
    expect(screen.getByText('Aprobado')).toBeOnTheScreen();
    expect(screen.getByText('Rechazado')).toBeOnTheScreen();
    expect(screen.getByText('Motivo: Ilegible')).toBeOnTheScreen();
  });

  it('offers delete only for pending and rejected credentials', async () => {
    const onDelete = jest.fn();
    await render(
      <CredentialList
        credentials={[
          credential({ id: 'a', status: 'approved', title: 'Grado' }),
          credential({ id: 'b', status: 'pending', title: 'Curso' }),
        ]}
        onDelete={onDelete}
        deletingId={null}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Eliminar Grado' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Eliminar Curso' }));
    expect(onDelete).toHaveBeenCalledWith('b');
  });
});
