"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function Notes() {
  const [note, setNote] = useState("");
  const [notes, setNotes] = useState([]);
  const [userEmail, setUserEmail] = useState("");

  const router = useRouter();

  // ✅ Fetch logged-in user
  const getUser = async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      setUserEmail(data.user.email);
    } else {
      router.push("/");
    }
  };

  // ✅ Fetch notes
  const fetchNotes = async () => {
    const { data } = await supabase.from("notes").select("*");
    setNotes(data);
  };

  // ✅ Add note
  const addNote = async () => {
    const { data } = await supabase.auth.getUser();

    await supabase.from("notes").insert([
      {
        content: note,
        user_id: data.user.id,
      },
    ]);

    setNote("");
    fetchNotes();
  };

  // ✅ Delete note
  const deleteNote = async (id) => {
    await supabase.from("notes").delete().eq("id", id);
    fetchNotes();
  };

  // ✅ Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  useEffect(() => {
    getUser();
    fetchNotes();
  }, []);

  return (
    <div className="p-10">
      {/* 🔥 Top Bar */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">Hi, {userEmail}</h2>

        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      <h1 className="text-2xl mb-4">Notes</h1>

      <input
        className="border p-2 mr-2"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Write a note..."
      />
      <button onClick={addNote} className="bg-green-500 text-white p-2">
        Add
      </button>

      <ul className="mt-4">
        {notes?.map((n) => (
          <li key={n.id} className="mb-2">
            {n.content}
            <button
              onClick={() => deleteNote(n.id)}
              className="ml-2 text-red-500"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
