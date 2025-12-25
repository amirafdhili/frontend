
const API_BASE_URL = 'http://localhost:8080/ton-projet-rest/api/persons';


let persons = [];
let personToDelete = null;

document.addEventListener('DOMContentLoaded', () => {
    loadPersons();
    setupForm();
});


async function loadPersons() {
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Erreur réseau');
        persons = await response.json();
        renderTable();
        showMessage('Liste mise à jour', 'success');
    } catch (error) {
        console.error('Erreur:', error);
        showMessage('Impossible de charger les personnes', 'danger');
    }
}


function renderTable() {
    const tbody = document.getElementById('personTable');
    tbody.innerHTML = '';

    persons.forEach(person => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${person.id}</td>
            <td>${person.name}</td>
            <td>${person.email}</td>
            <td>${person.age}</td>
            <td>${person.city || '-'}</td>
            <td>
                <button class="btn btn-sm btn-warning me-2" onclick="editPerson(${person.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deletePerson(${person.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function setupForm() {
    const form = document.getElementById('personForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await savePerson();
    });
}


async function savePerson() {
    const id = document.getElementById('personId').value;
    const person = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        age: parseInt(document.getElementById('age').value),
        city: document.getElementById('city').value
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE_URL}/${id}` : API_BASE_URL;

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(person)
        });

        if (!response.ok) throw new Error('Erreur lors de la sauvegarde');
        
        resetForm();
        await loadPersons();
        showMessage(`Personne ${id ? 'modifiée' : 'ajoutée'} avec succès`, 'success');
    } catch (error) {
        console.error('Erreur:', error);
        showMessage('Échec de la sauvegarde', 'danger');
    }
}


async function editPerson(id) {
    const person = persons.find(p => p.id === id);
    if (!person) return;

    document.getElementById('personId').value = person.id;
    document.getElementById('name').value = person.name;
    document.getElementById('email').value = person.email;
    document.getElementById('age').value = person.age;
    document.getElementById('city').value = person.city || '';

    document.getElementById('personForm').scrollIntoView({ behavior: 'smooth' });
}


function deletePerson(id) {
    personToDelete = id;
    const modal = new bootstrap.Modal(document.getElementById('confirmDeleteModal'));
    modal.show();
}

async function confirmDelete() {
    if (!personToDelete) return;

    try {
        const response = await fetch(`${API_BASE_URL}/${personToDelete}`, {
            method: 'DELETE'
        });

        if (!response.ok) throw new Error('Erreur lors de la suppression');

        await loadPersons();
        showMessage('Personne supprimée avec succès', 'success');
    } catch (error) {
        console.error('Erreur:', error);
        showMessage('Échec de la suppression', 'danger');
    }

    personToDelete = null;
    bootstrap.Modal.getInstance(document.getElementById('confirmDeleteModal')).hide();
}


async function searchById() {
    const id = document.getElementById('searchId').value;
    if (!id) return showMessage('Veuillez saisir un ID', 'warning');

    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) throw new Error('Personne non trouvée');
        const person = await response.json();
        persons = [person];
        renderTable();
        showMessage('Personne trouvée', 'success');
    } catch (error) {
        console.error('Erreur:', error);
        showMessage('Personne introuvable', 'danger');
    }
}


async function searchByName() {
    const name = document.getElementById('searchName').value;
    if (!name) return showMessage('Veuillez saisir un nom', 'warning');

    try {
        
        const response = await fetch(`${API_BASE_URL}/search?name=${encodeURIComponent(name)}`);
        if (!response.ok) throw new Error('Aucun résultat');
        persons = await response.json();
        renderTable();
        showMessage(`${persons.length} personne(s) trouvée(s)`, 'success');
    } catch (error) {
        console.error('Erreur:', error);
        showMessage('Aucun résultat', 'danger');
    }
}

function resetForm() {
    document.getElementById('personForm').reset();
    document.getElementById('personId').value = '';
}


function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = text;
    messageDiv.className = `mt-4 alert alert-${type}`;
    messageDiv.style.display = 'block';

    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 4000);
}