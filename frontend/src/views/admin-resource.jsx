import { useEffect, useState } from "react";
import Table from "../components/table";

const API_URL = "http://localhost:3000/api/";

// Messages selon le code renvoyé par l'API
function errorMessage(status) {
    if (status === 401) return "Vous devez être connecté";
    if (status === 403) return "Action réservée aux admins";
    if (status === 404) return "Élément introuvable";
    if (status === 422) return "Données invalides";
    return "Erreur " + status;
}

// Page admin générique : liste, ajout, modification, suppression d'une ressource (events, categories, places)
// canAdd / canEdit à false => pas de ligne d'ajout / pas de bouton Modifier
export default function AdminResource({ resource, columns, canAdd = true, canEdit = true }) {
    const [items, setItems] = useState();
    const [error, setError] = useState(null);

    function request(url, method, body) {
        return fetch(API_URL + url, {
            method,
            headers: {
                "Content-Type": "application/json",
                "authorization": "Bearer " + localStorage.getItem("token")
            },
            body: body && JSON.stringify(body)
        });
    }

    useEffect(() => {
        setItems(undefined);
        request(resource, "GET")
            .then(response => {
                if (!response.ok) {
                    setError(errorMessage(response.status));
                    return [];
                }
                return response.json();
            })
            .then(data => setItems(data));
    }, [resource]);

    function handleAdd(item) {
        return request(resource, "POST", item)
            .then(response => {
                if (!response.ok) {
                    setError(errorMessage(response.status));
                    return false;
                }
                return response.json().then(data => {
                    setItems(oldItems => [...oldItems, data]);
                    setError(null);
                    return true;
                });
            });
    }

    function handleEdit(item) {
        return request(resource + "/" + item.id, "PATCH", item)
            .then(response => {
                if (!response.ok) {
                    setError(errorMessage(response.status));
                    return false;
                }
                return response.json().then(data => {
                    setItems(oldItems => oldItems.map(oldItem => oldItem.id === data.id ? data : oldItem));
                    setError(null);
                    return true;
                });
            });
    }

    function handleDelete(id) {
        if (!confirm("Supprimer cet élément ?")) return;

        request(resource + "/" + id, "DELETE")
            .then(response => {
                if (!response.ok) return setError(errorMessage(response.status));
                setItems(oldItems => oldItems.filter(item => item.id !== id));
                setError(null);
            });
    }

    if (items === undefined) {
        return <p>Chargement...</p>
    }

    return <>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <Table
            columns={columns}
            items={items}
            onAdd={canAdd ? handleAdd : undefined}
            onEdit={canEdit ? handleEdit : undefined}
            onDelete={handleDelete}
        />
    </>
}
