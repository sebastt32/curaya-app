import { fireEvent, render, screen } from '@testing-library/react-native';

import { BookingActions } from './booking-actions';

describe('BookingActions', () => {
  it('renders only the allowed actions', async () => {
    const onAction = jest.fn();
    await render(<BookingActions actions={['confirm', 'cancel']} onAction={onAction} pendingAction={null} />);
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Cancelar cita' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Marcar completada' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'No asistió' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onAction).toHaveBeenCalledWith('confirm');
  });

  it('renders nothing when no action is allowed', async () => {
    await render(<BookingActions actions={[]} onAction={jest.fn()} pendingAction={null} />);
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});
