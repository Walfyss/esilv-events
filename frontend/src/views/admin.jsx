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
        </nav>

        {tab === "events" && <AdminResource resource="events" columns={eventColumns} />}
        {tab === "categories" && <AdminResource resource="categories" columns={categoryColumns} />}
        {tab === "places" && <AdminResource resource="places" columns={placeColumns} />}
    </>
}
