import { fireEvent, render, screen } from '@testing-library/react-native';

import { ReviewDecision } from './review-decision';

describe('ReviewDecision', () => {
  it('approves without a reason', async () => {
    const onDecide = jest.fn();
    await render(<ReviewDecision onDecide={onDecide} submitting={false} serverError={null} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Aprobar' }));
    expect(onDecide).toHaveBeenCalledWith({ status: 'approved' });
  });

  it('requires a reason to reject', async () => {
    const onDecide = jest.fn();
    await render(<ReviewDecision onDecide={onDecide} submitting={false} serverError={null} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Rechazar' }));
    expect(onDecide).not.toHaveBeenCalled();
    expect(screen.getByText('Escribe el motivo del rechazo.')).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByLabelText('Motivo del rechazo'), '  Documento ilegible ');
    await fireEvent.press(screen.getByRole('button', { name: 'Rechazar' }));
    expect(onDecide).toHaveBeenCalledWith({
      status: 'rejected',
      rejectionReason: 'Documento ilegible',
    });
  });
});
