# Verso — Assistant IA d'analyse de CV

Verso est un agent IA qui analyse un CV au format PDF, l'évalue sur plusieurs critères (format, contenu, mots-clés, expérience, éducation), et propose des suggestions concrètes d'amélioration : projets à ajouter, compétences à renforcer, points faibles à corriger. L'utilisateur peut ensuite approfondir l'analyse via une conversation en temps réel avec Verso, qui garde le contexte complet du CV et de son évaluation.

## Fonctionnalités

- **Extraction de texte PDF** — lecture du contenu brut d'un CV uploadé
- **Analyse structurée par IA** (Google Gemini) — score global, détail par section, forces/faiblesses, suggestions de projets et compétences
- **Chat conversationnel avec Verso** — questions de suivi sur l'analyse, avec streaming des réponses et historique persistant
- **Authentification** — comptes utilisateurs (email/mot de passe) via Supabase Auth
- **Historique des analyses** — retrouver tous les CVs précédemment analysés
- **Multi-langue** — interface et réponses IA disponibles en français et en anglais
- **Design sur-mesure** — identité visuelle "document en révision" avec animations (Framer Motion)

## Stack technique

| Domaine | Technologie |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| Langage | TypeScript |
| Style | Tailwind CSS v4 |
| Animations | Framer Motion |
| IA | Google Gemini (`gemini-3.6-flash`) via Vercel AI SDK + LangChain |
| Base de données / Auth | Supabase (PostgreSQL, Auth, RLS) |
| Extraction PDF | `unpdf` |
| Rendu Markdown (chat) | `react-markdown` |
| Déploiement | Vercel |

## Architecture

```
src/
├── app/
│   ├── (auth)/              # Pages de connexion / inscription
│   │   ├── login/
│   │   └── signup/
│   ├── (dashboard)/          # Pages protégées (nécessitent une session)
│   │   ├── upload/           # Upload et lancement de l'analyse
│   │   ├── report/[id]/      # Rapport détaillé d'un CV analysé
│   │   ├── chat/[sessionId]/ # Conversation avec Verso
│   │   ├── history/          # Historique des analyses
│   │   └── layout.tsx        # Layout partagé (navbar)
│   ├── api/
│   │   ├── analyze/          # Extraction + analyse Gemini + sauvegarde
│   │   └── chat/
│   │       ├── route.ts      # Endpoint de streaming du chat
│   │       └── session/      # Création d'une session de chat
│   ├── layout.tsx            # Layout racine (fonts, i18n, fond animé)
│   └── proxy.ts              # Middleware Supabase (rafraîchissement de session)
├── components/
│   ├── ui/                   # Composants réutilisables (Button...)
│   ├── layout/                # NavBar, fond animé, transitions de page
│   ├── upload/                # Zone de dépôt de CV
│   ├── report/                # Affichage du rapport d'analyse
│   ├── chat/                  # Interface de conversation
│   └── history/                # Liste des analyses passées
├── lib/
│   ├── supabase/               # Clients Supabase (browser + server)
│   ├── langchain/               # Chaîne d'analyse (prompt → Gemini → JSON)
│   ├── prompts/                  # Construction des prompts
│   └── pdf/                       # Extraction de texte PDF
├── types/                          # Types partagés (CvAnalysis...)
└── i18n/                            # Dictionnaires FR/EN + contexte de langue
```

## Modèle de données (Supabase)

| Table | Rôle |
|---|---|
| `cv_uploads` | CVs uploadés (texte extrait, nom de fichier, propriétaire) |
| `analyses` | Résultat de l'analyse IA, lié à un `cv_upload` |
| `chat_sessions` | Une conversation par CV analysé |
| `chat_messages` | Messages échangés dans une session |

Toutes les tables sont protégées par des policies **Row Level Security** — chaque utilisateur ne peut accéder qu'à ses propres données.

## Installation locale

### Prérequis
- Node.js 18+
- Un projet Supabase
- Une clé API Google Gemini ([Google AI Studio](https://aistudio.google.com/apikey))

### Étapes

```bash
git clone https://github.com/mohamedbadishajji/cv-analyzer-agent.git
cd cv-analyzer-agent
npm install
```

Crée un fichier `.env.local` à la racine avec :
    GOOGLE_GENERATIVE_AI_API_KEY=ta_cle_gemini
    NEXT_PUBLIC_SUPABASE_URL=https://ton-projet.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=ta_cle_publishable
    SUPABASE_SERVICE_ROLE_KEY=ta_cle_secrete

Exécute le schéma SQL (voir `supabase/schema.sql` ou la section ci-dessous) dans l'éditeur SQL de ton projet Supabase.

Lance le serveur de développement :

```bash
npm run dev
```

L'application est disponible sur `http://localhost:3000`.

## Schéma SQL

```sql
create table cv_uploads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  file_name text not null,
  extracted_text text not null,
  created_at timestamptz default now()
);

create table analyses (
  id uuid primary key default gen_random_uuid(),
  cv_upload_id uuid references cv_uploads(id) not null,
  score int not null,
  strengths jsonb,
  weaknesses jsonb,
  suggestions jsonb,
  raw_response jsonb,
  created_at timestamptz default now()
);

create table chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) not null,
  cv_upload_id uuid references cv_uploads(id) not null,
  created_at timestamptz default now()
);

create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references chat_sessions(id) not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

alter table cv_uploads enable row level security;
alter table analyses enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;

create policy "Users can manage their own CV uploads"
  on cv_uploads for all using (auth.uid() = user_id);

create policy "Users can view analyses of their own CVs"
  on analyses for all using (
    exists (select 1 from cv_uploads where cv_uploads.id = analyses.cv_upload_id and cv_uploads.user_id = auth.uid())
  );

create policy "Users can manage their own chat sessions"
  on chat_sessions for all using (auth.uid() = user_id);

create policy "Users can manage messages in their own sessions"
  on chat_messages for all using (
    exists (select 1 from chat_sessions where chat_sessions.id = chat_messages.session_id and chat_sessions.user_id = auth.uid())
  );
```

## Déploiement

Le projet est prévu pour un déploiement sur [Vercel](https://vercel.com), avec les mêmes variables d'environnement que ci-dessus configurées dans les paramètres du projet Vercel.

## Limites connues

- Les CVs scannés (image sans couche de texte) ne peuvent pas être analysés — seule l'extraction de texte natif est supportée
- Taille de fichier maximale : 10 Mo
- L'historique et le chat sont liés au compte utilisateur ; aucune donnée n'est partagée entre comptes

## Auteur

Mohamed Badis Hajji — [github.com/mohamedbadishajji](https://github.com/mohamedbadishajji)