# VoltConnect — version 4 SEO
Site vitrine React 19 + Tailwind CSS 4 + Vite. Quatre pages principales distinctes (Accueil, À Propos, Services, Contact), deux langues et deux thèmes, plus mentions légales et politique de confidentialité à compléter. Aucun avis ni note Google. Design incurvé, palette bleu/vert, sections mieux équilibrées, largeur commune centrée, grilles adaptatives et menu mobile.

## V4 : SEO uniquement
Le design, les pages et les textes visibles de la V3 sont conservés. Le fichier [SEO.md](SEO.md) détaille les mots-clés cibles, les vérifications, la migration et les actions Google. Exécuter `npm run test:seo` puis `npm run build` ; le build déclenche aussi un contrôle des fichiers HTML générés.

## Démarrage (Node.js 22 recommandé)
```bash
npm install
npm run dev
```
Ouvrir http://localhost:5173. Le français est à `/` et l’anglais à `/en/`. Le choix de thème est mémorisé localement. Les liens de langue mènent à la page équivalente.

## Formulaire de contact
1. Créer une clé sur https://web3forms.com/ avec `voltconnect.contact@gmail.com` et vérifier l’adresse.
2. Copier `.env.example` vers `.env` et renseigner `VITE_WEB3FORMS_ACCESS_KEY` (clé publique de formulaire, pas de mot de passe).
3. Redémarrer Vite et tester avec un message réel. Sans clé, le formulaire explique qu’il n’est pas activé ; le téléphone et le lien mail restent utilisables. Le formulaire comprend validation native, champ piège antispam, consentement et états d’envoi. Le champ email permet de répondre au demandeur. Vérifier les conditions du prestataire, la protection antispam et le traitement des données avant publication.

## Build et hébergement Cloudflare Pages
```bash
npm run build
npm run preview
```
La compilation Vite suivie du pré-rendu produit les 12 pages HTML (6 par langue) dans `dist`, les fichiers robots.txt et sitemap.xml, des balises canonical/hreflang, Open Graph, et des données structurées Electrician. Les pages légales provisoires sont noindex jusqu’à leur finalisation. Les URL françaises d’origine sont conservées. Configurer Cloudflare Pages : commande `npm run build`, répertoire de sortie `dist`, variable d'environnement de build `VITE_WEB3FORMS_ACCESS_KEY`. Utiliser un domaine de test avant de rattacher `www.voltconnect.fr` et vérifier les DNS, le HTTPS et les éventuelles entrées MX pour les mails. Ne résilier aucun contrat IONOS avant la migration validée.

## Modifier le site
- `src/content.js` : textes FR/EN, coordonnées, routes, métadonnées.
- `src/App.jsx` : composants et pages.
- `src/styles.css` : palette, formes, espacements et responsive ; classes utilitaires Tailwind dans les composants.
- `public/images` : images illustratives extraites des maquettes approuvées, à remplacer par des photos réelles ou sous licence. Le symbole du logo est repris de l’image fournie, le mot-symbole est bleu et vert en CSS.

## Avant publication
- Confirmer les prestations, l’adresse, la zone d’intervention et la mention de dix ans d’expérience. Le chiffre de satisfaction et le chiffre absolu de conformité ont été retirés ; le texte de conformité est conservé.
- Compléter mentions légales, politique de confidentialité, durée de conservation, droits et sous-traitants. Ne pas publier les pages provisoires en l’état.
- Tester Web3Forms, les liens, l'affichage mobile, Lighthouse et Search Console. Aucun score SEO ni classement garanti.
- Le registre npm était inaccessible dans l’environnement de création : le build Vite de production doit être exécuté localement ou sur Cloudflare.
