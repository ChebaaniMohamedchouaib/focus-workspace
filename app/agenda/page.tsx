import Appointments from "../../components/Appointments";

export default function AgendaPage() {
  return (
    <div className="p-5">
      <header className="mb-6">
        <h1 className="text-xl font-bold">Agenda</h1>
        <p className="text-sm text-gray-400">Manage your appointments.</p>
      </header>
      <Appointments />
    </div>
  );
}
