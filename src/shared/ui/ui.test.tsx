import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { MinTouchTarget } from '@/constants/theme';
import { ApiError, NetworkError } from '@/shared/api/http-client';

import { Button } from './button';
import { Checkbox } from './checkbox';
import { OptionChips } from './option-chips';
import { ErrorState } from './state-views';

function minHeightOf(element: { props: { style?: unknown } }): number {
  const style = element.props.style;
  const flat = StyleSheet.flatten(typeof style === 'function' ? style({ pressed: false }) : style);
  return Number(flat?.minHeight ?? 0);
}

describe('shared UI accessibility', () => {
  it('Button exposes role, label, busy/disabled state and a 44pt target', async () => {
    const onPress = jest.fn();
    await render(<Button label="Guardar" loading onPress={onPress} />);
    const button = screen.getByRole('button', { name: 'Guardar' });
    expect(button).toBeDisabled();
    expect(button).toBeBusy();
    expect(minHeightOf(button)).toBeGreaterThanOrEqual(MinTouchTarget);
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });

  it('Checkbox exposes its checked state', async () => {
    await render(<Checkbox label="Acepto" checked onChange={jest.fn()} />);
    expect(screen.getByRole('checkbox', { name: 'Acepto' })).toBeChecked();
  });

  it('OptionChips are radios with a selected state and 44pt targets', async () => {
    const onChange = jest.fn();
    await render(
      <OptionChips
        options={[
          { value: 'a', label: 'Uno' },
          { value: 'b', label: 'Dos' },
        ]}
        value="a"
        onChange={onChange}
      />,
    );
    const selected = screen.getByRole('radio', { name: 'Uno' });
    expect(selected).toBeSelected();
    expect(minHeightOf(selected)).toBeGreaterThanOrEqual(MinTouchTarget);
    await fireEvent.press(screen.getByRole('radio', { name: 'Dos' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});

describe('ErrorState', () => {
  it('shows the mapped Spanish message and a retry action', async () => {
    const onRetry = jest.fn();
    await render(
      <ErrorState
        error={new ApiError(429, { statusCode: 429, code: 'RATE_LIMITED', message: 'x' })}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText('Demasiados intentos. Espera un minuto e intenta de nuevo.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalled();
  });

  it('explains connectivity problems', async () => {
    await render(<ErrorState error={new NetworkError(new Error('x'))} />);
    expect(screen.getByText(/No hay conexión con el servidor/)).toBeOnTheScreen();
  });
});
