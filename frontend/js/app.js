const API_URL = 'http://127.0.0.1:8000/api/livres';

const HEADERS = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
};

const form = document.getElementById('form-livre');
const champId = document.getElementById('livre-id');
const formTitre = document.getElementById('form-titre');
const btnEnregistrer = document.getElementById('btn-enregistrer');
const btnAnnuler = document.getElementById('btn-annuler');
const btnActualiser = document.getElementById('btn-actualiser');
const tbody = document.getElementById('tbody-livres');
const nbLivres = document.getElementById('nb-livres');
const zoneMessage = document.getElementById('zone-message');
const suppressionTitre = document.getElementById('suppression-titre');
const btnConfirmerSuppression = document.getElementById('btn-confirmer-suppression');
const modalSuppression = new bootstrap.Modal(document.getElementById('modal-suppression'));

let livreASupprimer = null;

async function appelerApi(url, options = {}) {
    const reponse = await fetch(url, { headers: HEADERS, ...options });
    const donnees = await reponse.json().catch(() => ({}));

    return { ok: reponse.ok, statut: reponse.status, donnees };
}

function afficherMessage(texte, type) {
    zoneMessage.innerHTML = '';

    const alerte = document.createElement('div');
    alerte.className = `alert alert-${type} alert-dismissible fade show`;
    alerte.setAttribute('role', 'alert');
    alerte.textContent = texte;

    const fermer = document.createElement('button');
    fermer.type = 'button';
    fermer.className = 'btn-close';
    fermer.setAttribute('data-bs-dismiss', 'alert');
    alerte.appendChild(fermer);

    zoneMessage.appendChild(alerte);
}

function erreurReseau() {
    afficherMessage("Impossible de contacter l'API. Vérifiez que le serveur Laravel est lancé (php artisan serve).", 'danger');
}

function formaterPrix(prix) {
    return `${Number(prix).toFixed(2)} DH`;
}

function creerBouton(classe, icone, texte, action) {
    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = `btn btn-sm ${classe}`;
    bouton.innerHTML = `<i class="bi ${icone}"></i> `;
    bouton.append(texte);
    bouton.addEventListener('click', action);

    return bouton;
}

function afficherLivres(livres) {
    tbody.innerHTML = '';
    nbLivres.textContent = livres.length;

    if (livres.length === 0) {
        const ligne = tbody.insertRow();
        const cellule = ligne.insertCell();
        cellule.colSpan = 6;
        cellule.className = 'text-center text-muted py-4';
        cellule.textContent = 'Aucun livre dans le catalogue.';
        return;
    }

    livres.forEach((livre) => {
        const ligne = tbody.insertRow();

        ligne.insertCell().textContent = livre.id;
        ligne.insertCell().textContent = livre.titre;
        ligne.insertCell().textContent = livre.auteur;

        const cellulePrix = ligne.insertCell();
        cellulePrix.className = 'text-end';
        cellulePrix.textContent = formaterPrix(livre.prix);

        const celluleQuantite = ligne.insertCell();
        celluleQuantite.className = 'text-center';
        const badge = document.createElement('span');
        badge.className = livre.quantite === 0 ? 'badge bg-danger' : 'badge bg-success';
        badge.textContent = livre.quantite === 0 ? 'Rupture' : livre.quantite;
        celluleQuantite.appendChild(badge);

        const celluleActions = ligne.insertCell();
        celluleActions.className = 'text-end text-nowrap';
        celluleActions.append(
            creerBouton('btn-outline-primary me-1', 'bi-pencil', 'Modifier', () => preparerModification(livre)),
            creerBouton('btn-outline-danger', 'bi-trash', 'Supprimer', () => demanderSuppression(livre)),
        );
    });
}

async function chargerLivres() {
    try {
        const { ok, donnees } = await appelerApi(API_URL);

        if (!ok) {
            afficherMessage('Erreur lors du chargement du catalogue.', 'danger');
            return;
        }

        afficherLivres(donnees.data);
    } catch {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-danger py-4">Catalogue indisponible.</td></tr>';
        erreurReseau();
    }
}

function effacerErreurs() {
    form.querySelectorAll('.is-invalid').forEach((champ) => champ.classList.remove('is-invalid'));
    form.querySelectorAll('[data-erreur]').forEach((zone) => (zone.textContent = ''));
}

function afficherErreurs(erreurs) {
    Object.entries(erreurs).forEach(([champ, messages]) => {
        const input = form.elements[champ];
        const zone = form.querySelector(`[data-erreur="${champ}"]`);

        if (input && zone) {
            input.classList.add('is-invalid');
            zone.textContent = messages[0];
        }
    });
}

function lireNombre(valeur) {
    return valeur.trim() === '' ? null : Number(valeur);
}

function lireFormulaire() {
    return {
        titre: form.elements.titre.value.trim(),
        auteur: form.elements.auteur.value.trim(),
        prix: lireNombre(form.elements.prix.value),
        quantite: lireNombre(form.elements.quantite.value),
    };
}

function reinitialiserFormulaire() {
    form.reset();
    champId.value = '';
    effacerErreurs();
    formTitre.innerHTML = '<i class="bi bi-plus-circle"></i> Ajouter un livre';
    btnEnregistrer.innerHTML = '<i class="bi bi-check-lg"></i> Ajouter';
    btnAnnuler.classList.add('d-none');
}

function preparerModification(livre) {
    effacerErreurs();
    champId.value = livre.id;
    form.elements.titre.value = livre.titre;
    form.elements.auteur.value = livre.auteur;
    form.elements.prix.value = livre.prix;
    form.elements.quantite.value = livre.quantite;

    formTitre.innerHTML = '<i class="bi bi-pencil-square"></i> ';
    formTitre.append(`Modifier le livre n°${livre.id}`);
    btnEnregistrer.innerHTML = '<i class="bi bi-save"></i> Enregistrer';
    btnAnnuler.classList.remove('d-none');

    form.elements.titre.focus();
    form.scrollIntoView({ behavior: 'smooth' });
}

async function enregistrerLivre(event) {
    event.preventDefault();
    effacerErreurs();

    const id = champId.value;
    const url = id ? `${API_URL}/${id}` : API_URL;
    const methode = id ? 'PUT' : 'POST';

    try {
        const { ok, statut, donnees } = await appelerApi(url, {
            method: methode,
            body: JSON.stringify(lireFormulaire()),
        });

        if (ok) {
            afficherMessage(id ? 'Livre modifié avec succès.' : 'Livre ajouté avec succès.', 'success');
            reinitialiserFormulaire();
            chargerLivres();
        } else if (statut === 422) {
            afficherErreurs(donnees.errors);
            afficherMessage('Saisie invalide : corrigez les champs indiqués en rouge.', 'warning');
        } else if (statut === 404) {
            afficherMessage("Ce livre n'existe plus dans le catalogue.", 'danger');
            reinitialiserFormulaire();
            chargerLivres();
        } else {
            afficherMessage(donnees.message || 'Une erreur inattendue est survenue.', 'danger');
        }
    } catch {
        erreurReseau();
    }
}

function demanderSuppression(livre) {
    livreASupprimer = livre;
    suppressionTitre.textContent = `« ${livre.titre} »`;
    modalSuppression.show();
}

async function supprimerLivre() {
    if (!livreASupprimer) {
        return;
    }

    const livre = livreASupprimer;
    livreASupprimer = null;
    modalSuppression.hide();

    try {
        const { ok, statut, donnees } = await appelerApi(`${API_URL}/${livre.id}`, { method: 'DELETE' });

        if (ok) {
            afficherMessage(donnees.message || 'Livre supprimé avec succès.', 'success');
        } else if (statut === 404) {
            afficherMessage('Ce livre a déjà été supprimé.', 'warning');
        } else {
            afficherMessage(donnees.message || 'La suppression a échoué.', 'danger');
        }

        if (champId.value === String(livre.id)) {
            reinitialiserFormulaire();
        }

        chargerLivres();
    } catch {
        erreurReseau();
    }
}

form.addEventListener('submit', enregistrerLivre);
btnAnnuler.addEventListener('click', reinitialiserFormulaire);
btnActualiser.addEventListener('click', chargerLivres);
btnConfirmerSuppression.addEventListener('click', supprimerLivre);

chargerLivres();
