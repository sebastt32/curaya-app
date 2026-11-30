import { fireEvent, render, screen } from '@testing-library/react-native';

import { ServiceForm } from './service-form';

const categories = [{ id: 3, name: 'Terapia física', slug: 'terapia-fisica' }];

describe('ServiceForm', () => {
  it('shows contract validation errors and does not submit', async () => {
    const onSubmit = jest.fn();
    await render(
      <ServiceForm categories={categories} onSubmit={onSubmit} submitting={false} serverError={null} />,
    );
    await fireEvent.changeText(screen.getByLabelText('Duración (minutos)'), '7');
    await fireEvent.press(screen.getByRole('button', { name: 'Publicar servicio' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.getByText('La duración debe ser de 10 a 480 minutos, en múltiplos de 5.'),
    ).toBeOnTheScreen();
  });

  it('submits the contract payload with the price parsed from COP format', async () => {
    const onSubmit = jest.fn();
    await render(
      <ServiceForm categories={categories} onSubmit={onSubmit} submitting={false} serverError={null} />,
    );
    await fireEvent.press(screen.getByRole('radio', { name: 'Terapia física' }));
    await fireEvent.changeText(screen.getByLabelText('Título'), 'Terapia física a domicilio');
    await fireEvent.changeText(
      screen.getByLabelText('Descripción'),
      'Sesión de rehabilitación con ejercicios guiados en casa.',
    );
    await fireEvent.changeText(screen.getByLabelText('Precio (COP)'), '$95.000');
    await fireEvent.press(screen.getByRole('radio', { name: 'A domicilio' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Publicar servicio' }));

    expect(onSubmit).toHaveBeenCalledWith({
      categoryId: 3,
      title: 'Terapia física a domicilio',
      description: 'Sesión de rehabilitación con ejercicios guiados en casa.',
      priceCop: 95000,
      durationMin: 60,
      modality: 'home_visit',
    });
  });
});
