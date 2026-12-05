import { useEffect, useState } from "react";
import Table from "../components/table";

const API_URL = "http://localhost:3000/api/";

function getHeaders() {
    return {
        "Content-Type": "application/json",
        "authorization": "Bearer " + localStorage.getItem("token")
    };
}

export default function Events({ user }) {
    const [events, setEvents] = useState();
    const [registrations, setRegistrations] = useState([]);
    const [error, setError] = useState(null);
    const [categories, setCategories] = useState([]);
    const [categoryId, setCategoryId] = useState("");

    useEffect(() => {
        fetch(API_URL + "registrations", { headers: getHeaders() })
            .then(response => response.ok ? response.json() : [])
            .then(data => setRegistrations(data));
        fetch(API_URL + "categories", { headers: getHeaders() })
            .then(response => response.ok ? response.json() : [])
            .then(data => setCategories(data));
    }, []);

    // on recharge les événements quand on change de catégorie
    useEffect(() => {
        let url = API_URL + "events?sort=startAt";
        if (categoryId) url += "&categoryId=" + categoryId;

        fetch(url, { headers: getHeaders() })
            .then(response => response.ok ? response.json() : [])
            .then(data => setEvents(data));
    }, [categoryId]);

    // l'inscription du user connecté à cet événement (undefined si pas inscrit)
    function findRegistration(eventId) {
        return registrations.find(registration => registration.eventId === eventId && registration.userId === user.id);
    }

    function handleRegister(eventId) {
        fetch(API_URL + "registrations", {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ eventId })
        })
            .then(response => {
                if (response.status === 409) return setError("Plus de places disponibles");
                if (!response.ok) return setError("Erreur " + response.status);
                return response.json().then(data => {
                    setRegistrations(oldRegistrations => [...oldRegistrations, data]);
                    setError(null);
                });
            });
    }

    function handleUnregister(registrationId) {
        if (!confirm("Se désinscrire de cet événement ?")) return;

        fetch(API_URL + "registrations/" + registrationId, {
            method: "DELETE",
            headers: getHeaders()
        })
            .then(response => {
                if (!response.ok) return setError("Erreur " + response.status);
                setRegistrations(oldRegistrations => oldRegistrations.filter(registration => registration.id !== registrationId));
                setError(null);
            });
    }

    const columns = [
        { name: "title", label: "Titre" },
        { name: "description", label: "Description" },
        { name: "startAt", label: "Date", display: (event) => new Date(event.startAt).toLocaleString() },
        { name: "category", label: "Catégorie", display: (event) => event.Category?.name },
        { name: "place", label: "Lieu", display: (event) => event.Place && event.Place.name + " (" + event.Place.city + ")" },
        { name: "capacity", label: "Places" },
        {
            name: "registration",
            label: "Inscription",
            display: (event) => {
                const registration = findRegistration(event.id);
                if (registration) return <button onClick={() => handleUnregister(registration.id)}>Se désinscrire</button>;
                return <button onClick={() => handleRegister(event.id)}>S&apos;inscrire</button>;
            }
        }
    ];

    if (events === undefined) {
        return <p>Chargement...</p>
    }

    return <>
        <h2>Événements</h2>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Toutes les catégories</option>
            {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
            ))}
        </select>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <Table columns={columns} items={events} />
    </>
}
