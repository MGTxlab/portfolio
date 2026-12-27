/**
 * TOUT le texte du site est ici, en français (fr) et en anglais (en).
 * Les deux objets ont la même forme : modifie toujours les deux langues.
 * Règle : aucun chiffre ni fait inventé. Ce qui manque est noté entre [CROCHETS].
 */

export type Lang = 'fr' | 'en'

export const site = {
  url: 'https://gastontraore.dev/',
  name: 'Mamadou dit Gaston TRAORÉ',
  email: 'traoremamadouditgaston@gmail.com',
  github: 'https://github.com/MGTxlab',
  linkedin: 'https://www.linkedin.com/in/mamadou-dit-gaston-traor%C3%A9-5786ba3b9',
  cv: '/cv.pdf',
}

export type TabId = 'shipped' | 'data' | 'academic' | 'stack'
export type Status = 'live' | 'delivered' | 'prototype' | 'wip' | 'academic'
export type ImageKey = 'kalanieta' | 'gymcloset' | 'asemcentrale'
export type IllustrationKind = 'transit' | 'neosens' | 'ecg' | 'etl' | 'odometry' | 'webapp'

export interface Project {
  id: string
  tab: Exclude<TabId, 'stack'>
  title: string
  tagline: string
  status: Status
  stack: string[]
  url?: string
  image?: { key: ImageKey; alt: string }
  illustration?: IllustrationKind
  details: { intro: string; points: string[]; role?: string }
}

export interface TimelineEntry {
  period: string
  title: string
  org: string
  detail?: string
}

export interface Content {
  meta: { title: string; description: string }
  a11y: { skip: string; mainNav: string; langSwitch: string; openMenu: string; closeMenu: string; toLight: string; toDark: string }
  loader: { line: string }
  nav: { home: string; about: string; journey: string; projects: string; contact: string }
  hero: {
    eyebrow: string
    title: string // *mots* = mis en valeur en or
    subtitle: string
    rolesPrefix: string
    roles: string[]
    ctaProjects: string
    ctaContact: string
    availability: string
    terminalTitle: string
    demo: string
    visualLabel: string
    brainTitle: string
    brainStatus: string
    brainLabel: string
  }
  about: {
    eyebrow: string
    title: string
    paragraphs: string[]
    photoAlt: string
    facts: { k: string; v: string }[]
    cv: string
  }
  journey: {
    eyebrow: string
    title: string
    education: { title: string; items: TimelineEntry[] }
    experience: { title: string; items: TimelineEntry[] }
  }
  stats: {
    eyebrow: string
    title: string
    items: { value: number; suffix: string; label: string; sub?: string }[]
  }
  projects: {
    eyebrow: string
    title: string
    lead: string
    tabsLabel: string
    tabs: Record<TabId, string>
    status: Record<Status, string>
    visit: string
    details: string
    close: string
    stackLabel: string
    roleLabel: string
    noScreenshot: string
    items: Project[]
    stack: { name: string; items: string[] }[]
  }
  contact: {
    eyebrow: string
    title: string
    body: string
    name: string
    email: string
    message: string
    send: string
    sending: string
    success: string
    error: string
    notConfigured: string
    copy: string
    copied: string
    location: string
    or: string
  }
  footer: { rights: string; top: string; thanks: string; thanksMeaning: string }
}

const STACK = {
  kalanieta: ['Docker', 'GitHub Actions', 'GHCR', 'VPS Contabo', 'Brevo'],
  gymcloset: ['React', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker', 'Nginx', 'n8n', 'Redis'],
  asem: ['Docker', 'Nginx', 'VPS', 'HTTPS'],
  transit: ['Electron', 'React/TS', 'NestJS', 'PostgreSQL'],
  neosens: ['ESP32', 'RS485', 'Django REST', 'LightGBM', 'Flutter'],
  ecg: ['Python', 'PyTorch', 'MIT-BIH'],
  etl: ['Python', 'pandas', 'Streamlit'],
  odometry: ['MATLAB', 'TUM RGB-D'],
  asemAcademic: ['Angular', 'Spring Boot', 'PostgreSQL'],
}

const STACK_FAMILIES = (labels: { data: string; web: string; db: string; devops: string; iot: string; auto: string }) => [
  { name: labels.data, items: ['Python', 'pandas', 'scikit-learn', 'LightGBM', 'PyTorch'] },
  { name: labels.web, items: ['React', 'Angular', 'NestJS', 'Spring Boot', 'Django REST', 'Flutter'] },
  { name: labels.db, items: ['PostgreSQL', 'MySQL', 'Supabase', 'Prisma'] },
  { name: labels.devops, items: ['Docker', 'GitHub Actions', 'Nginx', 'Linux', 'Vercel'] },
  { name: labels.iot, items: ['ESP32', 'RS485', 'MQTT'] },
  { name: labels.auto, items: ['n8n', 'Evolution API', 'Redis', 'Brevo'] },
]

const fr: Content = {
  meta: {
    title: 'Mamadou dit Gaston TRAORÉ · Data Science, IoT & Full-Stack',
    description:
      "Élève-ingénieur Data Science & IoT à SUPMTI Rabat. Capteurs, données, modèles et applications web en production. Disponible pour un stage PFE de 4 à 6 mois dès février 2027.",
  },
  a11y: {
    skip: 'Aller au contenu',
    mainNav: 'Navigation principale',
    langSwitch: 'Switch to English',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    toLight: 'Passer au thème clair',
    toDark: 'Passer au thème sombre',
  },
  loader: { line: 'initialisation des capteurs…' },
  nav: { home: 'Accueil', about: 'À propos', journey: 'Parcours', projects: 'Projets', contact: 'Contact' },
  hero: {
    eyebrow: '// Data Science · IoT · Full-Stack',
    title: 'Je transforme des *données de terrain* en produits qui tournent *en production*.',
    subtitle:
      'Élève-ingénieur à SUPMTI Rabat, option Data Science & IoT. Je construis toute la chaîne : capteurs, données, modèles et applications web déployées.',
    rolesPrefix: 'Aujourd’hui :',
    roles: ['Data Scientist', 'Développeur Full-Stack', 'Ingénieur IoT', 'DevOps junior'],
    ctaProjects: 'Voir mes projets',
    ctaContact: 'Me contacter',
    availability: 'Disponible pour un PFE · février 2027',
    terminalTitle: 'neosens@terrain',
    demo: 'démo · données simulées',
    visualLabel: 'Réseau de capteurs IoT animé : des nœuds reliés comme une constellation, avec des impulsions de données le long des liens.',
    brainTitle: 'réseau de neurones',
    brainStatus: 'inférence',
    brainLabel: 'Animation d’un réseau de neurones en forme de cerveau : des influx traversent les couches à chaque nouvelle mesure.',
  },
  about: {
    eyebrow: '// 01 · À propos',
    title: 'Du prototype à une solution fiable et utilisée.',
    paragraphs: [
      'Étudiant malien, je vis au Maroc depuis 2022. Je suis en dernière année du cycle ingénieur en Génie informatique à SUPMTI Rabat, option Data Science & IoT.',
      'Je préside l’ASEM, l’Association des Stagiaires, Étudiants et Élèves Maliens au Maroc : environ 1 500 membres dans 16 villes.',
      'Ce que j’aime : passer du prototype à une solution fiable, que des gens utilisent vraiment.',
      'Je cherche un stage PFE de 4 à 6 mois à partir de février 2027.',
    ],
    photoAlt: 'Portrait de Mamadou dit Gaston TRAORÉ',
    facts: [
      { k: 'Basé à', v: 'Salé / Rabat, Maroc' },
      { k: 'Formation', v: 'SUPMTI Rabat · 2022–2027' },
      { k: 'Engagement', v: 'Président de l’ASEM' },
    ],
    cv: 'Télécharger mon CV',
  },
  journey: {
    eyebrow: '// 02 · Parcours',
    title: 'Formation et expérience.',
    education: {
      title: 'Formation',
      items: [
        {
          period: '2024 – 2027',
          title: 'Cycle ingénieur, Génie informatique',
          org: 'SUPMTI Rabat',
          detail: 'Option Data Science & IoT',
        },
        {
          period: '2022 – 2024',
          title: 'Classes préparatoires intégrées',
          org: 'SUPMTI Rabat',
          detail: 'Mention Très Bien en 1re année',
        },
        { period: '2019 – 2020', title: 'Baccalauréat Sciences exactes', org: 'Lycée Ibrahima Ly (Mali)' },
      ],
    },
    experience: {
      title: 'Expérience',
      items: [
        {
          period: 'avr. – juil. 2026',
          title: 'Coordonnateur Anti-Triche T3 Shield',
          org: 'Sensthings (UM6P)',
          detail:
            'Coordonnateur provincial (Guelmim-Oued Noun), puis régional au siège de Skhirate, pendant le Baccalauréat national.',
        },
        {
          period: '2026',
          title: 'Développeur Full-Stack freelance',
          org: 'Clients au Mali',
          detail: 'GymCloset, Transit Caisse.',
        },
        { period: 'août – nov. 2023', title: 'Stagiaire, section consulaire', org: 'Ambassade du Mali au Maroc' },
      ],
    },
  },
  stats: {
    eyebrow: '// 03 · Chiffres clés',
    title: 'Du concret, en production.',
    items: [
      { value: 4, suffix: '', label: 'sites en production' },
      { value: 1500, suffix: '+', label: 'membres servis', sub: 'ASEM / Kalan Nièta' },
      { value: 600, suffix: '+', label: 'comptes importés en une fois' },
      { value: 16, suffix: '', label: 'villes couvertes', sub: 'réseau ASEM' },
    ],
  },
  projects: {
    eyebrow: '// 04 · Projets',
    title: 'Des produits livrés, des prototypes qui avancent.',
    lead: 'Les captures viennent de mes sites en production.',
    tabsLabel: 'Catégories de projets',
    tabs: { shipped: 'Projets livrés', data: 'Data & IoT', academic: 'Académiques', stack: 'Stack' },
    status: {
      live: 'Livré · en ligne',
      delivered: 'Livré',
      prototype: 'Prototype',
      wip: 'En cours',
      academic: 'Académique',
    },
    visit: 'Voir le site',
    details: 'Détails',
    close: 'Fermer',
    stackLabel: 'Technologies',
    roleLabel: 'Mon rôle',
    noScreenshot: 'Illustration (pas de capture d’écran)',
    items: [
      {
        id: 'kalanieta',
        tab: 'shipped',
        title: 'Kalan Nièta',
        tagline: 'Plateforme des étudiants maliens au Maroc',
        status: 'live',
        stack: STACK.kalanieta,
        url: 'https://kalanieta.com',
        image: { key: 'kalanieta', alt: 'Page d’accueil de kalanieta.com en production' },
        details: {
          intro:
            'Portail étudiant en production : actualités, événements, import en masse de 600 à 700 étudiants depuis Excel, envoi des identifiants par e-mail.',
          points: [
            'Actualités et événements pour la communauté.',
            'Import en masse de 600 à 700 étudiants depuis un fichier Excel.',
            'Envoi automatique des identifiants par e-mail (Brevo).',
            'Conteneurs Docker, intégration continue GitHub Actions, images sur GHCR, déploiement sur un VPS Contabo.',
          ],
        },
      },
      {
        id: 'gymcloset',
        tab: 'shipped',
        title: 'GymCloset',
        tagline: 'E-commerce fitness, Bamako',
        status: 'live',
        stack: STACK.gymcloset,
        url: 'https://www.thegym-closet.com',
        image: { key: 'gymcloset', alt: 'Page d’accueil de thegym-closet.com en production' },
        details: {
          intro: 'Boutique en ligne complète pour un client au Mali, avec un bot d’administration WhatsApp.',
          points: [
            'Boutique en ligne complète, en production pour un client à Bamako.',
            'Paiement Orange Money.',
            'Bot d’administration WhatsApp (Evolution API, n8n, Redis).',
            'Front React, API NestJS, PostgreSQL avec Prisma, déployés avec Docker derrière Nginx.',
          ],
          role: 'Développeur full-stack freelance.',
        },
      },
      {
        id: 'asem',
        tab: 'shipped',
        title: 'ASEM',
        tagline: 'Site officiel de l’association',
        status: 'live',
        stack: STACK.asem,
        url: 'https://asemcentrale.com',
        image: { key: 'asemcentrale', alt: 'Page d’accueil de asemcentrale.com en production' },
        details: {
          intro: 'Site de l’association (environ 1 500 membres) : actualités, guide de l’étudiant, forum par ville.',
          points: [
            'Actualités de l’association.',
            'Guide de l’étudiant.',
            'Forum par ville.',
            'Déployé avec Docker et Nginx sur un VPS, en HTTPS.',
          ],
        },
      },
      {
        id: 'transit',
        tab: 'shipped',
        title: 'Transit Caisse',
        tagline: 'Gestion pour un transitaire',
        status: 'delivered',
        stack: STACK.transit,
        illustration: 'transit',
        details: {
          intro:
            'Application desktop qui remplace un suivi Excel : conteneurs, facturation, paiements, caisse, sur 4 postes en réseau local.',
          points: [
            'Remplace un suivi sur Excel.',
            'Suivi des conteneurs, facturation, paiements et caisse.',
            'Fonctionne sur 4 postes en réseau local.',
          ],
          role: 'Développeur full-stack freelance.',
        },
      },
      {
        id: 'neosens',
        tab: 'data',
        title: 'NeoSmartsens · boîtier NeoSens',
        tagline: 'Station de mesure du sol sur ESP32, du capteur à l’application',
        status: 'prototype',
        stack: STACK.neosens,
        illustration: 'neosens',
        details: {
          intro:
            'Station de mesure du sol sur ESP32 (capteur NPK 7-en-1 en RS485, humidité capacitive), API Django REST, modèle LightGBM, application Flutter. C’est mon projet de retour au Mali.',
          points: [
            'Capter : un capteur de sol NPK 7-en-1 est relié à un ESP32 par un bus RS485, avec une sonde d’humidité capacitive. L’ESP32 interroge les capteurs et transmet les mesures au backend.',
            'Traiter et modéliser : une API Django REST reçoit les mesures, les stocke et les expose. Un modèle LightGBM exploite ces données pour produire une prédiction.',
            'Livrer : une application Flutter, adossée à Supabase, rend le résultat lisible pour l’utilisateur final.',
          ],
          role: 'J’ai conçu et réalisé l’ensemble : le câblage et le firmware de la station, le backend, le modèle et l’application mobile.',
        },
      },
      {
        id: 'ecg',
        tab: 'data',
        title: 'Classification d’arythmies cardiaques',
        tagline: 'Deep learning sur ECG, base MIT-BIH',
        status: 'wip',
        stack: STACK.ecg,
        illustration: 'ecg',
        details: {
          intro: 'Classification d’arythmies cardiaques à partir d’ECG, en deep learning avec PyTorch, sur la base MIT-BIH.',
          points: ['Données : base MIT-BIH.', 'Modèle de deep learning en PyTorch.', 'Projet en cours.'],
        },
      },
      {
        id: 'etl',
        tab: 'data',
        title: 'Pipeline ETL',
        tagline: 'Scraping, nettoyage avec pandas, application Streamlit',
        status: 'prototype',
        stack: STACK.etl,
        illustration: 'etl',
        details: {
          intro: 'Une chaîne complète : collecte par scraping, nettoyage avec pandas, restitution dans une application Streamlit.',
          points: ['Extraction : scraping.', 'Transformation : nettoyage avec pandas.', 'Restitution : application Streamlit.'],
        },
      },
      {
        id: 'odometry',
        tab: 'academic',
        title: 'Odométrie visuelle monoculaire',
        tagline: 'Estimation de trajectoire caméra sur les séquences TUM RGB-D',
        status: 'academic',
        stack: STACK.odometry,
        illustration: 'odometry',
        details: {
          intro: 'Odométrie visuelle monoculaire en MATLAB, testée sur les séquences TUM RGB-D.',
          points: ['Implémentation en MATLAB.', 'Évaluation sur les séquences TUM RGB-D.'],
          role: 'Projet en binôme.',
        },
      },
      {
        id: 'asem-platform',
        tab: 'academic',
        title: 'Plateforme web de l’ASEM',
        tagline: 'Application web Angular et Spring Boot',
        status: 'academic',
        stack: STACK.asemAcademic,
        illustration: 'webapp',
        details: {
          intro: 'Plateforme web pour l’association des étudiants maliens au Maroc : front Angular, API Spring Boot, base PostgreSQL.',
          points: ['Front-end Angular.', 'API Spring Boot.', 'Base de données PostgreSQL.', 'Présentée à l’Ambassade du Mali.'],
          role: 'Projet en équipe.',
        },
      },
    ],
    stack: STACK_FAMILIES({
      data: 'Data & IA',
      web: 'Web',
      db: 'Données',
      devops: 'DevOps',
      iot: 'IoT',
      auto: 'Automatisation',
    }),
  },
  contact: {
    eyebrow: '// 05 · Contact',
    title: 'Parlons de votre PFE.',
    body: 'Je suis disponible pour un stage de fin d’études de 4 à 6 mois à partir de février 2027. Le plus simple est de m’écrire.',
    name: 'Nom',
    email: 'Email',
    message: 'Message',
    send: 'Envoyer',
    sending: 'Envoi…',
    success: 'Message envoyé. Merci, je vous réponds dès que possible.',
    error: 'L’envoi a échoué. Réessayez, ou écrivez-moi directement par email.',
    notConfigured: 'Le formulaire n’est pas encore branché. Écrivez-moi directement par email.',
    copy: 'Copier l’email',
    copied: 'Copié ✓',
    location: 'Basé à Salé / Rabat, Maroc',
    or: 'ou directement',
  },
  footer: { rights: 'Tous droits réservés.', top: 'Retour en haut', thanks: 'I ni ce', thanksMeaning: 'merci, en bambara' },
}

const en: Content = {
  meta: {
    title: 'Mamadou dit Gaston TRAORÉ · Data Science, IoT & Full-Stack',
    description:
      'Data Science & IoT engineering student at SUPMTI Rabat. Sensors, data, models and web apps in production. Available for a 4–6 month final-year internship from February 2027.',
  },
  a11y: {
    skip: 'Skip to content',
    mainNav: 'Main navigation',
    langSwitch: 'Passer en français',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    toLight: 'Switch to light theme',
    toDark: 'Switch to dark theme',
  },
  loader: { line: 'initialising sensors…' },
  nav: { home: 'Home', about: 'About', journey: 'Journey', projects: 'Projects', contact: 'Contact' },
  hero: {
    eyebrow: '// Data Science · IoT · Full-Stack',
    title: 'I turn *field data* into products that run *in production*.',
    subtitle:
      'Engineering student at SUPMTI Rabat, Data Science & IoT track. I build the whole chain: sensors, data, models and deployed web apps.',
    rolesPrefix: 'Today:',
    roles: ['Data Scientist', 'Full-Stack Developer', 'IoT Engineer', 'Junior DevOps'],
    ctaProjects: 'See my projects',
    ctaContact: 'Contact me',
    availability: 'Available for a final-year internship · Feb 2027',
    terminalTitle: 'neosens@field',
    demo: 'demo · simulated data',
    visualLabel: 'Animated IoT sensor network: nodes linked like a constellation, with data pulses travelling along the links.',
    brainTitle: 'neural network',
    brainStatus: 'inference',
    brainLabel: 'Animation of a brain-shaped neural network: signals travel through the layers with each new reading.',
  },
  about: {
    eyebrow: '// 01 · About',
    title: 'From prototype to a reliable solution people use.',
    paragraphs: [
      'I am a Malian student and have lived in Morocco since 2022. I am in the final year of my Computer Engineering degree at SUPMTI Rabat, Data Science & IoT track.',
      'I chair ASEM, the Association of Malian Trainees and Students in Morocco: about 1,500 members across 16 cities.',
      'What I enjoy: taking a prototype to a reliable solution that people actually use.',
      'I am looking for a 4–6 month final-year internship (PFE) starting February 2027.',
    ],
    photoAlt: 'Portrait of Mamadou dit Gaston TRAORÉ',
    facts: [
      { k: 'Based in', v: 'Salé / Rabat, Morocco' },
      { k: 'Education', v: 'SUPMTI Rabat · 2022–2027' },
      { k: 'Community', v: 'President of ASEM' },
    ],
    cv: 'Download my CV',
  },
  journey: {
    eyebrow: '// 02 · Journey',
    title: 'Education and experience.',
    education: {
      title: 'Education',
      items: [
        {
          period: '2024 – 2027',
          title: 'Engineering degree, Computer Engineering',
          org: 'SUPMTI Rabat',
          detail: 'Data Science & IoT track',
        },
        {
          period: '2022 – 2024',
          title: 'Integrated preparatory classes',
          org: 'SUPMTI Rabat',
          detail: 'Highest honours (Très Bien) in first year',
        },
        { period: '2019 – 2020', title: 'Baccalaureate, Exact Sciences', org: 'Lycée Ibrahima Ly (Mali)' },
      ],
    },
    experience: {
      title: 'Experience',
      items: [
        {
          period: 'Apr – Jul 2026',
          title: 'T3 Shield Anti-Cheating Coordinator',
          org: 'Sensthings (UM6P)',
          detail:
            'Provincial coordinator (Guelmim-Oued Noun), then regional coordinator at the Skhirate headquarters, during the national Baccalaureate.',
        },
        {
          period: '2026',
          title: 'Freelance Full-Stack Developer',
          org: 'Clients in Mali',
          detail: 'GymCloset, Transit Caisse.',
        },
        { period: 'Aug – Nov 2023', title: 'Intern, consular section', org: 'Embassy of Mali in Morocco' },
      ],
    },
  },
  stats: {
    eyebrow: '// 03 · Key figures',
    title: 'Concrete, in production.',
    items: [
      { value: 4, suffix: '', label: 'sites in production' },
      { value: 1500, suffix: '+', label: 'members served', sub: 'ASEM / Kalan Nièta' },
      { value: 600, suffix: '+', label: 'accounts imported in one go' },
      { value: 16, suffix: '', label: 'cities covered', sub: 'ASEM network' },
    ],
  },
  projects: {
    eyebrow: '// 04 · Projects',
    title: 'Shipped products, prototypes moving forward.',
    lead: 'Screenshots are taken from my sites in production.',
    tabsLabel: 'Project categories',
    tabs: { shipped: 'Shipped', data: 'Data & IoT', academic: 'Academic', stack: 'Stack' },
    status: {
      live: 'Shipped · live',
      delivered: 'Delivered',
      prototype: 'Prototype',
      wip: 'In progress',
      academic: 'Academic',
    },
    visit: 'Visit site',
    details: 'Details',
    close: 'Close',
    stackLabel: 'Technologies',
    roleLabel: 'My role',
    noScreenshot: 'Illustration (no screenshot)',
    items: [
      {
        id: 'kalanieta',
        tab: 'shipped',
        title: 'Kalan Nièta',
        tagline: 'Platform for Malian students in Morocco',
        status: 'live',
        stack: STACK.kalanieta,
        url: 'https://kalanieta.com',
        image: { key: 'kalanieta', alt: 'Home page of kalanieta.com in production' },
        details: {
          intro:
            'Student portal in production: news, events, bulk import of 600 to 700 students from Excel, credentials sent by email.',
          points: [
            'News and events for the community.',
            'Bulk import of 600 to 700 students from an Excel file.',
            'Credentials sent automatically by email (Brevo).',
            'Docker containers, GitHub Actions CI, images on GHCR, deployed to a Contabo VPS.',
          ],
        },
      },
      {
        id: 'gymcloset',
        tab: 'shipped',
        title: 'GymCloset',
        tagline: 'Fitness e-commerce, Bamako',
        status: 'live',
        stack: STACK.gymcloset,
        url: 'https://www.thegym-closet.com',
        image: { key: 'gymcloset', alt: 'Home page of thegym-closet.com in production' },
        details: {
          intro: 'A complete online store for a client in Mali, with a WhatsApp admin bot.',
          points: [
            'Complete online store, in production for a client in Bamako.',
            'Orange Money payments.',
            'WhatsApp admin bot (Evolution API, n8n, Redis).',
            'React front end, NestJS API, PostgreSQL with Prisma, deployed with Docker behind Nginx.',
          ],
          role: 'Freelance full-stack developer.',
        },
      },
      {
        id: 'asem',
        tab: 'shipped',
        title: 'ASEM',
        tagline: 'Official website of the association',
        status: 'live',
        stack: STACK.asem,
        url: 'https://asemcentrale.com',
        image: { key: 'asemcentrale', alt: 'Home page of asemcentrale.com in production' },
        details: {
          intro: 'The association’s website (about 1,500 members): news, student guide, city forums.',
          points: ['Association news.', 'Student guide.', 'Forum for each city.', 'Deployed with Docker and Nginx on a VPS, over HTTPS.'],
        },
      },
      {
        id: 'transit',
        tab: 'shipped',
        title: 'Transit Caisse',
        tagline: 'Management software for a freight forwarder',
        status: 'delivered',
        stack: STACK.transit,
        illustration: 'transit',
        details: {
          intro:
            'Desktop app that replaces an Excel tracker: containers, invoicing, payments and cash desk, on 4 workstations over a local network.',
          points: [
            'Replaces an Excel-based tracker.',
            'Container tracking, invoicing, payments and cash desk.',
            'Runs on 4 workstations over a local network.',
          ],
          role: 'Freelance full-stack developer.',
        },
      },
      {
        id: 'neosens',
        tab: 'data',
        title: 'NeoSmartsens · NeoSens box',
        tagline: 'ESP32 soil-sensing station, from sensor to app',
        status: 'prototype',
        stack: STACK.neosens,
        illustration: 'neosens',
        details: {
          intro:
            'ESP32 soil-sensing station (7-in-1 NPK sensor over RS485, capacitive moisture probe), Django REST API, LightGBM model, Flutter app. It is my project for going back to Mali.',
          points: [
            'Sense: a 7-in-1 NPK soil sensor is wired to an ESP32 over an RS485 bus, alongside a capacitive moisture probe. The ESP32 polls the sensors and sends readings to the backend.',
            'Process and model: a Django REST API receives, stores and exposes the readings. A LightGBM model uses them to produce a prediction.',
            'Deliver: a Flutter app backed by Supabase makes the result readable for the end user.',
          ],
          role: 'I designed and built all of it: the station wiring and firmware, the backend, the model and the mobile app.',
        },
      },
      {
        id: 'ecg',
        tab: 'data',
        title: 'Cardiac arrhythmia classification',
        tagline: 'Deep learning on ECG, MIT-BIH database',
        status: 'wip',
        stack: STACK.ecg,
        illustration: 'ecg',
        details: {
          intro: 'Classifying cardiac arrhythmias from ECG signals with deep learning in PyTorch, on the MIT-BIH database.',
          points: ['Data: MIT-BIH database.', 'Deep learning model in PyTorch.', 'Work in progress.'],
        },
      },
      {
        id: 'etl',
        tab: 'data',
        title: 'ETL pipeline',
        tagline: 'Scraping, cleaning with pandas, Streamlit app',
        status: 'prototype',
        stack: STACK.etl,
        illustration: 'etl',
        details: {
          intro: 'A complete chain: data collected by scraping, cleaned with pandas, presented in a Streamlit app.',
          points: ['Extract: scraping.', 'Transform: cleaning with pandas.', 'Present: Streamlit app.'],
        },
      },
      {
        id: 'odometry',
        tab: 'academic',
        title: 'Monocular visual odometry',
        tagline: 'Camera trajectory estimation on TUM RGB-D sequences',
        status: 'academic',
        stack: STACK.odometry,
        illustration: 'odometry',
        details: {
          intro: 'Monocular visual odometry in MATLAB, tested on the TUM RGB-D sequences.',
          points: ['Implemented in MATLAB.', 'Evaluated on the TUM RGB-D sequences.'],
          role: 'Pair project.',
        },
      },
      {
        id: 'asem-platform',
        tab: 'academic',
        title: 'ASEM web platform',
        tagline: 'Angular and Spring Boot web application',
        status: 'academic',
        stack: STACK.asemAcademic,
        illustration: 'webapp',
        details: {
          intro: 'Web platform for the association of Malian students in Morocco: Angular front end, Spring Boot API, PostgreSQL database.',
          points: ['Angular front end.', 'Spring Boot API.', 'PostgreSQL database.', 'Presented to the Embassy of Mali.'],
          role: 'Team project.',
        },
      },
    ],
    stack: STACK_FAMILIES({
      data: 'Data & AI',
      web: 'Web',
      db: 'Databases',
      devops: 'DevOps',
      iot: 'IoT',
      auto: 'Automation',
    }),
  },
  contact: {
    eyebrow: '// 05 · Contact',
    title: 'Let’s talk about your internship.',
    body: 'I am available for a 4–6 month final-year internship from February 2027. The easiest way is to write to me.',
    name: 'Name',
    email: 'Email',
    message: 'Message',
    send: 'Send',
    sending: 'Sending…',
    success: 'Message sent. Thank you, I will get back to you as soon as I can.',
    error: 'Sending failed. Please try again, or email me directly.',
    notConfigured: 'The form is not connected yet. Please email me directly.',
    copy: 'Copy email',
    copied: 'Copied ✓',
    location: 'Based in Salé / Rabat, Morocco',
    or: 'or directly',
  },
  footer: { rights: 'All rights reserved.', top: 'Back to top', thanks: 'I ni ce', thanksMeaning: 'thank you, in Bambara' },
}

export const content: Record<Lang, Content> = { fr, en }
