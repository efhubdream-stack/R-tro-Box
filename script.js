// --- VARIABLES GLOBALES ---
let panier = [];
let filtreActuel = 'all'; // Garde en mémoire la console choisie
const numWhatsApp = "24174327997"; // ⚠️ Ton numéro sans le +

const grid = document.getElementById('game-grid');
const cartCount = document.getElementById('cart-count');
const searchInput = document.getElementById('search-input');
const pageTitle = document.getElementById('page-title');

// --- 1. FONCTION D'AFFICHAGE PRINCIPALE ---
function afficherJeux(liste) {
    if (!grid) return;
    grid.innerHTML = ""; 

    if (liste.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:50px; color:#555;">Aucun jeu disponible...</p>`;
        return;
    }

    liste.forEach(jeu => {
        const card = document.createElement('div');
        card.className = 'game-card';
        card.innerHTML = `
            <img src="${jeu.image}">
            <div class="game-info-mini">
                <div class="game-title">${jeu.titre}</div>
                <div class="game-meta">
                    <span class="console-badge">${jeu.console.toUpperCase()}</span>
                    <span class="price-tag">${jeu.prix.toLocaleString()} CFA</span>
                </div>
            </div>`;
        card.onclick = () => ouvrirModale(jeu);
        grid.appendChild(card);
    });
}

// --- 2. LOGIQUE DES FILTRES (PS2, PS3, etc.) ---
function filtrerParConsole(consoleChoisie) {
    filtreActuel = consoleChoisie; // On met à jour le filtre global
    
    // On réinitialise la recherche visuelle
    if(searchInput) searchInput.value = "";

    let jeuxFiltrés;
    if (consoleChoisie === 'all') {
        jeuxFiltrés = catalogueJeux;
        if(pageTitle) pageTitle.innerText = "Tous les Jeux Disponibles";
    } else {
        jeuxFiltrés = catalogueJeux.filter(j => j.console.toLowerCase() === consoleChoisie.toLowerCase());
        if(pageTitle) pageTitle.innerText = "Jeux " + consoleChoisie.toUpperCase();
    }
    
    afficherJeux(jeuxFiltrés);
}

// --- 3. RECHERCHE (Prend en compte le filtre actif) ---
function rechercherJeu() {
    const query = searchInput.value.toLowerCase();
    
    const resultats = catalogueJeux.filter(j => {
        const correspondAuTitre = j.titre.toLowerCase().includes(query);
        const correspondAuFiltre = (filtreActuel === 'all' || j.console.toLowerCase() === filtreActuel.toLowerCase());
        return correspondAuTitre && correspondAuFiltre;
    });

    afficherJeux(resultats);
}

// --- 4. GESTION DE LA MODALE PRODUIT ---
function ouvrirModale(jeu) {
    const modal = document.getElementById('game-modal');
    document.getElementById('modal-title').innerText = jeu.titre;
    document.getElementById('modal-desc').innerText = jeu.description;
    document.getElementById('modal-price').innerText = jeu.prix.toLocaleString() + " CFA";
    document.getElementById('modal-banner').style.backgroundImage = `linear-gradient(to top, #181818, transparent), url(${jeu.image})`;
    
    // Action : Ajouter au panier
    document.getElementById('add-to-cart-btn').onclick = () => {
        panier.push(jeu);
        if(cartCount) cartCount.innerText = panier.length;
        fermerModale();
    };

    // Action : Acheter Directement
    document.getElementById('buy-now-btn').onclick = () => {
        let msg = `Bonjour ROMFLIX, je souhaite acheter : ${jeu.titre} (${jeu.console.toUpperCase()}) - ${jeu.prix} CFA.`;
        window.open(`https://wa.me/${numWhatsApp}?text=${encodeURIComponent(msg)}`, '_blank');
    };

    modal.style.display = "flex";
}

// --- 5. GESTION DU RÉCAPITULATIF PANIER ---
function ouvrirRecapPanier() {
    const listHtml = document.getElementById('cart-items-list');
    const totalHtml = document.getElementById('recap-total');
    const recapPanel = document.getElementById('cart-recap');
    
    listHtml.innerHTML = "";
    let total = 0;

    if (panier.length === 0) {
        listHtml.innerHTML = "<p style='text-align:center; color:#888; margin-top:20px;'>Votre panier est vide.</p>";
    }

    panier.forEach((jeu, index) => {
        total += jeu.prix;
        listHtml.innerHTML += `
            <div class="cart-item">
                <div>
                    <strong>${jeu.titre}</strong><br>
                    <small style="color:red">${jeu.console.toUpperCase()}</small>
                </div>
                <span>${jeu.prix.toLocaleString()} CFA</span>
                <button onclick="supprimerDuPanier(${index})" style="background:none; border:none; color:#E50914; cursor:pointer; font-size:1.2rem;">&times;</button>
            </div>`;
    });

    if(totalHtml) totalHtml.innerText = total.toLocaleString();
    if(recapPanel) recapPanel.classList.add('active');
}

function supprimerDuPanier(index) {
    panier.splice(index, 1);
    if(cartCount) cartCount.innerText = panier.length;
    ouvrirRecapPanier(); // On rafraîchit la liste
}

function fermerRecapPanier() {
    const recapPanel = document.getElementById('cart-recap');
    if(recapPanel) recapPanel.classList.remove('active');
}

function fermerModale() {
    document.getElementById('game-modal').style.display = "none";
}

// --- 6. COMMANDE FINALE WHATSAPP ---
function validerPanier() {
    if (panier.length === 0) return alert("Votre panier est vide !");
    
    let total = 0;
    let message = "Bonjour ROMFLIX, voici ma commande :\n\n";
    
    panier.forEach((j, i) => {
        message += `${i+1}. ${j.titre} (${j.console.toUpperCase()}) - ${j.prix} CFA\n`;
        total += j.prix;
    });
    
    message += `\n💰 TOTAL : ${total.toLocaleString()} CFA`;
    
    window.open(`https://wa.me/${numWhatsApp}?text=${encodeURIComponent(message)}`, '_blank');
}

// --- CHARGEMENT INITIAL ---
window.onload = () => {
    afficherJeux(catalogueJeux);
};