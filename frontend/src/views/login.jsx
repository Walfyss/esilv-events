import { useState } from "react";

// Formulaire de connexion : onLogin reçoit le token renvoyé par l'API
export default function Login({ onLogin }) {
    const [error, setError] = useState(null);

    function handleSubmit(formEvent) {
        formEvent.preventDefault();
        const formData = new FormData(formEvent.currentTarget);

        fetch("http://localhost:3000/api/security/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: formData.get("email"),
                password: formData.get("password")
            })
        })
            .then(response => {
                if (response.status === 401) return setError("Email ou mot de passe incorrect");
                if (!response.ok) return setError("Erreur " + response.status);
                return response.json().then(data => onLogin(data.token));
            });
    }

    return <form onSubmit={handleSubmit}>
        <h2>Connexion</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Mot de passe" required />
        <input type="submit" value="Se connecter" />
    </form>
}
