import { fireEvent, render, screen } from '@testing-library/react-native';

import { AvailabilityEditor } from './availability-editor';

describe('AvailabilityEditor', () => {
  it('blocks saving overlapping blocks of the same day', async () => {
    const onSave = jest.fn();
    await render(
      <AvailabilityEditor
        initial={[{ weekday: 1, startTime: '08:00', endTime: '12:00' }]}
        onSave={onSave}
        saving={false}
        serverError={null}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Agregar horario el Lunes' }));
    await fireEvent.changeText(screen.getByLabelText('Lunes, horario 2, inicio'), '11:00');
    await fireEvent.changeText(screen.getByLabelText('Lunes, horario 2, fin'), '13:00');
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar disponibilidad' }));

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText('Este horario se cruza con otro del mismo día.')).toBeOnTheScreen();
  });

  it('saves valid blocks sorted by weekday and start time', async () => {
    const onSave = jest.fn();
    await render(
      <AvailabilityEditor
        initial={[
          { weekday: 3, startTime: '14:00', endTime: '18:00' },
          { weekday: 1, startTime: '08:00', endTime: '12:00' },
        ]}
        onSave={onSave}
        saving={false}
        serverError={null}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Eliminar Miércoles, horario 1' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Guardar disponibilidad' }));

    expect(onSave).toHaveBeenCalledWith([{ weekday: 1, startTime: '08:00', endTime: '12:00' }]);
  });
});
