## PlaceSwap 🚗📍

Prototype d'application d'échange/repérage de places de stationnement construit avec Expo + Expo Router.

### Fonctionnalités implémentées

- Authentification locale (inscription / connexion) avec hash SHA-256 (expo-crypto)
- Onboarding en 4 étapes (catégorie, marque, modèle, couleur)
- Carte (react-native-maps) affichant :
  - Votre position (après permission localisation)
  - Utilisateurs fictifs dans un rayon configuré (anneau de couleur selon statut)
  - Cercle de rayon (km) ajustable
- Statuts utilisateurs :
  - idle (neutre)
  - searching (je cherche une place)
  - leaving (je quitte ma place)
- Changement de statut via boutons flottants
- Fiche rapide d'un autre utilisateur en tapant son marker
- Messagerie locale in-memory (conversations et envois persistés via AsyncStorage)
- Persistance : utilisateur, véhicule, statut, rayon, conversations

### Stack

| Domaine      | Choix                                     |
| ------------ | ----------------------------------------- |
| Navigation   | Expo Router (file-based)                  |
| Carte        | react-native-maps                         |
| Localisation | expo-location                             |
| Stockage     | @react-native-async-storage/async-storage |
| Hash         | expo-crypto                               |
| UI           | React Native core + styles simples        |

### Démarrage

```bash
npm install
npx expo start
```

Scanner le QR code dans Expo Go (ou lancer iOS / Android / Web).

### Parcours utilisateur

1. Inscription (username + mot de passe, email/tel optionnels)
2. Onboarding véhicule (4 écrans)
3. Arrive sur l'onglet Carte
4. Ajuste rayon si besoin (+ / - en haut à droite)
5. Change statut (Je cherche / Je pars / Reset)
6. Ouvre un marker pour voir un profil
7. Lance une conversation depuis l'onglet Messages (actuellement uniquement via liste après création d'un premier message depuis code – extension future : bouton sur fiche profil)

### Architecture des dossiers

```
app/
   (auth)/        écrans sign-in / sign-up
   onboarding/    flow véhicule
   (tabs)/        onglets carte, messages, etc.
stores/          contexte utilisateur + conversations
types/           types de données (User, Vehicle, etc.)
```

### Améliorations futures (proposition)

- Backend temps réel (ex: Supabase / Firebase) pour vraies positions utilisateurs
- Matching intelligent (notification quand quelqu'un leaving proche d'un searching)
- Système de réputation / confirmations d'échange
- Sockets pour états live
- Upload photo véhicule / avatar
- Sécurité : salage + dérivation de clé (PBKDF2/Argon2) côté serveur
- Filtrage par catégorie de véhicule
- Push notifications (expo-notifications)

### Notes techniques

- Distance filtrage : approximation rapide (conversion lat ~111km, lng ~85km) — à remplacer par haversine côté backend.
- Données fictives générées dans `stores/user-store.tsx` pour démo.

### Maintenance

Vérifier types :

```bash
npx tsc --noEmit
```

Linter :

```bash
npm run lint
```

### Licence

Prototype interne. Ajouter une licence si distribution publique.
