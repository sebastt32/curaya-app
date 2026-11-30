import { BookingsListScreen } from './screens/bookings-list-screen';

export function BookingsScreen() {
  return (
    <BookingsListScreen
      title="Reservas"
      subtitle="Tus citas con profesionales de la salud."
      emptyTitle="No tienes citas aquí"
      emptyDescription="Explora servicios y reserva tu primera cita."
    />
  );
}
