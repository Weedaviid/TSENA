# 📊 Documentation UML - Projet TSENA

## 📌 Vue d'ensemble

Ce dossier contient la **documentation UML complète** du projet TSENA, une plateforme de commerce électronique (marketplace) construite avec **Next.js** et **Supabase**.

Les diagrammes sont au format **Draw.io** (.drawio) et peuvent être ouverts/modifiés directement sur [diagrams.net](https://www.diagrams.net/).

---

## 📁 Fichiers disponibles

### 1. **01-UseCases.drawio** - Diagramme de Cas d'Utilisation
**Objectif:** Montrer les interactions entre les acteurs et le système.

#### Acteurs:
- **Visiteur** : Peut consulter le catalogue et s'inscrire
- **Utilisateur** : Peut se connecter après inscription
- **Vendeur** : Peut publier des annonces de produits
- **Acheteur** : Peut ajouter au panier, acheter et laisser des avis

#### Cas d'utilisation principaux:
1. **Consulter Catalogue** - Accéder aux produits
2. **Se Connecter** - Authentification via email/OTP
3. **S'Inscrire** - Créer un compte utilisateur
4. **Publier Annonce** - Créer une nouvelle annonce (vendeur)
5. **Ajouter au Panier** - Sélectionner des produits
6. **Acheter Produit** - Compléter une commande
7. **Laisser Avis** - Noter et commenter un produit acheté

---

### 2. **02-Components.drawio** - Diagramme de Composants
**Objectif:** Montrer l'architecture technique en couches et les communications.

#### Couches:
1. **CLIENT (Browser)**
   - UI Components (React)
   - Hooks (useAuthSession, useProtectedRoute)
   - localStorage (Panier, Achats, Historique)

2. **NEXT.JS (Application)**
   - Pages/Routes (App Router)
   - Middleware (Authentification)
   - Services (authService, emailAuthService)

3. **SUPABASE (Backend)**
   - Auth/JWT (Gestion des tokens)
   - RLS Policy (Sécurité au niveau BD)
   - PostgreSQL Database (Données persistantes)

#### Flux:
- UI → Pages → Services → Auth → RLS → Database

---

### 3. **03-Sequence-Connexion.drawio** - Diagramme de Séquence: Connexion
**Objectif:** Montrer le déroulé détaillé d'une authentification utilisateur.

#### Acteurs impliqués:
- User (Utilisateur)
- Browser (Interface)
- Next.js (Serveur d'application)
- authService (Logique métier)
- Supabase (Backend)

#### Étapes:
1. Utilisateur saisit email + mot de passe
2. Formulaire soumis au navigateur
3. Next.js appelle `signInWithEmail()`
4. authService appelle `supabase.auth.signInWithPassword()`
5. Supabase retourne un JWT Token
6. Session créée et token stocké
7. Redirection vers Dashboard
8. Interface affiche le dashboard

#### Points clés:
- ✅ Authentification stateless avec JWT
- ✅ Token stocké pour session persistante
- ✅ Redirection automatique après succès

---

### 4. **04-Sequence-Achat.drawio** - Diagramme de Séquence: Achat
**Objectif:** Montrer le flux complet d'un achat (panier → paiement).

#### Acteurs impliqués:
- Buyer (Acheteur)
- UI/Cart (Interface du panier)
- localStorage (Stockage client)
- Next.js (Serveur)
- Supabase (Base de données)

#### Étapes:
1. Acheteur clique sur "Ajouter au panier"
2. Article stocké dans localStorage
3. Message de confirmation affiché
4. Acheteur clique sur "Commander"
5. Articles lus depuis localStorage
6. `createOrder(items, userId)` appelé
7. Validation et sauvegarde en BD
8. Panier vidé, confirmation affichée

#### Points clés:
- ✅ Panier géré côté client (localStorage)
- ✅ Commande créée et sauvegardée côté serveur
- ✅ Synchronisation client-serveur

---

### 5. **05-Classes.drawio** - Diagramme de Classes (Modèle de Domaine)
**Objectif:** Montrer les entités principales et leurs relations.

#### Entités:
1. **Profile**
   - id, first_name, last_name, phone
   - avatar_url, is_seller, is_phone_verified
   - Timestamps: created_at, updated_at

2. **Product**
   - id, seller_id, title, category
   - price, description, image_url, is_sold
   - Timestamps: created_at, updated_at

3. **Review**
   - id, product_id, reviewer_id
   - rating (1-5), comment
   - created_at

4. **CartItem** (Client-side only)
   - product_id, title, price, quantity, image_url

5. **Order**
   - order_id, product_id, buyer_id
   - amount, timestamp, status

#### Relations:
- **Profile → Product**: Un vendeur peut publier plusieurs produits (1..*)
- **Product → Review**: Un produit peut avoir plusieurs avis (1..*)
- **Profile → Review**: Un utilisateur peut laisser plusieurs avis (1..*)
- **Product → CartItem**: Un produit peut être dans le panier (1..*)
- **Product → Order**: Un produit peut être commandé plusieurs fois (1..*)
- **Profile → Order**: Un acheteur peut faire plusieurs commandes (1..*)

---

### 6. **06-Activity-Vente.drawio** - Diagramme d'Activité: Processus de Vente
**Objectif:** Montrer le flux d'activités pour la publication d'une annonce.

#### Flux:
1. **Début** → Ouverture de la page "Vendre"
2. **Vérification**: Utilisateur connecté?
   - ❌ Non → Redirection vers Login
   - ✅ Oui → Continue
3. Remplissage du formulaire (titre, description, prix, catégorie)
4. Téléchargement de l'image
5. Soumission du formulaire
6. **Validation**: Données valides?
   - ❌ Non → Affichage erreur → Retour au formulaire
   - ✅ Oui → Continue
7. Sauvegarde du produit en BD
8. Affichage du message de succès
9. **Fin** → Redirection vers le produit

#### Points clés:
- ✅ Contrôle d'accès (utilisateur connecté)
- ✅ Validation côté serveur
- ✅ Boucle de correction en cas d'erreur

---

## 🔗 Comment utiliser ces diagrammes?

### Ouvrir et modifier:
1. Allez sur [diagrams.net](https://www.diagrams.net/)
2. Cliquez sur "File" → "Open"
3. Sélectionnez le fichier .drawio de ce dossier
4. Modifiez comme vous le souhaitez
5. Exportez en PNG/PDF pour votre rapport

### Exporter en image (PNG/PDF):
1. Ouvrez le fichier dans Draw.io
2. Cliquez sur "File" → "Export as"
3. Choisissez le format (PNG, PDF, etc.)
4. Définissez la qualité et téléchargez

---

## 📊 Correspondance avec le code

### Diagramme de Composants → Code:
- **Client**: `components/`, `hooks/`, `app/`
- **Next.js**: `lib/`, `services/`
- **Supabase**: `models/schema.sql`, `lib/supabase.js`

### Diagramme de Séquence Connexion → Code:
- Voir: `services/authService.js`, `hooks/useAuthSession.js`, `lib/auth.js`

### Diagramme de Séquence Achat → Code:
- Voir: `lib/store.js` (localStorage), `app/cart/page.js`, `services/`

### Diagramme de Classes → Code:
- Voir: `models/schema.sql` pour les structures de base de données

### Diagramme d'Activité Vente → Code:
- Voir: `app/sell/page.js`, `components/Form.js`

---

## 📋 Conventions utilisées

### Symboles UML:
- **Rectangles** = Acteurs/Composants/Classes
- **Ellipses** = Cas d'utilisation
- **Losanges** = Décisions
- **Flèches** = Relations/Communications

### Cardinalités (Relations):
- **1..1** = Un à un
- **1..*  = Un à plusieurs
- **0..*  = Zéro à plusieurs

### Couleurs:
- **Bleu clair** = Client (Frontend)
- **Mauve** = Next.js (Application)
- **Vert** = Supabase (Backend)

---

## 🎯 Prochaines étapes

### Améliorer les diagrammes:
1. Ajouter des détails de validation
2. Inclure les gestion d'erreurs
3. Ajouter les micro-services futurs

### Ajouter d'autres diagrammes:
- **Déploiement**: Infrastructure (cloud, serveurs)
- **État**: Cycles de vie des produits
- **Interaction**: Détails UI/UX

---

## 📝 Auteur & Date

- **Projet**: TSENA - E-Commerce Marketplace
- **Générée**: 21 Mai 2026
- **Format**: UML 2.0 (Draw.io)
- **Outils**: diagrams.net (gratuit, en ligne)

---

## ❓ Besoin d'aide?

- Pour modifier les diagrammes: [Documentation Draw.io](https://www.diagrams.net/doc/)
- Pour UML: [UML Documentation](https://www.uml-diagrams.org/)
- Pour le projet TSENA: Consultez `ARCHITECTURE_TECHNIQUE.md`

