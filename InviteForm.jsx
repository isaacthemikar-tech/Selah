import { useState } from "react";
import { supabase } from "../supabaseClient"; // adjust path if needed

export default function InviteForm({ groupId, user }) {
  const [email, setEmail] = useState("");

  const handleSendInvite = async () => {
    if (!email) return alert("Enter an email");

    const { data, error } = await supabase
      .from("group_invites")
      .insert([
        { group_id: groupId, invited_email: email, invited_by: user.id },
      ]);

    if (error) {
      console.error("Error sending invite:", error.message);
      alert("Failed to send invite");
    } else {
      alert("Invite sent!");
      setEmail("");
    }
  };

  return (
    <div>
      <input
        type="email"
        placeholder="Enter email to invite"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <button onClick={handleSendInvite}>Send Invite</button>
    </div>
  );
}
