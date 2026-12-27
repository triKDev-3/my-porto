# triKDev — Portfolio

Portfolio personnel de **KODO Koffi Kévin** — Développeur Full-Stack Web & Mobile Junior (Lomé, Togo).

Site statique, responsive, bilingue FR/EN, avec backoffice pour éditer le contenu sans toucher au HTML.

**Demo :** [trikdev-portofolio.netlify.app](https://trikdev-portofolio.netlify.app)

---

## Utiliser ce projet comme modèle

Tu peux forker ou cloner ce dépôt pour créer **ton** portfolio.

### 1. Récupérer le code

```bash
git clone https://github.com/triKDev-3/my-porto.git
cd my-porto
```

Ou : **Fork** sur GitHub → clone ton fork.

### 2. Personnaliser le contenu

Toute l’info affichée vient d’un seul fichier :

```
data/content.json
```

Tu peux soit :

- l’éditer à la main, soit
- utiliser le **backoffice** (recommandé) après déploiement.

À adapter au minimum :

| Section | Contenu |
|--------|--------|
| `profile` | Nom, rôle, textes hero / à propos (FR + EN) |
| `contact` | Email, téléphone, adresse, réseaux |
| `skills` | Compétences par blocs |
| `education` | Formations |
| `experiences` | Expériences |
| `projects` | Projets + liens |
| `settings` | Titre du site, chemins images/CV, Formspree |

### 3. Remplacer les médias

Place tes fichiers dans `img/` :

| Fichier typique | Usage |
|-----------------|--------|
| Portrait | Photo hero |
| Image « à propos » | Section profil |
| Logo | Navbar |
| CV (PDF) | Bouton téléchargement |

Mets à jour les chemins dans `settings` de `content.json` (ex. `"portraitPath": "img/ma-photo.jpg"`).

### 4. Formulaire de contact

Le formulaire utilise [Formspree](https://formspree.io).

1. Crée un formulaire gratuit sur Formspree  
2. Copie l’URL du endpoint  
3. Mets-la dans `settings.formspree` (ex. `https://formspree.io/f/xxxxxxxx`)

### 5. Déployer sur Netlify

1. Connecte le dépôt GitHub à [Netlify](https://www.netlify.com)  
2. **Publish directory :** `.` (racine)  
3. Les functions sont déjà déclarées dans `netlify.toml`

#### Mot de passe du backoffice (obligatoire)

Le mot de passe **n’est plus dans le code** (repo public). Il se configure sur Netlify :

1. **Site configuration → Environment variables**  
2. Ajoute :
   - **Key :** `ADMIN_PASSWORD`  
   - **Value :** ton mot de passe (fort, personnel)  
3. **Redeploy** le site  

Sans cette variable, la connexion à `/admin/` échouera.

### 6. SEO de base

Après déploiement, mets à jour avec **ton** URL :

- `index.html` → balises `canonical`, Open Graph, JSON-LD  
- `sitemap.xml` → balise `<loc>`  
- `robots.txt` → ligne `Sitemap:`  

Puis soumets le sitemap dans [Google Search Console](https://search.google.com/search-console).

---

## Backoffice

URL : `https://ton-site.netlify.app/admin/`

### Workflow

1. Connexion avec le mot de passe défini dans `ADMIN_PASSWORD`  
2. Édition (profil, contact, compétences, formations, expériences, projets, médias)  
3. **Sauver brouillon** → aperçu sur le site **dans le même navigateur** (localStorage)  
4. **Exporter JSON** → télécharge `content.json`  
5. Remplace `data/content.json` sur GitHub (et uploade les nouveaux fichiers dans `img/` si besoin)  
6. Netlify redéploie → version publique à jour  

> Le backoffice ne pousse **pas** tout seul sur GitHub. C’est volontaire : le site reste 100 % statique, et seule une personne avec accès au dépôt peut publier.

### Sécurité (à savoir)

- Le mot de passe est vérifié côté serveur (fonction Netlify), pas dans le JSON public.  
- L’interface `/admin/` reste des fichiers statiques : elle ne donne **pas** le droit d’écrire sur ton GitHub.  
- Ne committe jamais `ADMIN_PASSWORD` dans le dépôt.

---

## Structure du projet

```
my-porto/
├── index.html              # Page publique
├── script/index.js         # Rendu dynamique depuis content.json
├── style/index.css         # Styles (pin-cards, thème sombre…)
├── data/content.json       # Source de vérité du contenu
├── admin/
│   ├── index.html          # UI backoffice
│   └── admin.js            # Logique édition / export
├── img/                    # Photos, logo, CV
├── netlify/
│   └── functions/
│       └── admin-auth.js   # Vérification du mot de passe admin
├── netlify.toml            # Config build + functions
├── robots.txt
├── sitemap.xml
└── README.md
```

---

## Stack

| Couche | Techno |
|--------|--------|
| Front | HTML, CSS, JavaScript (vanilla) |
| UI | Tailwind CDN, Lucide icons |
| Contenu | JSON + backoffice |
| Hébergement | Netlify (statique + Functions) |
| Contact | Formspree |
| i18n | FR / EN (bascule dans la navbar) |

Pas de framework, pas de build front obligatoire : simple à lire, forker et modifier.

---

## Personnalisation rapide (checklist)

- [ ] Fork / clone  
- [ ] Remplacer textes dans `data/content.json`  
- [ ] Remplacer images + CV dans `img/`  
- [ ] Configurer Formspree  
- [ ] Déployer sur Netlify  
- [ ] Définir `ADMIN_PASSWORD`  
- [ ] Mettre à jour canonical / sitemap / robots avec ton domaine  
- [ ] Tester `/admin/` et un export JSON  

---

## Licence & usage

Projet personnel partagé comme **exemple / base de travail**.

Tu peux t’en inspirer librement pour ton portfolio. Si tu publies une version dérivée, une mention ou un star sur le dépôt est appréciée, sans obligation.

---

## Auteur

**KODO Koffi Kévin** (triKDev)  
Lomé, Togo  

- GitHub : [triKDev-3](https://github.com/triKDev-3)  
- Portfolio : [trikdev-portofolio.netlify.app](https://trikdev-portofolio.netlify.app)  
- Email : kodokoffikevin@gmail.com  
