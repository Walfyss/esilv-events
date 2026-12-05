import { useState } from "react";

// Composant générique : affiche n'importe quelle liste d'objets
// columns = [{ name: "title", label: "Titre", type: "text", options: [...], display: (item) => ..., readOnly: true }]
// onAdd, onEdit, onDelete sont optionnels : sans eux, le tableau est en lecture seule
export default function Table({ columns, items, onAdd, onEdit, onDelete }) {
    const [editItem, setEditItem] = useState(null);
    const [newItem, setNewItem] = useState({});

    const hasActions = onAdd || onEdit || onDelete;

    function renderValue(column, item) {
        if (column.display) return column.display(item);
        return item[column.name];
    }

    function renderInput(column, item, setItem) {
        if (column.readOnly) return renderValue(column, item);

        function handleChange(event) {
            let value = event.currentTarget.value;
            // un champ vide est envoyé à null : l'API répond 422 si le champ est obligatoire (au lieu de 500)
            if (value === "") value = null;
            // l'input donne l'heure locale, on l'envoie en ISO pour ne pas avoir de décalage horaire
            if (column.type === "datetime-local" && value) value = new Date(value).toISOString();
            setItem({
                ...item,
                [column.name]: value
            });
        }

        if (column.options) {
            return <select name={column.name} value={item[column.name] ?? ""} onChange={handleChange}>
                <option value="">--</option>
                {column.options.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        }

        // un input datetime-local veut l'heure locale au format "2027-02-12T21:00"
        let value = item[column.name] ?? "";
        if (column.type === "datetime-local" && value) {
            const date = new Date(value);
            date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
            value = date.toISOString().slice(0, 16);
        }

        return <input
            name={column.name}
            type={column.type || "text"}
            value={value}
            onChange={handleChange}
        />
    }

    // onAdd et onEdit renvoient true si l'API a accepté, on vide le formulaire seulement dans ce cas
    function handleAdd() {
        onAdd(newItem).then(ok => ok && setNewItem({}));
    }

    function handleEdit() {
        onEdit(editItem).then(ok => ok && setEditItem(null));
    }

    return <table>
        <thead>
            <tr>
                {columns.map(column => <th key={column.name}>{column.label}</th>)}
                {hasActions && <th>Actions</th>}
            </tr>
        </thead>
        <tbody>
            {items.length === 0 && <tr>
                <td colSpan={columns.length + 1}>Aucun élément</td>
            </tr>}
            {items.map(item => (
                editItem?.id === item.id
                    ? <tr key={item.id}>
                        {columns.map(column => <td key={column.name}>{renderInput(column, editItem, setEditItem)}</td>)}
                        <td>
                            <button onClick={handleEdit}>Enregistrer</button>
                            <button onClick={() => setEditItem(null)}>Annuler</button>
                        </td>
                    </tr>
                    : <tr key={item.id}>
                        {columns.map(column => <td key={column.name}>{renderValue(column, item)}</td>)}
                        {hasActions && <td>
                            {onEdit && <button onClick={() => setEditItem(item)}>Modifier</button>}
                            {onDelete && <button onClick={() => onDelete(item.id)}>Supprimer</button>}
                        </td>}
                    </tr>
            ))}
        </tbody>
        {onAdd && <tfoot>
            <tr>
                {columns.map(column => <td key={column.name}>{column.readOnly ? "" : renderInput(column, newItem, setNewItem)}</td>)}
                <td><button onClick={handleAdd}>Ajouter</button></td>
            </tr>
        </tfoot>}
    </table>
}
