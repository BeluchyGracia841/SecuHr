# Interfaces liées au menu “Inventaire”

En activant le menu “Inventaire”, quatre sous-menus se déplient à l’écran : `Nouveau`, `Liste`, `Rapport`.

---

## Fig. 89 – Nouveau

**Note**

L’écran correspondant s’affiche lorsque l'utilisateur appuie sur le sous-menu `Nouveau`. Il sert à saisir soit une réception, une sortie de stock, un nouvel état de stock ou une réassignation.

Cet écran ne correspond à aucune table tant que les champs `Gestion` et `Catégorie` ne sont pas remplis.

- **Date :** Permet de saisir la date du mouvement de stock.
- **Gestion :** Trois (3) valeurs optionnelles : `Réception`, `Réassignation`, `Sortie`, `Statut`.
- **Catégorie :** Cinq (5) valeurs optionnelles : `Arme à feu`, `Munition`, `Équipement`, `Véhicule`, `Autres matériels`.
- **Bouton “Sortie” :** Ferme l’écran et revient au menu principal à tout moment.

---

## Fig. 90 – Nouvel arme

**Note**

Cet écran s’affiche lorsque `Gestion` = `Réception` et `Catégorie` = `Arme à feu`.

À l’ouverture, le bouton `Nouveau` est inactif.

Écrans liés aux tables : `stock_entry`, `weapon`, `status_log`, `stock_log`.

Champs mappés :

- **Date :** `[stock_entry].(ste_date)`, `[status_log].(sl_date)`, `[stock_log].(stk_date)`
- **Gestion :** Champ de pilotage (pas de colonne correspondante en DB)
- **Catégorie :** `[stock_entry].(ste_category)`, `[status_log].(sl_category)`, `[stock_log].(stk_category)`
- **Marque :** `[weapon].(wp_mark)`
- **Modèle :** `[weapon].(wp_model)`
- **Calibre :** `[weapon].(wp_caliber)`
- **No. Série :** `[weapon].(wp_serie)`, `[stock_entry].(wp_serie)`, `[status_log].(eq_serie)`, `[stock_log].(eq_serie)`
- **Type :** `[weapon].(wp_type)` — valeurs : `Pistolet`, `Revolver`, `Fusil de chasse`, `Fusil d’assaut`, `Fusil de précision`.
- **Condition :** `[stock_entry].(ste_condition)`, `[weapon].(wp_condition)`, `[stock_log].(sl_condition)` — valeurs : `Bon`, `Acceptable`, `Excellent`, `Endommagé`.
- **Quantité :** `[stock_entry].(ste_qty)`, `[stock_log].(stk_in)` — valeur initiale à l’ouverture : `1`.

Comportement :

- `Sauvegarde` : valide et enregistre les données; en cas d’erreur, le champ est encadré en rouge et un message `Champ vide ou saisie invalide` est affiché.
- En cas de succès :
  - `[stock_entry].(ste_status)`, `[weapon].(wp_status)`, `[stock_log].(sl_status)` défini(e)s à `En stock`.
  - La valeur saisie dans **No. Série** est convertie en chaîne et affectée à `[stock_log].(sl_serie)`.
  - Concaténation `Marque + " " + Modèle + " " + Calibre` affectée à `[stock_entry].(ste_name)`, `[status_log].(sl_description)`, `[stock_log].(stk_description)`.
- Après validation, les données restent à l’écran et le bouton `Nouveau` devient actif.
- `Nouveau` : vide le formulaire tout en conservant les dernières valeurs sauvegardées pour `Date`, `Gestion`, `Catégorie`.
- `Abandonne` et `Sortie` : ferment l’écran sans sauvegarder.

---

## Fig. 91 – Nouvelle munition

**Note**

Cet écran s’affiche lorsque `Gestion` = `Réception` et `Catégorie` = `Munition`.

À l’ouverture, le bouton `Nouveau` est inactif.

Écrans liés aux tables : `stock_entry`, `munition`, `status_log`, `stock_log`.

Champs mappés :

- **Date :** `[stock_entry].(ste_date)`, `[status_log].(sl_date)`, `[stock_log].(stk_date)`
- **Gestion :** Champ de pilotage (pas de colonne correspondante en DB)
- **Catégorie :** `[stock_entry].(ste_category)`, `[status_log].(sl_category)`, `[stock_log].(stk_category)`
- **Calibre :** `[munition].(mnt_caliber)`
- **Emballage :** `[munition].(mnt_condition)`
- **Condition :** `[stock_entry].(ste_condition)`, `[munition].(mnt_condition)`, `[stock_log].(sl_condition)` — valeurs : `Bon`, `Acceptable`, `Excellent`, `Endommagé`.
- **Quantité :** `[stock_entry].(ste_qty)`, `[stock_log].(stk_in)` — valeur initiale à l’ouverture : `0`.

Comportement :

- `Sauvegarde` : même logique de validation et d’erreur que précédemment.
- En cas de succès :
  - `[stock_entry].(ste_status)`, `[munition].(mnt_status)`, `[stock_log].(sl_status)` définis à `En stock`.
  - Concaténation `"Cartouche" + " " + Calibre` affectée à `[stock_entry].(ste_name)`, `[status_log].(sl_description)`, `[stock_log].(stk_description)`.
- Après validation, les données restent à l’écran et le bouton `Nouveau` devient actif.
- `Nouveau` : vide le formulaire tout en conservant `Date`, `Gestion`, `Catégorie`.
- `Abandonne` et `Sortie` : ferment l’écran sans sauvegarder.

---

## Fig. 92 – Nouvel équipement

**Note**

Cet écran s’affiche lorsque `Gestion` = `Réception` et `Catégorie` = `Équipement`.

À l’ouverture, le bouton `Nouveau` est inactif.

Écrans liés aux tables : `stock_entry`, `equipment`, `status_log`, `stock_log`.

Champs mappés :

- **Date :** `[stock_entry].(ste_date)`, `[status_log].(sl_date)`, `[stock_log].(stk_date)`
- **Gestion :** Champ de pilotage (pas de colonne correspondante en DB)
- **Catégorie :** `[stock_entry].(ste_category)`, `[status_log].(sl_category)`, `[stock_log].(stk_category)`
- **Marque :** `[equipment].(eq_mark)`
- **Modèle :** `[equipment].(eq_model)`
- **Référence :** `[equipment].(eq_reference)` — facultative (identifiant administratif)
- **No. Série :** `[equipment].(eq_serie)`, `[stock_entry].(eq_serie)`, `[status_log].(eq_serie)`, `[stock_log].(eq_serie)`
- **Type :** `[equipment].(eq_type)` — valeurs : `Antenne`, `Imprimante`, `Laptop`, `Ordinateur de bureau`, `Radio`, `Routeur`, `Téléphone`.
- **Condition :** `[stock_entry].(ste_condition)`, `[equipment].(eq_condition)`, `[stock_log].(sl_condition)` — valeurs : `Bon`, `Acceptable`, `Excellent`, `Endommagé`.
- **Quantité :** `[stock_entry].(ste_qty)`, `[stock_log].(stk_in)` — valeur initiale à l’ouverture : `1`.

Comportement :

- `Sauvegarde` : même logique de validation et d’enregistrement.
- En cas de succès :
  - `[stock_entry].(ste_status)`, `[equipment].(eq_status)`, `[stock_log].(sl_status)` définis à `En stock`.
  - La valeur saisie dans **No. Série** est convertie en chaîne pour `[stock_log].(sl_serie)`.
  - Concaténation `Type + " " + Marque + " " + Modèle` affectée à `[stock_entry].(ste_name)`, `[status_log].(sl_description)`, `[stock_log].(stk_description)`.
- Après validation, les données restent à l’écran et le bouton `Nouveau` devient actif.
- `Nouveau` : vide le formulaire tout en conservant `Date`, `Gestion`, `Catégorie`.
- `Abandonne` et `Sortie` : ferment l’écran sans sauvegarder.

---

**Fin de la spécification fournie.**
