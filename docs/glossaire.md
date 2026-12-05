# Glossaire du projet

| Terme | Définition de travail |
|---|---|
| Document source | PDF sélectionné par l'utilisateur lors de l'import. |
| Copie gérée | Copie locale du PDF contrôlée par l'application et utilisée après l'import. |
| Bibliothèque | Ensemble local des copies gérées et de leurs index ; elle est configurable par l'utilisateur. |
| Import atomique | Import dont les fichiers intermédiaires restent invisibles jusqu'à la réussite complète et sont nettoyés après un échec ou une annulation. |
| Indexation active | Unique import en cours d'exécution dans la v1 ; il peut être annulé par l'utilisateur. |
| Session de document | Espace local de questionnement associé à un seul document ouvert en v1. |
| Historique de session | Questions et résultats conservés localement pour une session de document ; il est supprimé avec cette session lorsque l'utilisateur le confirme. |
| Document indexé | Représentation persistante d'une copie gérée, identifiée par `document_id`. |
| Page | Page PDF numérotée à partir de 1, avec texte extrait, indicateur de pauvreté textuelle et aperçu rendable. |
| Passage / chunk | Fragment indexable de texte, relié à une ou plusieurs pages. |
| Recouvrement lexical minimal | Présence, après normalisation, d'au moins un terme significatif de la question dans le document ; il distingue l'absence de sujet du résultat faible. |
| Recherche | Classement local de passages pertinents pour une question, limité au document ouvert en v1. |
| Recherche lexicale | Recherche fondée sur les termes du texte et de la question, réalisée par BM25/FTS5 en v1. |
| Recherche sémantique | Recherche fondée sur la proximité de sens, qui nécessite une couche d'embeddings distincte et n'est pas acquise en v1. |
| Source vérifiable | Passage retrouvé accompagné au minimum de son numéro de page et d'un moyen d'afficher la page. |
| Aperçu principal | Grande image affichée pour la source actuellement sélectionnée ; elle montre d'abord la meilleure source. |
| Vignette | Aperçu JPEG de petite taille généré pour chaque page après indexation. |
| Cache d'aperçus | Ensemble borné des pages rendues en grand format récemment consultées. |
| Réponse | Synthèse optionnelle fondée exclusivement sur les sources retrouvées. |
| Incertitude | État affiché lorsque les sources ne soutiennent pas assez une réponse fiable. |
| Résultats incertains | Les meilleurs passages sont montrés car un lien lexical minimal existe, mais leur pertinence n'atteint pas le seuil de confiance. |
| Succès partiel (comparaison) | Une seule des deux pages nécessaires à une comparaison apparaît dans le top 3. |
| À réindexer | État non bloquant indiquant qu'un document utilise un ancien moteur d'indexation. |
| Indisponible | État d'un document dont la copie gérée ou la racine de bibliothèque n'est momentanément pas accessible, sans suppression de son entrée. |
| Page pauvre | Page dont l'extraction de texte est insuffisante ou dégradée ; l'aperçu visuel devient prioritaire. |
| Indexé (partiel) | Document dont les pages exploitables sont indexées, mais pour lequel une ou plusieurs pages ont échoué à l'extraction ou au rendu. |
| Document non recherchable | Document dont le texte extrait est insuffisant à l'échelle du document ; ses aperçus restent consultables, mais la recherche est désactivée en v1. |
