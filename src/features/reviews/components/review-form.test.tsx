import { fireEvent, render, screen } from '@testing-library/react-native';

import { ReviewForm } from './review-form';

describe('ReviewForm', () => {
  it('requires a rating before sending', async () => {
    const onSubmit = jest.fn();
    await render(<ReviewForm onSubmit={onSubmit} submitting={false} serverError={null} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar calificación' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Elige de 1 a 5 estrellas.')).toBeOnTheScreen();
  });

  it('sends the rating and the trimmed comment', async () => {
    const onSubmit = jest.fn();
    await render(<ReviewForm onSubmit={onSubmit} submitting={false} serverError={null} />);
    await fireEvent.press(screen.getByRole('radio', { name: '4 estrellas' }));
    await fireEvent.changeText(screen.getByLabelText('Comentario (opcional)'), '  Muy amable ');
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar calificación' }));
    expect(onSubmit).toHaveBeenCalledWith({ rating: 4, comment: 'Muy amable' });
  });

  it('omits an empty comment', async () => {
    const onSubmit = jest.fn();
    await render(<ReviewForm onSubmit={onSubmit} submitting={false} serverError={null} />);
    await fireEvent.press(screen.getByRole('radio', { name: '5 estrellas' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar calificación' }));
    expect(onSubmit).toHaveBeenCalledWith({ rating: 5 });
  });
});
