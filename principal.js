// principal.js
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

// ===== CONFIG SUPABASE =====
const SUPABASE_CONFIG = {
    url: 'https://vsnubijgvtcqcykukupd.supabase.co',
    key: 'sb_publishable_3HRg2cwbbdW6f4TDoLOymw_G5Ei6TOC'
};
const supabase = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.key);

// ===== UTILITÉ =====
// Récupérer le paramètre 'id' dans l'URL
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

// Gestion des images manquantes
function handleMissingImages(img) {
    img.onerror = function() {
        this.src = '';
        const icon = this.alt.includes('natation') ? '🏊‍♂️' : 
                     this.alt.includes('transport') ? '🚌' :
                     this.alt.includes('athlètes') ? '🥇' :
                     this.alt.includes('billet') ? '🎫' :
                     this.alt.includes('volontaire') ? '🏨' :
                     this.alt.includes('environnement') ? '🌍' : '📰';
        this.innerHTML = icon;
        this.style.display = 'flex';
        this.style.alignItems = 'center';
        this.style.justifyContent = 'center';
        this.style.fontSize = '3rem';
        this.style.background = 'linear-gradient(135deg, #f0f0f0 0%, #e0e0e0 100%)';
    };
}

// ===== AFFICHER LISTE DES ARTICLES =====
async function displayArticles() {
    try {
        let { data: articles, error } = await supabase
            .from('articles')
            .select('id, Titre, Description, Contenu, Catégorie, DatePublication, Image');

        if (error) return console.error('Erreur Supabase:', error);
        if (!articles || articles.length === 0) return;

        // Mélange aléatoire pour chaque affichage
        articles = articles.sort(() => Math.random() - 0.5);

        // Limite selon l'écran
        const width = window.innerWidth;
        let maxArticles = 8;
        if (width >= 1024) maxArticles = 18;
        else if (width >= 768) maxArticles = 10;

        articles = articles.slice(0, maxArticles);

        const container = document.querySelector('.articles-grid');
        if (!container) return;

        container.innerHTML = '';
        articles.forEach(article => {
            const card = document.createElement('article');
            card.className = 'article-card';
            card.innerHTML = `
                <img src="${article.Image || ''}" alt="${article.Titre}" class="article-img">
                <div class="article-body">
                    <span class="article-category">${article.Catégorie || 'Actualités'}</span>
                    <h3>${article.Titre}</h3>
                    <p class="article-excerpt">${article.Description || article.Contenu?.substring(0, 120) || ''}</p>
                    <div class="article-footer">
                        <span>📅 ${new Date(article.DatePublication).toLocaleDateString('fr-FR')}</span>
                        <a href="article.html?id=${article.id}" class="read-more">Lire →</a>
                    </div>
                </div>
            `;
            handleMissingImages(card.querySelector('.article-img'));
            container.appendChild(card);
        });
    } catch (err) {
        console.error('Erreur chargement articles:', err);
    }
}

// ===== AFFICHER UN ARTICLE UNIQUE =====
async function displaySingleArticle(articleId) {
    if (!articleId) return;

    try {
        // Récupérer l'article depuis Supabase (ou Firebase si tu préfères)
        let { data: articles, error } = await supabase
            .from('articles')
            .select('id, Titre, Description, Contenu, Catégorie, DatePublication, Image')
            .eq('id', articleId)
            .single();

        if (error) return console.error('Erreur Supabase:', error);

        const article = articles; // supabase renvoie directement l'article avec .single()

        const container = document.querySelector('.article-detail');
        if (!container) return;

        container.innerHTML = `
            <h1>${article.Titre}</h1>
            <span class="article-category">${article.Catégorie || 'Actualités'}</span>
            <span class="article-date">📅 ${new Date(article.DatePublication).toLocaleDateString('fr-FR')}</span>
            <img src="${article.Image || ''}" alt="${article.Titre}" class="article-img">
            <p class="article-content">${article.Contenu || article.Description || ''}</p>
        `;

        handleMissingImages(container.querySelector('.article-img'));

    } catch (err) {
        console.error('Erreur chargement article:', err);
    }
}

// ===== INITIALISATION =====
document.addEventListener('DOMContentLoaded', () => {
    const articleId = getQueryParam('id');
    if (articleId) {
        // page article
        displaySingleArticle(articleId);
    } else {
        // page liste news
        displayArticles();
    }
});
