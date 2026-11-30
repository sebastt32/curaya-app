import { fireEvent, render, screen } from '@testing-library/react-native';

import { RegisterForm } from './register-form';

async function fillValidForm() {
  await fireEvent.changeText(screen.getByLabelText('Nombre'), 'Ana');
  await fireEvent.changeText(screen.getByLabelText('Apellido'), 'Pérez');
  await fireEvent.changeText(screen.getByLabelText('Correo electrónico'), ' Ana@Example.com ');
  await fireEvent.changeText(screen.getByLabelText('Contraseña'), 'secreto123');
}

describe('RegisterForm', () => {
  it('does not submit without the data-processing consent', async () => {
    const onSubmit = jest.fn();
    await render(<RegisterForm onSubmit={onSubmit} submitting={false} serverError={null} />);
    await fillValidForm();

    await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      screen.getByText('Debes aceptar el tratamiento de tus datos personales para continuar.'),
    ).toBeOnTheScreen();
  });

  it('shows the Ley 1581 policy text', async () => {
    await render(<RegisterForm onSubmit={jest.fn()} submitting={false} serverError={null} />);
    expect(screen.getByText(/Ley 1581 de 2012/)).toBeOnTheScreen();
  });

  it('submits the contract payload once the consent is accepted', async () => {
    const onSubmit = jest.fn();
    await render(<RegisterForm onSubmit={onSubmit} submitting={false} serverError={null} />);
    await fillValidForm();
    await fireEvent.press(screen.getByRole('radio', { name: 'Soy profesional de la salud' }));
    await fireEvent.changeText(screen.getByLabelText('Celular WhatsApp (opcional)'), '300 123 4567');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Quiero recibir recordatorios por WhatsApp' }));
    await fireEvent.press(
      screen.getByRole('checkbox', { name: 'Acepto el tratamiento de mis datos personales' }),
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'ana@example.com',
      password: 'secreto123',
      firstName: 'Ana',
      lastName: 'Pérez',
      role: 'professional',
      phoneWhatsapp: '+573001234567',
      whatsappOptIn: true,
      dataConsent: true,
    });
  });

  it('omits the phone when it is empty', async () => {
    const onSubmit = jest.fn();
    await render(<RegisterForm onSubmit={onSubmit} submitting={false} serverError={null} />);
    await fillValidForm();
    await fireEvent.press(
      screen.getByRole('checkbox', { name: 'Acepto el tratamiento de mis datos personales' }),
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Crear cuenta' }));

    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('phoneWhatsapp');
    expect(onSubmit.mock.calls[0][0].role).toBe('client');
  });

  it('shows server field errors and the server message', async () => {
    await render(
      <RegisterForm
        onSubmit={jest.fn()}
        submitting={false}
        serverError="Ya existe una cuenta con este correo."
        serverFieldErrors={{ email: 'Correo en uso' }}
      />,
    );
    expect(screen.getByText('Ya existe una cuenta con este correo.')).toBeOnTheScreen();
    expect(screen.getByText('Correo en uso')).toBeOnTheScreen();
  });
});
