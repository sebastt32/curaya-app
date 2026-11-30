import { fireEvent, render, screen } from '@testing-library/react-native';

import { CredentialUploadForm } from './credential-upload-form';

async function fillMetadata() {
  await fireEvent.press(screen.getByRole('radio', { name: 'Título profesional' }));
  await fireEvent.changeText(screen.getByLabelText('Título'), 'Fisioterapeuta');
  await fireEvent.changeText(screen.getByLabelText('Institución'), 'Universidad del Valle');
  await fireEvent.changeText(screen.getByLabelText('Año de expedición'), '2018');
}

describe('CredentialUploadForm', () => {
  it('rejects a file larger than 5 MB and does not submit', async () => {
    const onSubmit = jest.fn();
    const pickFile = jest.fn().mockResolvedValue({
      uri: 'file:///big.pdf',
      name: 'big.pdf',
      mimeType: 'application/pdf',
      size: 6 * 1024 * 1024,
    });
    await render(
      <CredentialUploadForm pickFile={pickFile} onSubmit={onSubmit} submitting={false} serverError={null} />,
    );
    await fillMetadata();
    await fireEvent.press(screen.getByRole('button', { name: /Elegir archivo/ }));
    expect(await screen.findByText('El archivo pesa más de 5 MB. Elige uno más liviano.')).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Enviar a verificación' }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits metadata and the picked file', async () => {
    const onSubmit = jest.fn();
    const pickFile = jest.fn().mockResolvedValue({
      uri: 'file:///titulo.png',
      name: 'titulo.png',
      mimeType: null,
      size: 1000,
    });
    await render(
      <CredentialUploadForm pickFile={pickFile} onSubmit={onSubmit} submitting={false} serverError={null} />,
    );
    await fillMetadata();
    await fireEvent.press(screen.getByRole('button', { name: /Elegir archivo/ }));
    await screen.findByText(/titulo\.png/);
    await fireEvent.press(screen.getByRole('button', { name: 'Enviar a verificación' }));

    expect(onSubmit).toHaveBeenCalledWith({
      file: { uri: 'file:///titulo.png', name: 'titulo.png', mimeType: 'image/png' },
      type: 'degree',
      title: 'Fisioterapeuta',
      institution: 'Universidad del Valle',
      issuedYear: 2018,
    });
  });
});
