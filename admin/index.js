import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function AdminPage() {
  const [matchName, setMatchName] = useState("");
  const [prediction, setPrediction] = useState("");
  const [odds, setOdds] = useState("");
  const [matchDate, setMatchDate] = useState("");
  const [predictions, setPredictions] = useState([]);

  // Fetch predictions on load
  useEffect(() => {
    fetchPredictions();
  }, []);

  async function fetchPredictions() {
    const { data, error } = await supabase
      .from("predictions")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setPredictions(data);
  }

  async function addPrediction(e) {
    e.preventDefault();
    const { error } = await supabase.from("predictions").insert([
      {
        match_name: matchName,
        prediction,
        odds,
        match_date: matchDate,
      },
    ]);
    if (error) console.error(error);
    else {
      setMatchName("");
      setPrediction("");
      setOdds("");
      setMatchDate("");
      fetchPredictions();
    }
  }

  async function deletePrediction(id) {
    const { error } = await supabase.from("predictions").delete().eq("id", id);
    if (!error) fetchPredictions();
  }

  return (
    <div style={{ padding: 20 }}>
      <h1>Admin Portal</h1>

      <form onSubmit={addPrediction}>
        <input
          placeholder="Match Name"
          value={matchName}
          onChange={(e) => setMatchName(e.target.value)}
          required
        />
        <input
          placeholder="Prediction"
          value={prediction}
          onChange={(e) => setPrediction(e.target.value)}
          required
        />
        <input
          placeholder="Odds"
          type="number"
          step="0.01"
          value={odds}
          onChange={(e) => setOdds(e.target.value)}
          required
        />
        <input
          type="date"
          value={matchDate}
          onChange={(e) => setMatchDate(e.target.value)}
          required
        />
        <button type="submit">Add Prediction</button>
      </form>

      <h2>Predictions List</h2>
      <ul>
        {predictions.map((p) => (
          <li key={p.id}>
            {p.match_name} - {p.prediction} @ {p.odds} (Date: {p.match_date})
            <button onClick={() => deletePrediction(p.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
