import { useEffect, useState } from "react";
import Table from "../components/table";

const API_URL = "http://localhost:3000/api/";

function getHeaders() {
    return {
        "authorization": "Bearer " + localStorage.getItem("token")
    };
}

const columns = [
    { name: "event", label: "Événement", display: (registration) => registration.Event.title },
    { name: "date", label: "Date", display: (registration) => new Date(registration.Event.startAt).toLocaleString() },
    { name: "place", label: "Lieu", display: (registration) => registration.Event.Place?.name },
    { name: "createdAt", label: "Inscrit le", display: (registration) => new Date(registration.createdAt).toLocaleDateString() }
];

export default function MyRegistrations({ user }) {
    const [registrations, setRegistrations] = useState();
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch(API_URL + "registrations", { headers: getHeaders() })
            .then(response => response.ok ? response.json() : [])
            // un admin reçoit toutes les inscriptions, on garde seulement les siennes
            .then(data => setRegistrations(data.filter(registration => registration.userId === user.id)));
    }, [user]);

    function handleDelete(id) {
        if (!confirm("Se désinscrire de cet événement ?")) return;

        fetch(API_URL + "registrations/" + id, {
            method: "DELETE",
            headers: getHeaders()
        })
            .then(response => {
                if (!response.ok) return setError("Erreur " + response.status);
                setRegistrations(oldRegistrations => oldRegistrations.filter(registration => registration.id !== id));
                setError(null);
            });
    }

    if (registrations === undefined) {
        return <p>Chargement...</p>
    }

    return <>
        <h2>Mes inscriptions</h2>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <Table columns={columns} items={registrations} onDelete={handleDelete} />
    </>
}
