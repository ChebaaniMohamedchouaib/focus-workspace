import Notes from "../../components/Notes";

export default function NotesPage() {
  return (
    <div className="p-5 h-full flex flex-col">
      <header className="mb-6 shrink-0">
        <h1 className="text-xl font-bold">Sticky Notes</h1>
        <p className="text-sm text-gray-400">Capture your thoughts.</p>
      </header>
      <Notes />
    </div>
  );
}
