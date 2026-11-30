import { BookingsListScreen } from './bookings-list-screen';

export function AgendaScreen() {
  return (
    <BookingsListScreen
      title="Agenda"
      subtitle="Confirma, cancela y completa las citas que te reservan."
      emptyTitle="No hay citas en tu agenda"
      emptyDescription="Cuando un paciente reserve uno de tus servicios aparecerá aquí."
    />
  );
}
