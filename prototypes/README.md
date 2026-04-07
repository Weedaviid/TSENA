# Prototypes UI - TSENA

## Vue d'ensemble
Ce dossier contient les prototypes HTML/CSS de toutes les pages principales de la plateforme Tsena.

**Design:** Mobile-First Responsive avec style Liquid Glass (Frosted Glass) inspiré d'iOS
**Couleur Primaire:** Vert Émeraude (#10B981)
**Framework CSS:** Custom CSS pure (sans dépendances externes)

---

## Pages créées

### 1. **index.html** - Accueil
- **Objectif:** Page d'accueil principale
- **Contenu:**
  - Header sticky avec recherche
  - Hero section avec CTAs
  - Slider de catégories
  - 2 sections produits (En vedette + Tendances)
  - Bottom navigation (mobile)
- **Responsive:** 2 colonnes (mobile) → 3 colonnes (tablette) → 4 colonnes (desktop)

### 2. **categories.html** - Liste des catégories
- **Objectif:** Afficher toutes les catégories disponibles
- **Contenu:** 6 cartes de catégories avec icônes
- **Catégories:**
  - Électronique
  - Vêtements & Mode
  - Maison & Décoration
  - Sports & Loisirs
  - Services Professionnels
  - Tendances

### 3. **electronique.html** - Électronique & Technologie
- **Produits:** Smartphones, Laptops, Tablettes, Écouteurs, Caméras, etc.
- **Filtres:** Tous, Téléphones, Ordinateurs, Accessoires, Audio, Caméras
- **Nombre de produits affichés:** 8 (extensible)

### 4. **vetements.html** - Vêtements & Mode
- **Produits:** T-shirts, Chaussures, Jeans, Vestes, Robes, Chaussettes, etc.
- **Filtres:** Tous, Hommes, Femmes, Enfants, Chaussures, Accessoires
- **Nombre de produits affichés:** 8 (extensible)

### 5. **maison.html** - Maison & Décoration
- **Produits:** Canapés, Tables, Lits, Lampes, Batterie de cuisine, Miroirs, etc.
- **Filtres:** Tous, Mobilier, Décoration, Cuisine, Salle de bain, Literie
- **Nombre de produits affichés:** 8 (extensible)

### 6. **sports.html** - Sports & Loisirs
- **Produits:** Haltères, Vélos, Chaussures running, Ballons, Tapis yoga, etc.
- **Filtres:** Tous, Fitness, Outdoor, Équipes, Vêtements, Accessoires
- **Nombre de produits affichés:** 8 (extensible)

### 7. **services.html** - Services Professionnels
- **Services:** Réparation téléphone, Dépannage informatique, Cours, Menuiserie, Nettoyage, etc.
- **Filtres:** Tous, Réparation, Conseil, Formation, Menuiserie, Nettoyage
- **Nombre de services affichés:** 8 (extensible)

### 8. **tendances.html** - Tendances du Moment
- **Objectif:** Afficher les produits les plus populaires et tendances
- **Produits:** Mix de toutes les catégories
- **Filtres:** Plus populaires, Plus vendus, Nouveautés, Meilleures notes, Réductions

---

## Caractéristiques communes

### En-tête (Header)
- Logo avec gradient vert
- Barre de recherche responsive avec effet focus
- Boutons d'actions (Notification, Panier, Compte) - visibles sur tablet+
- Sticky et transparent avec backdrop blur

### Navigation inférieure (Bottom Nav - Mobile)
- 5 items: Accueil, Tendances, Panier, Favoris, Compte
- Active state avec couleur primaire verte
- Fixed en bas avec 80px de hauteur

### Cartes produit
- Image placeholder avec icône FontAwesome
- Titre (max 2 lignes)
- Nom du vendeur
- Prix en vert
- Bouton "Ajouter au panier"
- Badge (Nouveau, -X%, Populaire, Tendance, Hot, Viral)
- Hover effect avec translateY et shadow

### Bouton WhatsApp flottant
- Position fixe en bas à droite
- Animation de flottement (float) continue
- Gradient vert WhatsApp

### Filtres/Chips
- Scrollable horizontalement sur mobile
- Actif par défaut "Tous"
- Hover/Active avec couleur primaire verte

---

## Spécifications responsive

### Mobile (par défaut)
- Padding: 16px
- Grid: 2 colonnes
- Bottom navigation visible
- Header actions cachées
- Floating button à 90px du bas

### Tablette (768px+)
- Padding: 16-24px
- Grid: 3 colonnes
- Bottom navigation cachée
- Header actions visibles
- Floating button à 30px du bas

### Desktop (1024px+)
- Grid: 4 colonnes
- Max-width: 1200px
- Recherche max-width: 600px

---

## Colors & Variables CSS

```css
:root {
    --primary: #10B981;        /* Vert émeraude */
    --primary-light: #34D399;  /* Vert clair */
    --primary-dark: #059669;   /* Vert foncé */
    
    --bg-primary: #FFFFFF;
    --bg-secondary: #F8F8F8;
    --bg-tertiary: #F0F0F0;
    
    --text-primary: #1A1A1A;
    --text-secondary: #6B7280;
    --text-tertiary: #9CA3AF;
    
    --glass-bg: rgba(255, 255, 255, 0.7);
    --glass-border: rgba(255, 255, 255, 0.2);
}
```

---

## Styles Liquid Glass

### Backdrop Blur
```css
backdrop-filter: blur(10px) ou blur(20px)
```

### Transparence + Bordure
```css
background: rgba(255, 255, 255, 0.7);
border: 1px solid rgba(255, 255, 255, 0.2);
```

### Ombres progressives
- `--shadow-sm`: 0 2px 8px rgba(0, 0, 0, 0.06)
- `--shadow-md`: 0 4px 12px rgba(0, 0, 0, 0.08)
- `--shadow-lg`: 0 8px 24px rgba(0, 0, 0, 0.10)

---

## Structure des URLs

```
prototypes/
├── index.html              (Accueil)
├── categories.html         (Liste catégories)
├── electronique.html       (Catégorie)
├── vetements.html          (Catégorie)
├── maison.html             (Catégorie)
├── sports.html             (Catégorie)
├── services.html           (Catégorie)
├── tendances.html          (Tendances)
└── README.md              (Ce fichier)
```

---

## Prochaines étapes

1. **Validation du design** - Vérifier les couleurs et l'UX sur différents appareils
2. **Ajustements UI** - Peaufiner les espacements et les interactions basé sur le feedback
3. **Conversion en Next.js** - Transformer les prototypes en componentes React/Next.js
4. **API intégration** - Connecter à la base de données PostgreSQL
5. **Authentification** - Ajouter les pages de login/register
6. **Détail produit** - Créer la page détail d'un produit
7. **Panier** - Implémenter la logique du panier
8. **Checkout** - Page de commande et paiement

---

## Notes importantes

### Mobile-First
- Les styles de base s'appliquent au mobile
- Les breakpoints élargissent ensuite pour tablet et desktop
- Grid: 2 → 3 → 4 colonnes

### Navigation
- Toutes les pages ont des liens de navigation vers les autres catégories
- Le breadcrumb aide à la navigation
- Les icônes Font Awesome sont utilisées partout

### Placeholder images
- Utilisent des icônes Font Awesome
- À remplacer par des vraies images pendant le développement
- Aspect ratio: 1:1 (carré parfait)

---

## Fichiers dépendances

- **Font Awesome 6.4.0** - Icônes (CDN)
- **Google Fonts (Inter)** - Police (CDN)
- **CSS personnalisé** - Aucune dépendance externe

---

## Accessibilité

- Textes alt sur les images (à implémenter avec vraies images)
- Contraste des couleurs adéquat
- Navigation au clavier fonctionnelle
- Responsive et mobile-friendly

---

## Comment tester

1. Ouvrir chaque `.html` directement dans le navigateur
2. Tester le responsive en redimensionnant la fenêtre
3. Vérifier les breakpoints à 768px et 1024px
4. Cliquer sur les liens pour naviguer entre les pages
5. Vérifier les hover effects et les animations

---

**Date de création:** 6 Avril 2026
**Version:** 1.0 - Prototypes statiques
**Statut:** Prêt pour validation UI et conversion en Next.js
