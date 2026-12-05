import { useState } from "react";

// Formulaire d'inscription : onRegister est appelé quand le compte est créé
export default function Register({ onRegister }) {
    const [errors, setErrors] = useState({});

    function handleSubmit(formEvent) {
        formEvent.preventDefault();
        const formData = new FormData(formEvent.currentTarget);

        fetch("http://localhost:3000/api/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: formData.get("email"),
                password: formData.get("password"),
                firstname: formData.get("firstname"),
                lastname: formData.get("lastname")
            })
        })
            .then(response => {
                // 422 => l'API renvoie les erreurs par champ, ex : { email: ["email must be unique"] }
                if (response.status === 422) return response.json().then(data => setErrors(data));
                if (!response.ok) return setErrors({ erreur: ["Erreur " + response.status] });
                onRegister();
            });
    }

    return <form onSubmit={handleSubmit}>
        <h2>Inscription</h2>
        <ul style={{ color: "red" }}>
            {Object.keys(errors).map(field => <li key={field}>{field} : {errors[field].join(", ")}</li>)}
        </ul>
        <input name="firstname" placeholder="Prénom" required />
        <input name="lastname" placeholder="Nom" required />
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Mot de passe (6 caractères min.)" required />
        <input type="submit" value="Créer mon compte" />
    </form>
}
