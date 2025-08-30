// ✅ Supabase Setup
const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
const SUPABASE_ANON_KEY = "YOUR-ANON-KEY";
const { createClient } = supabase;
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ✅ Elements
const form = document.getElementById("gameForm");
const gamesContainer = document.getElementById("gamesContainer");

// ✅ Add Game
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(form);
  const game = Object.fromEntries(formData.entries());

  const { data, error } = await supabaseClient
    .from("predictions")
    .insert([game]);
  if (error) return alert(error.message);
  form.reset();
});

// ✅ Render Games
async function loadGames() {
  const { data: games, error } = await supabaseClient
    .from("predictions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return;
  }
  gamesContainer.innerHTML = "";
  games.forEach(renderGameCard);
}

// ✅ Create Card
function renderGameCard(game) {
  const card = document.createElement("div");
  card.className = "glass p-4 rounded-xl shadow-lg flex flex-col gap-3";

  card.innerHTML = `
    <h3 class="font-bold text-lg">${game.match_names}</h3>
    <p class="text-sm">Booking: ${game.booking_code}</p>
    <p class="text-sm">Price: ₵${game.price_ghc}</p>
    <span class="status-${game.status}">${game.status}</span>
    <div class="flex gap-2 mt-2">
      <button class="btn bg-green-600 hover:bg-green-700 text-sm" onclick="updateStatus('${game.id}', 'won')">Won</button>
      <button class="btn bg-yellow-500 hover:bg-yellow-600 text-black text-sm" onclick="updateStatus('${game.id}', 'pending')">Pending</button>
      <button class="btn bg-red-600 hover:bg-red-700 text-sm" onclick="updateStatus('${game.id}', 'lost')">Lost</button>
    </div>
    <div class="flex gap-2 mt-2">
      <button class="btn bg-purple-600 hover:bg-purple-700 text-sm" onclick="editGame('${game.id}')">Edit</button>
      <button class="btn bg-gray-700 hover:bg-gray-800 text-sm" onclick="deleteGame('${game.id}')">Delete</button>
    </div>
  `;

  gamesContainer.appendChild(card);
}

// ✅ Update Status
async function updateStatus(id, status) {
  const { error } = await supabaseClient
    .from("predictions")
    .update({ status })
    .eq("id", id);
  if (error) alert(error.message);
}

// ✅ Edit Game
async function editGame(id) {
  const { data, error } = await supabaseClient
    .from("predictions")
    .select("*")
    .eq("id", id)
    .single();
  if (error) return alert(error.message);

  form.match_names.value = data.match_names;
  form.booking_code.value = data.booking_code;
  form.price_ghc.value = data.price_ghc;
  form.type.value = data.type;
  form.status.value = data.status;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const updatedGame = Object.fromEntries(formData.entries());
    const { error: updateError } = await supabaseClient
      .from("predictions")
      .update(updatedGame)
      .eq("id", id);
    if (updateError) alert(updateError.message);
    form.reset();
    form.onsubmit = defaultSubmit;
  };
}

// ✅ Delete Game
async function deleteGame(id) {
  if (!confirm("Delete this game?")) return;
  const { error } = await supabaseClient
    .from("predictions")
    .delete()
    .eq("id", id);
  if (error) alert(error.message);
}

// ✅ Default submit (for re-adding after edit)
const defaultSubmit = form.onsubmit;

// ✅ Realtime Updates
supabaseClient
  .channel("predictions-changes")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "predictions" },
    loadGames
  )
  .subscribe();

// ✅ Initial Load
loadGames();
