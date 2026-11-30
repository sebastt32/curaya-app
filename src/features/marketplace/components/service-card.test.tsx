import { fireEvent, render, screen } from '@testing-library/react-native';

import type { ServiceListItem } from '@/shared/api/types';

import { ServiceCard } from './service-card';

const item: ServiceListItem = {
  id: 's1',
  title: 'Terapia física a domicilio',
  description: 'Rehabilitación en casa',
  priceCop: 95000,
  durationMin: 60,
  modality: 'home_visit',
  isActive: true,
  category: { id: 3, name: 'Terapia física', slug: 'terapia-fisica' },
  professional: {
    id: 'p1',
    firstName: 'Laura',
    lastName: 'Gómez',
    city: 'Medellín',
    specialty: { id: 3, name: 'Fisioterapia' },
    isVerified: true,
    photoUrl: null,
    rating: { average: 4.7, count: 9 },
  },
};

describe('ServiceCard', () => {
  it('shows price, modality, professional, city, rating and the verified badge', async () => {
    await render(<ServiceCard item={item} onPress={jest.fn()} />);
    expect(screen.getByText('$95.000')).toBeOnTheScreen();
    expect(screen.getByText(/A domicilio/)).toBeOnTheScreen();
    expect(screen.getByText(/Laura Gómez/)).toBeOnTheScreen();
    expect(screen.getByText(/Medellín/)).toBeOnTheScreen();
    expect(screen.getByText('★ 4,7 (9)')).toBeOnTheScreen();
    expect(screen.getByText('Verificado')).toBeOnTheScreen();
  });

  it('hides the badge for unverified professionals and opens on press', async () => {
    const onPress = jest.fn();
    await render(
      <ServiceCard
        item={{ ...item, professional: { ...item.professional, isVerified: false } }}
        onPress={onPress}
      />,
    );
    expect(screen.queryByText('Verificado')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /Terapia física a domicilio/ }));
    expect(onPress).toHaveBeenCalled();
  });
});
