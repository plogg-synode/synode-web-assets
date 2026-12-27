/* Synode homepage demo data. The UT-4 name, part numbers, documents and figures are fictional. [en, fr] pairs. */
(function (G) {
  'use strict';
  var D = {};
  D.ui = {
    pn: ['Part number', 'Numéro de pièce'], rev: ['Revision', 'Révision'], material: ['Material', 'Matériau'], linked: ['Linked content', 'Contenu lié'],
    items: ['items', 'éléments'], fromCad: ['From CAD', 'Issu de la CAO'], pick: ['Select a part in either window. The structure is the same in CAD and in Synode.', 'Sélectionnez une pièce dans l’une ou l’autre fenêtre. La structure est la même dans la CAO et dans Synode.'],
    sources: ['Sources', 'Sources'], physical: ['Physical product', 'Produit physique'], digital: ['Digital product', 'Produit numérique'],
    compare: ['Compare physical and digital', 'Comparer le physique et le numérique'], fallback: ['3D preview is not available on this device.', 'L’aperçu 3D n’est pas disponible sur cet appareil.']
  };
  D.product = { name: 'UT-4', full: ['UT-4 utility vehicle', 'Véhicule utilitaire UT-4'], parts: '1,240' };
  /* id: [name, part number, revision, material, linked content count] */
  D.parts = {
    body: [['Body panels and floor', 'Carrosserie et plancher'], 'BD-410', 'C', ['Polymer, steel', 'Polymère, acier'], 8],
    hood: [['Hood', 'Capot'], 'HD-120', 'B', ['Polymer', 'Polymère'], 3],
    front: [['Front bumper and lamps', 'Pare-chocs avant et phares'], 'FB-200', 'B', ['Steel, LED', 'Acier, DEL'], 12],
    cage: [['Roll cage (ROPS)', 'Arceau de sécurité'], 'RC-300', 'B', ['Tubular steel', 'Acier tubulaire'], 9],
    bed: [['Cargo box and tail lamps', 'Benne et feux arrière'], 'CB-700', 'A', ['Steel, polymer', 'Acier, polymère'], 6],
    frame: [['Chassis frame', 'Châssis'], 'CH-100', 'C', ['Steel', 'Acier'], 5],
    wheels: [['Wheels and tires', 'Roues et pneus'], 'WT-27', 'B', ['Aluminum, rubber', 'Aluminium, caoutchouc'], 7],
    brakes: [['Brake system', 'Système de freinage'], 'BR-350', 'A', ['Cast iron, steel', 'Fonte, acier'], 5],
    susp: [['Suspension', 'Suspension'], 'SU-510', 'B', ['Steel, forged aluminum', 'Acier, aluminium forgé'], 7],
    interior: [['Seats and controls', 'Sièges et commandes'], 'IN-600', 'C', ['Polymer, textile', 'Polymère, textile'], 6],
    engine: [['Engine and exhaust', 'Moteur et échappement'], 'EN-450', 'B', ['Aluminum, steel', 'Aluminium, acier'], 11]
  };
  D.alias = {};
  /* outer parts that turn see-through to show the engine layer */
  D.shell = ['body', 'hood', 'front', 'cage', 'bed', 'interior'];
  /* inner layers: selecting one turns the shell see-through */
  D.inner = ['engine', 'frame'];

  D.better = { scrapRot: [-7, 4, -3, 8, -5, 6, -9, 3] };

  D.ai = {
    typing: ['Prepare this product for manufacturing, operator training and service.', 'Prépare ce produit pour la fabrication, la formation des opérateurs et le service.'],
    run: ['Run', 'Lancer'], again: ['Run again', 'Relancer'], generate: ['Draft the selected tasks', 'Rédiger les tâches choisies'],
    status: { draft: ['Draft ready', 'Brouillon prêt'], approved: ['Approved', 'Approuvé'], writing: ['Drafting…', 'Rédaction…'], skipped: ['Not selected', 'Non retenue'] },
    approve: ['Approve', 'Approuver'], approveAll: ['Approve all drafts', 'Approuver tous les brouillons'], edit: ['Open draft', 'Ouvrir le brouillon'],
    done: ['Approved drafts are published to revision B. Nothing ships without a review.', 'Les brouillons approuvés sont publiés dans la révision B. Rien n’est publié sans révision.'],
    pickFirst: ['Keep at least one task.', 'Gardez au moins une tâche.'],
    tasks: {
      assembly: { parts: ['frame', 'engine', 'body', 'cage', 'bed', 'wheels', 'interior'], out: ['Assembly instructions, 16 steps', 'Instructions d’assemblage, 16 étapes'] },
      training: { parts: ['interior', 'cage', 'brakes', 'wheels'], out: ['Operator lesson, 6 checks', 'Leçon opérateur, 6 vérifications'] },
      parts: { parts: ['engine', 'brakes', 'wheels', 'susp'], out: ['Wear parts list, 11 items', 'Liste de pièces d’usure, 11 éléments'] },
      trouble: { parts: ['engine'], out: ['Article: engine loses power under load', 'Article : le moteur perd de la puissance en charge'] }
    }
  };

  D.studio = {
    steps: [
      [['Tilt the cargo box', 'Basculer la benne'], ['Park on level ground, switch off the engine and tilt the cargo box until the prop rod locks.', 'Stationner sur un sol plat, couper le moteur et basculer la benne jusqu’au verrouillage de la béquille.'], ['bed'], 0.55],
      [['Open the engine access', 'Ouvrir l’accès moteur'], ['Remove the four bolts on the engine cover under the box.', 'Retirer les quatre boulons du couvercle moteur sous la benne.'], ['engine', 'bed'], 0.55],
      [['Remove the air filter', 'Retirer le filtre à air'], ['Release the two airbox clips and lift the AF-12 element straight out.', 'Libérer les deux attaches du boîtier et sortir l’élément AF-12 bien droit.'], ['engine'], 0.3],
      [['Inspect the housing', 'Inspecter le boîtier'], ['Look for dust past the seal. Wipe the housing with a dry cloth, never compressed air.', 'Chercher de la poussière au-delà du joint. Essuyer le boîtier avec un chiffon sec, jamais à l’air comprimé.'], ['engine'], 0.3],
      [['Fit the new element', 'Poser l’élément neuf'], ['Seat the new AF-12 evenly and close both clips.', 'Poser l’AF-12 neuf bien à plat et refermer les deux attaches.'], ['engine'], 0.3],
      [['Close and log it', 'Refermer et consigner'], ['Refit the cover, torque the bolts to 10 N·m, lower the box and record the engine hours.', 'Remonter le couvercle, serrer les boulons à 10 N·m, abaisser la benne et noter les heures moteur.'], ['bed', 'engine'], 0]
    ],
    stepOf: ['Step {i} of {n}', 'Étape {i} sur {n}'], prev: ['Previous', 'Précédente'], next: ['Next step', 'Étape suivante'], restart: ['Start again', 'Recommencer'],
    article: { t: ['Engine loses power under load', 'Le moteur perd de la puissance en charge'], p: ['Usually a clogged air filter or a loose intake clamp. Check the AF-12 filter first, then torque the intake clamp to 4 N·m.', 'Le plus souvent un filtre à air colmaté ou un collier d’admission desserré. Vérifiez d’abord le filtre AF-12, puis serrez le collier à 4 N·m.'], parts: ['engine'] },
    q: ['What torque for the wheel nuts?', 'Quel couple pour les écrous de roue ?'], a: ['110 N·m, in a star pattern. Re-check after the first 10 hours.', '110 N·m, en étoile. Revérifier après les 10 premières heures.'], src: ['Service manual UT-4, section 4.3', 'Manuel de service UT-4, section 4.3'],
    ask: ['Ask', 'Demander'], askPart: 'wheels',
    viewer: { explode: ['Explode', 'Vue éclatée'], assemble: ['Assemble', 'Assembler'], drawing: ['Drawing style', 'Style dessin'], shaded: ['Shaded', 'Ombré'], share: ['Copy share link', 'Copier le lien de partage'], copied: ['Link copied', 'Lien copié'], hint: ['Drag to rotate. Click a part to select it.', 'Faites glisser pour faire pivoter. Cliquez sur une pièce pour la sélectionner.'] },
    cust: [
      ['bed', ['Rear', 'Arrière'], [['Cargo box', 'Benne'], ['Bare chassis', 'Châssis nu']]],
      ['cage', ['Roll cage', 'Arceau'], [['Fitted', 'Installé'], ['Removed for shipping', 'Retiré pour l’expédition']]]
    ],
    custNote: ['The configuration updates its parts list and guides automatically.', 'La configuration met à jour sa liste de pièces et ses guides automatiquement.'],
    custShare: ['Share this configuration', 'Partager cette configuration'],
    more: [
      [['Parts catalog', 'Catalogue de pièces'], ['front', 'wheels', 'engine']],
      [['Inspection checklists', 'Listes d’inspection'], ['susp', 'brakes', 'wheels']],
      [['Troubleshooting assistant', 'Assistant de dépannage'], ['engine']],
      [['Your own app, through the API', 'Votre propre application, via l’API'], ['body']]
    ]
  };

  D.flows = {
    detail: [
      ['Trigger: a new revision of the front bumper is released in CAD.', 'Déclencheur : une nouvelle révision du pare-chocs avant est publiée dans la CAO.'],
      ['AI analysis: 12 content items reference the front bumper. 3 guides need new steps.', 'Analyse IA : 12 contenus font référence au pare-chocs avant. 3 guides ont besoin de nouvelles étapes.'],
      ['Instruction update: drafts are prepared in your format and linked to revision C.', 'Mise à jour des instructions : les brouillons sont préparés dans votre format et liés à la révision C.'],
      ['Human approval: the assigned engineer reviews every change before it moves on.', 'Approbation humaine : l’ingénieur responsable révise chaque changement avant la suite.'],
      ['Distribution: stations, dealers and connected apps receive the approved version.', 'Diffusion : les postes, les concessionnaires et les applications connectées reçoivent la version approuvée.']
    ],
    run: ['Run the flow', 'Lancer le flux'], running: ['Running…', 'En cours…'], waiting: ['Waiting for approval', 'En attente d’approbation'], approve: ['Approve and continue', 'Approuver et continuer'],
    done: ['Done. Revision C is live for every team, and the old version is kept in history. Preview of a coming capability.', 'Terminé. La révision C est en ligne pour toutes les équipes, et l’ancienne version reste dans l’historique. Aperçu d’une fonction à venir.'],
    devShow: ['How it connects to your systems', 'Comment le tout se connecte à vos systèmes'], devHide: ['Hide the details', 'Masquer les détails']
  };

  D.source = {
    part: 'front',
    sim: ['Simulate an engineering change', 'Simuler un changement d’ingénierie'], back: ['Show revision B', 'Revenir à la révision B'],
    relB: ['Revision B, released', 'Révision B, diffusée'], wait: ['Revision C, waiting for approval', 'Révision C, en attente d’approbation'], relC: ['Revision C, released', 'Révision C, diffusée'],
    tagB: 'FB-200', tagC: 'FB-210'
  };

  /* Build on Synode: what an app or an agent gets back (illustrative, endpoint and tool names are examples) */
  D.platform = {
    agent: {
      lines: [
        ['who', ['Technician', 'Technicien'], ['UT-4, serial 0418, loses power under load. What do I check?', 'UT-4, série 0418, perd de la puissance en charge. Que dois-je vérifier ?']],
        ['call', 'agent → synode', 'find_procedure(product: "UT-4", serial: "0418", symptom: "power loss under load")'],
        ['ret', 'synode → agent', ['Article KB-112, revision C, approved by service engineering. Part: EN-450 engine, AF-12 air filter.', 'Article KB-112, révision C, approuvé par l’ingénierie service. Pièce : moteur EN-450, filtre à air AF-12.']],
        ['who', ['Agent', 'Agent'], ['Check the AF-12 air filter first (KB-112, rev C). If it is clean, torque the intake clamp to 4 N·m.', 'Vérifiez d’abord le filtre à air AF-12 (KB-112, rév. C). S’il est propre, serrez le collier d’admission à 4 N·m.']]
      ],
      part: 'engine'
    },
    api: {
      code: [
        'GET /v1/products/ut-4/parts/EN-450?rev=current',
        '',
        '{',
        '  "part": "EN-450",',
        '  "revision": "B",',
        '  "status": "released",',
        '  "content": [',
        '    { "procedure": "Replace the air filter" },',
        '    { "article": "Engine loses power under load" }',
        '  ]',
        '}',
        '',
        'webhook: revision.released { "part": "FB-210" }'
      ],
      part: 'engine'
    },
    embed: {
      code: [
        '<synode-viewer',
        '  product="ut-4"',
        '  part="EN-450"',
        '  guide="replace-air-filter">',
        '</synode-viewer>'
      ],
      note: ['Shows the current revision, in your dealer portal or in an app your team generated with AI.', 'Affiche la révision en vigueur, dans votre portail concessionnaire ou dans une application générée par votre équipe avec l’IA.'],
      part: 'engine'
    }
  };

  D.knowledge = {
    workstation: { dev: 'monitor', ui: [['Station 3', 'Poste 3'], ['Step 7 of 16', 'Étape 7 sur 16'], ['Mount the front bumper. Torque the bracket bolts to 60 N·m.', 'Monter le pare-chocs avant. Serrer les boulons de support à 60 N·m.']], parts: ['front'] },
    maintenance: { dev: 'tablet', ui: [['100-hour service', 'Entretien des 100 heures'], ['Air filter', 'Filtre à air'], ['Replace the AF-12 element, then log the engine hours.', 'Remplacer l’élément AF-12, puis noter les heures moteur.']], parts: ['engine'] },
    training: { dev: 'monitor', ui: [['Lesson 2 of 4', 'Leçon 2 sur 4'], ['Pre-shift inspection', 'Inspection avant le quart'], ['Click the brakes to continue.', 'Cliquez sur les freins pour continuer.']], parts: ['brakes'] },
    portal: { dev: 'browser', ui: [['support.yourbrand.com', 'support.votremarque.com'], ['UT-4, serial ending 0418', 'UT-4, série se terminant par 0418'], ['Manuals, spare parts and service history for this vehicle.', 'Manuels, pièces et historique d’entretien pour ce véhicule.']], parts: ['bed', 'wheels'] },
    apps: { dev: 'browser', ui: [['yourbrand.com/ut-4', 'votremarque.com/ut-4'], ['Embedded viewer', 'Visionneuse intégrée'], ['<synode-viewer product="ut-4"></synode-viewer>', '<synode-viewer product="ut-4"></synode-viewer>']], parts: [] },
    assistant: { dev: 'chat', ui: [['Which tires fit the UT-4 for mud?', 'Quels pneus conviennent au UT-4 pour la boue ?'], ['The 27-inch mud tire, part WT-27M. It fits the standard WT-27 wheels.', 'Le pneu boue de 27 pouces, pièce WT-27M. Il se monte sur les roues WT-27 d’origine.'], ['Parts catalog UT-4, page 12', 'Catalogue de pièces UT-4, page 12']], parts: ['wheels'] },
    mobile: { dev: 'phone', ui: [['UT-4', 'UT-4'], ['Scan the serial plate', 'Scannez la plaque de série'], ['Opens the right guides for this vehicle.', 'Ouvre les bons guides pour ce véhicule.']], parts: ['interior'] }
  };

  D.analytics = {
    heat: { engine: 0.62, front: 0.42, wheels: 0.3, interior: 0.12 },
    sent: ['Sent to engineering, linked to {p}', 'Envoyé à l’ingénierie, lié à {p}'],
    loopBack: ['Back to engineering', 'Retour à l’ingénierie']
  };

  D.hero = { left: { bed: 1, engine: 1, cage: 1 } };
  D.compare = { left: D.ui.physical, right: D.ui.digital };
  G.SYND2 = D;
})(window);
