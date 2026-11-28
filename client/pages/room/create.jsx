import { useRouter } from "next/router";
import PageHeader from "../../components/layout/PageHeader";
import { CreateRoomForm } from "../../components/room/CreateRoomForm";

export default function CreateRoomPage() {
  const router = useRouter();

  const handleCreated = (room) => {
    router.push(`/room/${room.id}/lobby`);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <PageHeader
        title="Host a Game"
        description="Configure your session and invite players to join."
      />
      <CreateRoomForm onCreated={handleCreated} />
    </div>
  );
}

CreateRoomPage.layout = "main";