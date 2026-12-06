import { useEffect, useState } from "react";
import AdminResource from "./admin-resource";

const categoryColumns = [
    { name: "id", label: "ID", readOnly: true },
    { name: "name", label: "Nom" }
];

const placeColumns = [
    { name: "id", label: "ID", readOnly: true },
    { name: "name", label: "Nom" },
    { name: "address", label: "Adresse" },
    { name: "city", label: "Ville" }
];

const userColumns = [
    { name: "id", label: "ID", readOnly: true },
    { name: "email", label: "Email" },
    { name: "firstname", label: "Prénom" },
    { name: "lastname", label: "Nom" },
    {
        name: "role",
        label: "Rôle",
        options: [{ value: "USER", label: "USER" }, { value: "ADMIN", label: "ADMIN" }]
    }
];

const registrationColumns = [
    { name: "id", label: "ID", readOnly: true },
    { name: "participant", label: "Participant", readOnly: true, display: (registration) => (registration.User.firstname ?? "") + " " + (registration.User.lastname ?? "") },
    { name: "email", label: "Email", readOnly: true, display: (registration) => registration.User.email },
    { name: "event", label: "Événement", readOnly: true, display: (registration) => registration.Event.title },
    { name: "createdAt", label: "Inscrit le", readOnly: true, display: (registration) => new Date(registration.createdAt).toLocaleDateString() }
];

// Page admin : un onglet par ressource (pas de React Router, juste un state)
export default function Admin() {
    const [tab, setTab] = useState("events");
    const [categories, setCategories] = useState([]);
    const [places, setPlaces] = useState([]);

    // Les catégories et lieux servent pour les listes déroulantes des événements
    useEffect(() => {
        if (tab !== "events") return;
        const headers = { "authorization": "Bearer " + localStorage.getItem("token") };

        fetch("http://localhost:3000/api/categories", { headers })
            .then(response => response.ok ? response.json() : [])
            .then(data => setCategories(data));
        fetch("http://localhost:3000/api/places", { headers })
            .then(response => response.ok ? response.json() : [])
            .then(data => setPlaces(data));
    }, [tab]);

    // On affiche le nom à partir de l'id, ça marche aussi après un ajout ou une modification
    function findName(list, id) {
        return list.find(element => element.id === Number(id))?.name;
    }

    const eventColumns = [
        { name: "id", label: "ID", readOnly: true },
        { name: "title", label: "Titre" },
        { name: "description", label: "Description" },
        {
            name: "startAt",
            label: "Date",
            type: "datetime-local",
            display: (event) => new Date(event.startAt).toLocaleString()
        },
        { name: "capacity", label: "Places", type: "number" },
        {
            name: "categoryId",
            label: "Catégorie",
            options: categories.map(category => ({ value: category.id, label: category.name })),
            display: (event) => findName(categories, event.categoryId)
        },
        {
            name: "placeId",
            label: "Lieu",
            options: places.map(place => ({ value: place.id, label: place.name })),
            display: (event) => findName(places, event.placeId)
        }
    ];

    return <>
        <h2>Administration</h2>
        <nav>
            <button onClick={() => setTab("events")} disabled={tab === "events"}>Événements</button>
            <button onClick={() => setTab("categories")} disabled={tab === "categories"}>Catégories</button>
            <button onClick={() => setTab("places")} disabled={tab === "places"}>Lieux</button>
            <button onClick={() => setTab("users")} disabled={tab === "users"}>Utilisateurs</button>
            <button onClick={() => setTab("registrations")} disabled={tab === "registrations"}>Inscriptions</button>
        </nav>

        {tab === "events" && <AdminResource resource="events" columns={eventColumns} />}
        {tab === "categories" && <AdminResource resource="categories" columns={categoryColumns} />}
        {tab === "places" && <AdminResource resource="places" columns={placeColumns} />}
        {/* pas d'ajout de user ici : on crée un compte avec la page d'inscription */}
        {tab === "users" && <AdminResource resource="users" columns={userColumns} canAdd={false} />}
        {tab === "registrations" && <AdminResource resource="registrations" columns={registrationColumns} canAdd={false} canEdit={false} />}
    </>
}
