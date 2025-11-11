import InviteForm from "../components/InviteForm"; // adjust path if necessary

export default function GroupPage({ group, user }) {
  return (
    <div>
      <h1>{group.name}</h1>
      <InviteForm groupId={group.id} user={user} />
    </div>
  );
}
