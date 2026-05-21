# 📚 Documentation Technique - TSENA

## Table des matières
1. [Vue d'ensemble](#vue-densemble)
2. [Architecture générale](#architecture-générale)
3. [Technologies et stack](#technologies-et-stack)
4. [Structures de données](#structures-de-données)
5. [Algorithmes et patterns](#algorithmes-et-patterns)
6. [Flux de données](#flux-de-données)
7. [Guide d'installation et lancement](#guide-dinstallation-et-lancement)
8. [Glossaire technique](#glossaire-technique)

---

## 📖 Vue d'ensemble

**TSENA** est une plateforme de commerce électronique décentralisée basée sur **Next.js** et **Supabase**. Le système permet à plusieurs vendeurs (marketplace) de proposer des produits dans différentes catégories, avec authentification sécurisée, panier d'achat et système d'avis clients.

### Architecture High-Level
```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT (Browser)                         │
│  - React Components (UI)                                    │
│  - Hooks (État, Authentification)                          │
│  - localStorage (Panier, Historique)                       │
└─────────────────────────────────────────────────────────────┘
                          ↓ HTTP/API ↓
┌─────────────────────────────────────────────────────────────┐
│              NEXT.JS (Framework/SSR)                         │
│  - App Router (Routage moderne)                            │
│  - Server Components & Client Components                   │
│  - Middleware (Authentification)                           │
└─────────────────────────────────────────────────────────────┘
                      ↓ REST/WebSocket ↓
┌─────────────────────────────────────────────────────────────┐
│              SUPABASE (Backend as a Service)                |
│  - PostgreSQL (Base de données)                            │
│  - Auth (Authentification)                                 │
│  - Row Level Security (RLS) - Contrôle d'accès            │
│  - Real-time (WebSocket)                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Architecture générale

### 1. Architecture en couches

TSENA suit une **architecture en 3 couches** :

#### **Couche Présentation (Frontend)**
- **Composants React** : `Navbar`, `ProductCard`, `LoginForm`, etc.
- **Pages Next.js** : `app/`, `app/cart/`, `app/categories/`, etc.
- **Hooks personnalisés** : `useAuthSession`, `useProtectedRoute`
- **Styles** : CSS classique dans `styles/style.css`

#### **Couche Métier (Business Logic)**
- **Services** : `authService.js`, `emailAuthService.js`
- **Bibliothèques** : `lib/auth.js`, `lib/store.js`, `lib/supabase.js`
- **Hooks** : Gestion de l'état applicatif

#### **Couche Données (Backend)**
- **PostgreSQL** : Base de données relationnelle via Supabase
- **RLS (Row Level Security)** : Sécurité au niveau des lignes
- **Triggers SQL** : Automatisation (ex: `updated_at`)
- **JWT Auth** : Authentification basée sur tokens

### 2. Structure des répertoires

```
projet_tsena/
├── app/                          # Pages Next.js (App Router)
│   ├── page.js                   # Accueil
│   ├── layout.js                 # Layout principal
│   ├── [slug]/page.js            # Détail produit dynamique
│   ├── account/page.js           # Profil utilisateur (protégé)
│   ├── cart/page.js              # Panier
│   ├── categories/page.js        # Liste des catégories
│   ├── login/page.js             # Connexion
│   ├── sell/page.js              # Vendre un produit
│   └── legal/                    # Pages légales
│
├── components/                   # Composants React réutilisables
│   ├── Navbar.js                 # Barre de navigation
│   ├── ProductCard.js            # Carte produit
│   ├── LoginForm.js              # Formulaire connexion
│   ├── EmailLoginForm.js         # Connexion par email
│   ├── EmailRegisterForm.js      # Inscription
│   ├── OTPForm.js                # Formulaire OTP (One-Time Password)
│   ├── MessageBox.js             # Affichage messages
│   └── Form.js                   # Formulaire générique
│
├── hooks/                        # Hooks React personnalisés
│   ├── useAuthSession.js         # Gestion session authentification
│   └── useProtectedRoute.js      # Protection des routes
│
├── lib/                          # Bibliothèques et utilitaires
│   ├── supabase.js               # Client Supabase initialisé
│   ├── auth.js                   # Fonctions authentification
│   └── store.js                  # Gestion d'état (localStorage, catégories)
│
├── services/                     # Services métier
│   ├── authService.js            # Logique authentification avancée
│   └── emailAuthService.js       # Authentification par email
│
├── models/                       # Modèles de données
│   └── schema.sql                # Schéma PostgreSQL complet
│
├── styles/                       # Styles CSS
│   └── style.css                 # CSS global
│
├── public/                       # Fichiers statiques
│
├── prototypes/                   # Prototypes HTML (référence)
│
├── next.config.js                # Configuration Next.js
└── package.json                  # Dépendances et scripts
```

---

## 🛠️ Technologies et stack

### Frontend
| Technologie | Version | Rôle |
|---|---|---|
| **Next.js** | ^15.0.0 | Framework React avec SSR, routing, optimisation |
| **React** | ^18.3.1 | Bibliothèque UI et gestion de composants |
| **React DOM** | ^18.3.1 | Rendu DOM côté client et côté serveur |

### Backend/BaaS
| Technologie | Rôle |
|---|---|
| **Supabase** | Backend as a Service (PostgreSQL + Auth) |
| **PostgreSQL** | Base de données relationnelle |
| **JWT (JSON Web Tokens)** | Authentification stateless |
| **Row Level Security (RLS)** | Sécurité granulaire au niveau DB |

### Authentification
| Mécanisme | Utilisation |
|---|---|
| **Email/Password** | Authentification classique |
| **OTP (One-Time Password)** | Vérification par SMS ou email |
| **Session Persistence** | Token stocké et restauré automatiquement |

---

## 📊 Structures de données

### 1. Modèle de données relationnelle

#### **Table: `profiles`**
Étend le système d'auth Supabase avec des données métier.

```sql
profiles
├── id (UUID, clé primaire, référence auth.users.id)
├── first_name (TEXT, obligatoire)
├── last_name (TEXT, obligatoire)
├── birth_year (SMALLINT, optionnel)
├── phone (TEXT, optionnel) - Format Madagascar: +261XXXXXXXXX
├── avatar_url (TEXT, optionnel)
├── is_seller (BOOLEAN, défaut: false)
├── is_phone_verified (BOOLEAN, défaut: false)
├── created_at (TIMESTAMPTZ, défaut: maintenant)
└── updated_at (TIMESTAMPTZ, défaut: maintenant)
```

**Contraintes:**
- `id` référence `auth.users.id` avec suppression en cascade
- Triggered update automatique de `updated_at` à chaque modification

---

#### **Table: `products`**
Annonces publiées par les vendeurs.

```sql
products
├── id (UUID, clé primaire, défaut: gen_random_uuid())
├── seller_id (UUID, clé étrangère → profiles.id, obligatoire)
├── title (TEXT, obligatoire)
├── category (TEXT, obligatoire)
│   └── Valeurs autorisées: 'electronique', 'vetements', 'maison', 
│                           'sports', 'services', 'tendances'
├── price (BIGINT, obligatoire, > 0) - En Ariary (devise malgache)
├── description (TEXT, optionnel)
├── image_url (TEXT, optionnel)
├── is_sold (BOOLEAN, défaut: false)
├── created_at (TIMESTAMPTZ, défaut: maintenant)
└── updated_at (TIMESTAMPTZ, défaut: maintenant)
```

**Contraintes:**
- `seller_id` référence `profiles.id` avec suppression en cascade
- `price` validé: doit être > 0
- `category` validé par CHECK constraint
- Triggered update automatique de `updated_at`

---

#### **Table: `reviews`**
Avis et notations par produit.

```sql
reviews
├── id (UUID, clé primaire, défaut: gen_random_uuid())
├── product_id (UUID, clé étrangère → products.id, obligatoire)
├── reviewer_id (UUID, clé étrangère → profiles.id, obligatoire)
├── rating (SMALLINT, obligatoire) - Valeurs: 1 à 5
├── comment (TEXT, optionnel)
├── created_at (TIMESTAMPTZ, défaut: maintenant)
└── UNIQUE(product_id, reviewer_id) - Un avis par utilisateur par produit
```

**Contraintes:**
- `product_id` et `reviewer_id` références avec suppression en cascade
- `rating` validé: 1 ≤ rating ≤ 5
- Unique constraint: empêche les avis en doublon (même utilisateur/produit)

---

### 2. Structures de données côté client

#### **localStorage - Panier (Cart)**
```javascript
tsena_cart = {
  items: [
    {
      product_id: "uuid",
      title: "Produit",
      price: 50000,
      quantity: 2,
      image_url: "url"
    }
  ]
}
```

#### **localStorage - Historique consulté**
```javascript
tsena_viewed = [
  "product_id_1",
  "product_id_2",
  ...
]
```

#### **localStorage - Achats**
```javascript
tsena_purchases = [
  {
    order_id: "uuid",
    product_id: "uuid",
    amount: 50000,
    timestamp: 1234567890
  }
]
```

#### **Objet Session (useAuthSession)**
```javascript
{
  session: Session | null,
  user: User | null,
  profile: Profile | null,
  loading: boolean,
  isAuthenticated: boolean
}
```

### 3. Catégories (constantes système)
```javascript
CATEGORIES = [
  { slug: "electronique", name: "Elektronika", icon: "fa-microchip" },
  { slug: "vetements", name: "Fitafiana", icon: "fa-shirt" },
  { slug: "maison", name: "Enti-manana an-trano", icon: "fa-house" },
  { slug: "sports", name: "Fanatanjahantena", icon: "fa-dumbbell" },
  { slug: "services", name: "Serivisy", icon: "fa-briefcase" },
  { slug: "tendances", name: "Malaza", icon: "fa-fire" }
]
```

---

## 🎯 Algorithmes et patterns

### 1. Patterns architecturaux

#### **Pattern: Render Props & Hooks**
Les hooks remplacent les render props pour la logique partagée.

```javascript
// useAuthSession.js - Custom Hook Pattern
export function useAuthSession() {
  // Encapsule la logique d'authentification réutilisable
  const [session, setSession] = useState(null);
  // ...
  return { session, user, profile, loading, isAuthenticated };
}
```

**Avantage:** Réutilisabilité, logique centralisée, séparation des préoccupations.

---

#### **Pattern: Protected Routes**
Middleware de sécurité pour protéger les pages.

```javascript
// useProtectedRoute.js
export function useProtectedRoute(redirectTo = "/login") {
  const auth = useAuthSession();
  
  useEffect(() => {
    if (!auth.loading && !auth.isAuthenticated) {
      // Redirige vers login si non authentifié
      router.replace(`${redirectTo}?redirect=${pathname}`);
    }
  }, [auth.isAuthenticated, auth.loading]);
  
  return auth;
}
```

**Utilisation:**
```javascript
// Dans une page protégée (ex: /account)
const auth = useProtectedRoute("/login");
if (!auth.isAuthenticated) return null; // Affiche rien pendant la vérification
```

---

#### **Pattern: Row Level Security (RLS)**
Sécurité au niveau base de données - policies PostgreSQL.

```sql
-- Profile: lecture publique, modification uniquement par le propriétaire
create policy "profiles_update_self" 
  on public.profiles 
  for update 
  using (auth.uid() = id);

-- Product: création par vendeur authentifié
create policy "products_insert_auth" 
  on public.products 
  for insert 
  with check (auth.uid() = seller_id);
```

**Avantage:** Impossible de contourner la logique (même avec une requête directe à la DB).

---

### 2. Algorithmes spécifiques

#### **A. Normalisation de numéro téléphone (Madagascar)**
Location: [services/authService.js](services/authService.js)

```javascript
function normalizePhone(input) {
  // 1. Nettoie les espaces et caractères spéciaux
  const cleaned = input.replace(/[\s()-]/g, "").trim();
  
  // 2. Validation format international
  if (cleaned.startsWith("+")) {
    if (!MADAGASCAR_PHONE_REGEX.test(cleaned)) { // +261XXXXXXXXX
      throw new Error("Format invalide");
    }
    return cleaned;
  }
  
  // 3. Conversion format local (0XXXXXXXXX) → international
  if (/^0\d{9}$/.test(cleaned)) {
    return `+261${cleaned.slice(1)}`;
  }
  
  throw new Error("Numéro invalide");
}
```

**Complexité:** O(n) où n = longueur du numéro (généralement constant ~ 10 char)
**Cas d'usage:** Validation/normalisation entrée utilisateur téléphone

---

#### **B. Auto-refresh Token JWT**
Location: [lib/supabase.js](lib/supabase.js)

```javascript
const supabase = createClient(url, key, {
  auth: {
    persistSession: true,           // Sauvegarde session en localStorage
    autoRefreshToken: true,         // Renouvelle automatiquement les tokens expirants
    detectSessionInUrl: true        // Détecte les tokens dans l'URL (OAuth callbacks)
  }
});
```

**Algorithme:**
1. Client stocke JWT avec expiration (ex: 1 heure)
2. Avant expiration, Supabase génère automatiquement nouveau token
3. Si token expiré, utilise refresh token pour obtenir nouveau JWT
4. Cycle continu sans intervention utilisateur

**Sécurité:** Tokens court terme + refresh tokens long terme

---

#### **C. Déduplication unique (UNIQUE constraint)**
Location: [models/schema.sql](models/schema.sql)

```sql
-- Table reviews
UNIQUE(product_id, reviewer_id)  -- Un avis par (user, product)
```

**Protection:** Empêche les doublons au niveau base de données
- INSERT/UPDATE viole la contrainte → erreur 23505
- Évite les requêtes SELECT inutiles avant INSERT

---

#### **D. Chargement avec mode "alive"**
Location: [hooks/useAuthSession.js](hooks/useAuthSession.js)

```javascript
useEffect(() => {
  let alive = true;  // Flag pour nettoyer les effets souhaits
  
  async function loadSession() {
    const data = await supabase.auth.getSession();
    if (!alive) return;  // Ignore si le composant est démonté
    setSession(data.session);
  }
  
  loadSession();
  
  return () => {
    alive = false;  // Cleanup: marque comme "mort"
  };
}, []);
```

**Utilité:** Évite les memory leaks (setState après démontage)
**Pattern:** Cleanup function React + flag booléen

---

### 3. Patterns de flux de données

#### **Flux d'authentification**
```
1. Utilisateur remplit form (email + password)
   ↓
2. signUp/signIn() → supabase.auth.signUpWithPassword()
   ↓
3. Supabase crée user dans auth.users
   ↓
4. Trigger/hook crée profil dans profiles table
   ↓
5. JWT token retourné au client
   ↓
6. Token stocké en localStorage (autoRefreshToken=true)
   ↓
7. Hooks React détectent changement → setUser/setProfile
   ↓
8. Composants re-render avec données user
```

---

#### **Flux panier/achat**
```
localStorage                Backend (Supabase)
┌──────────────────────┐
│ tsena_cart = {items} │──────→ (pas de sync automatique)
└──────────────────────┘
     ↓ (côté client)
   Ajouter/Supprimer produit
     ↓
   Checkout/Paiement (future)
     ↓
   localStorage → Backend (enregistrement commande)
```

**Note:** Panier stocké localement (SSR-friendly, offline-ready)

---

#### **Flux produits/catégories**
```
Frontend                   Supabase DB
┌────────────────────┐
│ /categories        │
└────────────────────┘
        ↓
  Fetch products
  WHERE category = slug
        ↓
   ┌──────────────┐
   │ <ProductCard>│ × N products
   └──────────────┘
```

---

## 🔄 Flux de données

### 1. Lifecycle application

```
1. Utilisateur accède app
   ↓
2. Layout client charge
   ↓
3. Hooks initialisent (useAuthSession)
   ↓
4. getSession() → Supabase
   ↓
5. onAuthStateChange() listener activé
   ↓
6. Profil chargé si authentifié
   ↓
7. Components reçoivent contexte auth
   ↓
8. UI adaptée (logged in vs guest)
   ↓
9. Real-time listener pour changements
```

### 2. Communication Client-Serveur

**HTTP Requests→Responses:**
```
Client (React) 
  ↓ HTTP Rest API (JSON)
Supabase Client SDK
  ↓ (auto-conversion en SQL)
PostgreSQL + RLS Policies
  ↓ (valide + filtre les lignes)
Résultat JSON
  ↓
Client reçoit, React re-render
```

**Real-time (WebSocket):**
```
Client (Listener) ←→ Supabase (WebSocket)
  ↓ Si insert/update/delete
  ↓ Broadcast changement
Client re-sync automatiquement
```

---

## 🚀 Guide d'installation et lancement

### Prérequis
- **Node.js** ≥ 16.x
- **npm** ou **yarn**
- **Compte Supabase** (gratuit sur https://supabase.com)
- **Git** (optionnel, pour cloner)

### Étape 1 : Configuration Supabase

1. **Créer un projet Supabase:**
   - Aller sur https://app.supabase.com
   - Cliquer "New Project"
   - Remplir les détails (organization, database password)
   - Attendre la création (~2 min)

2. **Initialiser le schéma:**
   - Dans Supabase Dashboard → SQL Editor
   - Cliquer "New query"
   - Copier le contenu de [models/schema.sql](models/schema.sql)
   - Coller dans l'éditeur SQL
   - Cliquer "Run" (▶ button)

3. **Récupérer les clés d'API:**
   - Supabase Dashboard → Settings → API
   - Copier:
     - `NEXT_PUBLIC_SUPABASE_URL` (Project URL)
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon/public key)

### Étape 2 : Configuration du projet local

1. **Cloner/télécharger le projet:**
   ```bash
   git clone <repo-url> projet_tsena
   cd projet_tsena
   ```

2. **Installer les dépendances:**
   ```bash
   npm install
   ```
   
   Ou avec yarn:
   ```bash
   yarn install
   ```

3. **Créer le fichier `.env.local`:**
   ```bash
   # À la racine du projet (projet_tsena/.env.local)
   ```
   
   Contenu:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```
   
   ⚠️ **Important:** 
   - `.env.local` n'est PAS commité (voir `.gitignore`)
   - Les variables commençant par `NEXT_PUBLIC_` sont exposées au client (c'est OK)
   - Les secrets sensibles restent côté serveur

### Étape 3 : Lancer l'application

#### **Mode développement:**
```bash
npm run dev
```

Résultat:
```
▲ Next.js 15.0.0
- Local:        http://localhost:3000
- Environments: .env.local
```

Accéder à http://localhost:3000 dans le navigateur.

#### **Mode production:**
```bash
# Build l'application optimisée
npm run build

# Lancer le serveur production
npm start
```

#### **Linting:**
```bash
npm run lint
```

### Étape 4 : Utilisation de base

1. **Accueil** → http://localhost:3000/
2. **Inscription** → http://localhost:3000/login → Cliquer "Créer compte"
3. **Vendre** → http://localhost:3000/sell (nécessite authentification)
4. **Panier** → http://localhost:3000/cart
5. **Compte** → http://localhost:3000/account (protégé)
6. **Catégories** → http://localhost:3000/categories

### Étape 5 : Développement local

#### **Hot Reloading:**
Les modifications des fichiers `.js`, `.css` sont reloading automatiquement.

#### **Déboguer:**
```bash
# Dans le terminal
npm run dev

# Dans le navigateur
- Ouvrir DevTools (F12 ou Ctrl+Shift+I)
- Console → erreurs JavaScript
- Network → requêtes API
- Application → localStorage (panier, session)
```

#### **Tester Supabase localement:**
1. Supabase CLI (optionnel):
   ```bash
   npm install -g supabase
   supabase start  # Lance une instance Postgres locale
   ```
2. SDK configure automatiquement pour le projet cloud

---

## 📚 Glossaire technique

| Terme | Définition |
|---|---|
| **API** | Application Programming Interface - contrat entre client et serveur |
| **BaaS** | Backend as a Service - plate-forme gérée (Supabase) |
| **Client** | Navigateur (Frontend) qui exécute React |
| **Composant** | Bloc réutilisable d'UI React |
| **RLS** | Row Level Security - sécurité granulaire au niveau DB |
| **JWT** | JSON Web Token - token d'authentification sans état |
| **UUID** | Unique Universal Identifier - identifiant globalement unique |
| **Trigger** | Fonction SQL automatique (ex: update `updated_at`) |
| **Hook** | Fonction React pour accéder état/lifecycle (`useState`, `useEffect`) |
| **SSR** | Server-Side Rendering - rendu du HTML sur serveur |
| **localStorage** | Stockage client permanent (5-10MB) |
| **Middleware** | Code s'exécutant entre requête et réponse |
| **Constraint** | Règle base de données (UNIQUE, CHECK, FOREIGN KEY) |
| **Transaction** | Ensemble d'operations DB atomiques (tout ou rien) |
| **CORS** | Cross-Origin Resource Sharing - autorisation requêtes cross-domain |
| **Cleanup** | Code React-exécuté avant démontage du composant |
| **Memoization** | Mise en cache résultats fonction pour performance |
| **OTP** | One-Time Password - code usage unique (SMS/email) |
| **Ariary** | Devise officielle de Madagascar (Ar) |

---

## 🔐 Sécurité

### Mesures implémentées

1. **RLS (Row Level Security)**
   - Chaque utilisateur voit/modifie uniquement ses données
   - Impossible de contourner au niveau DB

2. **JWT Authentication**
   - Tokens stateless (pas de session serveur)
   - Auto-refresh avant expiration
   - Stockage sécurisé (httpOnly si possible)

3. **HTTPS (Production)**
   - Communication chiffrée
   - Certificats SSL/TLS

4. **Validation entrée**
   - Normalization numéros téléphone
   - Sanitization inputs utilisateur
   - Constraints DB (CHECK, UNIQUE)

5. **CSRF Protection** (Next.js)
   - Tokens CSRF pour formulaires
   - Next.js gère automatiquement

---

## 📈 Performance

### Optimisations

| Technique | Implémentation |
|---|---|
| **Code Splitting** | Next.js route-based splitting automatique |
| **Image Optimization** | `next/image` (lazy load, responsive) |
| **Caching** | Browser cache + CDN Supabase |
| **Lazy Loading** | Components chargés à la demande |
| **Compression** | gzip/brotli (Next.js auto) |

---

## 🎓 Pour les soutenances

### Points clés à présenter

1. **Architecture MVC-like** : Séparation présentation/logique/données
2. **Authentification JWT** : Tokens stateless, auto-refresh
3. **RLS** : Sécurité granulaire au niveau DB
4. **Scabilité** : Serverless (Supabase) + CDN
5. **Real-time** : WebSocket pour mises à jour en direct
6. **Patterns React** : Hooks, custom hooks, Protected Routes
7. **Normalisation DB** : Formes normales (1NF, 2NF, 3NF)

---

## 📞 Support & Ressources

- **Next.js Documentation:** https://nextjs.org/docs
- **Supabase Documentation:** https://supabase.com/docs
- **React Hooks:** https://react.dev/reference/react/hooks
- **PostgreSQL Docs:** https://www.postgresql.org/docs/

---

**Dernière mise à jour:** Avril 2026
**Version:** 1.0.0
**Auteur:** Équipe TSENA
