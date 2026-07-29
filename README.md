# EVJF KYKY — All Aboard for Love

Site événementiel privé pour l’EVJF de KYKY, prévu le dimanche 18 octobre 2026. L’expérience rassemble les informations pratiques, le programme de la croisière, le dress code, les inspirations visuelles, les confirmations de présence et un livre d’or numérique.

## Technologies

- TanStack Start et React 19
- TypeScript et Tailwind CSS 4
- Netlify Database avec Drizzle ORM
- Fonctions serveur TanStack déployées sur Netlify
- Zod pour la validation des formulaires
- Lucide React pour les icônes

## Développement local

```bash
pnpm install
netlify dev --port 8889
```

Le site est alors disponible sur `http://localhost:8889`. Netlify Database est provisionnée automatiquement lors de la première connexion. Les migrations stockées dans `netlify/database/migrations/` sont appliquées par la plateforme.

## Personnalisation avant l’événement

Les valeurs encore en attente se trouvent directement dans `src/routes/index.tsx` :

- adresse exacte de la marina ;
- montant de la participation ;
- date limite de règlement ;
- lien Google Maps définitif ;
- vidéo de félicitations à intégrer dans la section surprise.

La date de référence du compte à rebours et du déverrouillage automatique est le `18 octobre 2026 à 08:00`, interprétée dans l’heure locale du navigateur tant que le lieu définitif n’est pas renseigné.

## Données persistantes

Le schéma `db/schema.ts` contient deux tables :

- `attendees` pour les confirmations de présence et le mode de paiement choisi ;
- `guestbook_messages` pour les mots laissés à KYKY.

Les e-mails ne sont jamais affichés publiquement. Seuls les prénoms des participantes confirmées apparaissent sur la page.
