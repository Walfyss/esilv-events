import { useEffect, useState } from "react";
import Login from "./views/login";
import Register from "./views/register";
import Admin from "./views/admin";
import Events from "./views/events";
import MyRegistrations from "./views/my-registrations";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState();
  // Pas de React Router : ce state choisit le formulaire affiché quand on n'est pas connecté
  const [view, setView] = useState("login");
  // page affichée quand on est connecté
  const [page, setPage] = useState("events");

  // A chaque changement de token, on charge l'utilisateur connecté (ou on le déconnecte)
  useEffect(() => {
    if (!token) {
      localStorage.removeItem("token");
      setUser(null);
      setPage("events");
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
      <header>
        <h1>Events</h1>
      </header>
      {/* className "auth" : le CSS centre le formulaire au milieu de la page */}
      <main className="auth">
        {view === "login" && <>
          <Login onLogin={setToken} />
          <button onClick={() => setView("register")}>Pas de compte ? Créer un compte</button>
        </>}
        {view === "register" && <>
          <Register onRegister={() => setView("login")} />
          <button onClick={() => setView("login")}>Déjà un compte ? Se connecter</button>
        </>}
      </main>
      <footer>Projet Dev Web - ESILV</footer>
    </>
  }

  return <>
    <header>
      <h1>Events</h1>
      <nav>
        <button onClick={() => setPage("events")} disabled={page === "events"}>Événements</button>
        <button onClick={() => setPage("registrations")} disabled={page === "registrations"}>Mes inscriptions</button>
        {user.role === "ADMIN" && <button onClick={() => setPage("admin")} disabled={page === "admin"}>Administration</button>}
      </nav>
      <p>
        {user.firstname} {user.lastname} ({user.role})
        <button onClick={() => setToken(null)}>Se déconnecter</button>
      </p>
    </header>
    <main>
      {page === "events" && <Events user={user} />}
      {page === "registrations" && <MyRegistrations user={user} />}
      {page === "admin" && user.role === "ADMIN" && <Admin />}
    </main>
    <footer>Projet Dev Web - ESILV</footer>
  </>
}

export default App
