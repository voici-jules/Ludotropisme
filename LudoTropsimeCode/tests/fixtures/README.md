# Fichier de test invalide : `creatures-invalide.json`

Ce fichier déclenche volontairement chacune des 10 règles de validation (section 9 de la spec).

| Règle | Id concerné | Erreur volontaire |
|-------|-------------|-------------------|
| 1. `racine` existe dans `creatures` | `racine: "inexistant"` | La racine pointe vers un id qui n'existe pas dans `creatures`. |
| 2. Destinations valides ou `null` | `poisson` → `fantome` | Un choix de `poisson` pointe vers `fantome`, id absent de `creatures`. |
| 3. Accessibilité depuis la racine | `orphan` | `orphan` n'est la destination d'aucun choix : inatteignable depuis `poisson`. |
| 4. Un seul parent par créature | `coelacanthe` | `coelacanthe` est destination de deux choix : `poisson` (choix 2) et `tiktaalik` (choix 2). |
| 5. Pas de cycle | `cycle_a` ↔ `cycle_b` | `cycle_a` pointe vers `cycle_b` qui pointe vers `cycle_a` (boucle de longueur 2). |
| 6. Noms uniques | `poisson` et `coelacanthe` | Les deux portent le même `nom` : `"Poisson ancestral"`. |
| 7. Images existantes et uniques | `poisson` et `coelacanthe` | Tous deux utilisent `img/poisson.png` (image partagée). `orphan` référence `img/orphan.png` (fichier inexistant). |
| 8. Nombre de choix correct | `deux_choix` | Créature non-finale avec seulement 2 choix (doit en avoir exactement 3). `cycle_a` et `cycle_b` ont 1 choix chacun. `ikthyostega` a 1 choix mais devrait être une fin de branche (`choix: []`). |
| 9. Champs obligatoires non vides | `champ_vide` | `nom` est une chaîne vide. `echec_sans_texte` a un choix avec `destination: null` mais pas de `texteEchec`. |
| 10. Cohérence `periodeNom` / `periodeDate` | `periode_incoherente` | Même `periodeNom` ("Dévonien") que `poisson` et `tiktaalik`, mais `periodeDate` différente (`"999 - 999 millions d'années"` au lieu de `"419 - 359 millions d'années"`). |

Note : le JSON ne contient pas de commentaires ; toute explication reste dans ce README.