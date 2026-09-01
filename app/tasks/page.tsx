import FollowUps from "../../components/FollowUps";

export default function TasksPage() {
  return (
    <div className="p-5">
      <header className="mb-6">
        <h1 className="text-xl font-bold">Tasks</h1>
        <p className="text-sm text-gray-400">Follow-up actions.</p>
      </header>
      <FollowUps />
    </div>
  );
}
