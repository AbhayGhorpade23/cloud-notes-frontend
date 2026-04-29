import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, LogOut, FileText, Search } from "lucide-react";

const API = "https://cloud-notes-backend-bmby.onrender.com";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // ✅ Load notes
  const loadNotes = useCallback(async () => {
    if (!token) return;

    try {
      const res = await fetch(`${API}/notes`, {
        headers: {
          Authorization: token, // ✅ IMPORTANT (NO Bearer)
        },
      });

      const data = await res.json();

      if (data.error) {
        console.log("Token invalid");
        logout();
      } else {
        setNotes(data);
        setFilteredNotes(data);
      }
    } catch (err) {
      console.log(err);
    }
  }, [token]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  // ✅ Search filter
  useEffect(() => {
    const filtered = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(search.toLowerCase()) ||
        n.content.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredNotes(filtered);
  }, [search, notes]);

  // ✅ Auth
  const register = async () => {
    setError("");

    const res = await fetch(`${API}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (data.error) setError(data.error);
    else alert("Registered successfully! Now login.");
  };

  const login = async () => {
    setError("");

    const res = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (data.error) return setError(data.error);

    localStorage.setItem("token", data.token);
    setToken(data.token);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setNotes([]);
    setFilteredNotes([]);
  };

  // ✅ Notes CRUD
  const addNote = async () => {
    if (!title || !content) {
      setError("Title and content required");
      return;
    }

    await fetch(`${API}/notes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ title, content }),
    });

    setTitle("");
    setContent("");
    loadNotes();
  };

  const updateNote = async () => {
    await fetch(`${API}/notes/${selectedId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
      },
      body: JSON.stringify({ title, content }),
    });

    setSelectedId(null);
    setTitle("");
    setContent("");
    loadNotes();
  };

  const deleteNote = async () => {
    if (!selectedId) return;

    await fetch(`${API}/notes/${selectedId}`, {
      method: "DELETE",
      headers: {
        Authorization: token,
      },
    });

    setSelectedId(null);
    setTitle("");
    setContent("");
    loadNotes();
  };

  // ================= LOGIN UI =================
  if (!token) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginBox}>
          <h2>☁️ Cloud Notes</h2>

          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button onClick={login} style={styles.primaryBtn}>
            Login
          </button>

          <button onClick={register} style={styles.secondaryBtn}>
            Register
          </button>

          {error && <p style={{ color: "red" }}>{error}</p>}
        </div>
      </div>
    );
  }

  // ================= MAIN UI =================
  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <h2 style={styles.workspace}>📒 Workspace</h2>

        <div style={styles.searchBox}>
          <Search size={16} />
          <input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {filteredNotes.length === 0 ? (
          <p>No notes yet</p>
        ) : (
          filteredNotes.map((n) => (
            <div
              key={n._id}
              style={styles.noteItem}
              onClick={() => {
                setSelectedId(n._id);
                setTitle(n.title);
                setContent(n.content);
              }}
            >
              <FileText size={16} /> {n.title}
            </div>
          ))
        )}

        <div style={styles.logout} onClick={logout}>
          <LogOut size={16} /> Logout
        </div>
      </div>

      {/* Editor */}
      <div style={styles.editor}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled"
          style={styles.title}
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing..."
          style={styles.textarea}
        />

        <div style={{ display: "flex", gap: 10 }}>
          {selectedId ? (
            <>
              <button onClick={updateNote} style={styles.primaryBtn}>
                Update
              </button>
              <button onClick={deleteNote} style={styles.deleteBtn}>
                <Trash2 size={16} /> Delete
              </button>
            </>
          ) : (
            <button onClick={addNote} style={styles.primaryBtn}>
              Save
            </button>
          )}
        </div>
      </div>

      {/* Floating button */}
      <button
        onClick={() => {
          setSelectedId(null);
          setTitle("");
          setContent("");
        }}
        style={styles.fab}
      >
        <Plus size={24} />
      </button>
    </div>
  );
}

export default App;

// ================= STYLES =================
const styles = {
  container: { display: "flex", height: "100vh", fontFamily: "sans-serif" },

  sidebar: {
    width: 260,
    padding: 20,
    background: "linear-gradient(180deg, #667eea, #764ba2)",
    color: "white",
  },

  workspace: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },

  searchBox: {
    display: "flex",
    alignItems: "center",
    background: "white",
    borderRadius: 8,
    padding: "5px 10px",
    marginBottom: 15,
    color: "black",
  },

  searchInput: {
    border: "none",
    outline: "none",
    marginLeft: 5,
    width: "100%",
  },

  noteItem: {
    padding: 10,
    marginBottom: 5,
    borderRadius: 8,
    cursor: "pointer",
    background: "rgba(255,255,255,0.2)",
  },

  logout: {
    position: "absolute",
    bottom: 20,
    cursor: "pointer",
  },

  editor: { flex: 1, padding: 40, background: "#f4f6fb" },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    border: "none",
    width: "100%",
    marginBottom: 10,
  },

  textarea: {
    width: "100%",
    height: "60%",
    border: "none",
    outline: "none",
    fontSize: 16,
  },

  primaryBtn: {
    background: "#667eea",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: 8,
    cursor: "pointer",
  },

  deleteBtn: {
    background: "#ff4d4f",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: 8,
    cursor: "pointer",
  },

  fab: {
    position: "fixed",
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: "50%",
    background: "#667eea",
    color: "white",
    border: "none",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
  },

  loginContainer: {
    height: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #667eea, #764ba2)",
  },

  loginBox: {
    background: "white",
    padding: 30,
    borderRadius: 10,
    width: 300,
    textAlign: "center",
  },

  input: {
    width: "100%",
    padding: 10,
    marginBottom: 10,
  },

  secondaryBtn: {
    width: "100%",
    padding: 10,
    background: "#eee",
    border: "none",
    marginTop: 5,
  },
};