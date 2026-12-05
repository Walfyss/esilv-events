import { useEffect, useState } from "react";
import Login from "./views/login";
import Register from "./views/register";
import Admin from "./views/admin";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState();
  // Pas de React Router : ce state choisit le formulaire affiché quand on n'est pas connecté
  const [view, setView] = useState("login");

  // A chaque changement de token, on charge l'utilisateur connecté (ou on le déconnecte)
  useEffect(() => {
    if (!token) {
      localStorage.removeItem("token");
      setUser(null);
      return;
    }

    localStorage.setItem("token", token);
    // l'id du user est dans le "sub" du token
    const payload = JSON.parse(atob(token.split(".")[1]));
    fetch("http://localhost:3000/api/users/" + payload.sub, {
      headers: {
        "authorization": "Bearer " + token
      }
    })
      .then(response => {
        // token expiré ou invalide => on se déconnecte
        if (!response.ok) return setToken(null);
        return response.json().then(data => setUser(data));
      });
  }, [token]);

  if (user === undefined) {
    return <p>Chargement...</p>
  }

  if (!user) {
    return <>
      <h1>Events</h1>
      {view === "login" && <>
        <Login onLogin={setToken} />
        <button onClick={() => setView("register")}>Pas de compte ? Créer un compte</button>
      </>}
      {view === "register" && <>
        <Register onRegister={() => setView("login")} />
        <button onClick={() => setView("login")}>Déjà un compte ? Se connecter</button>
      </>}
    </>
  }

  return <>
    <h1>Events</h1>
    <p>
      Connecté : {user.firstname} {user.lastname} ({user.role})
      <button onClick={() => setToken(null)}>Se déconnecter</button>
    </p>
    {user.role === "ADMIN" && <Admin />}
  </>
}

export default App
