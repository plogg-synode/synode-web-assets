/* Synode homepage demo data. The SV-4 name, part numbers, documents and figures are fictional. [en, fr] pairs. */
(function (G) {
  'use strict';
  var D = {};
  D.ui = {
    pn: ['Part number', 'Numéro de pièce'], rev: ['Revision', 'Révision'], material: ['Material', 'Matériau'], linked: ['Linked content', 'Contenu lié'],
    items: ['items', 'éléments'], fromCad: ['From CAD', 'Issu de la CAO'], pick: ['Select a part in either window. The structure is the same in CAD and in Synode.', 'Sélectionnez une pièce dans l’une ou l’autre fenêtre. La structure est la même dans la CAO et dans Synode.'],
    sources: ['Sources', 'Sources'], physical: ['Physical product', 'Produit physique'], digital: ['Digital product', 'Produit numérique'],
    compare: ['Compare physical and digital', 'Comparer le physique et le numérique'], fallback: ['3D preview is not available on this device.', 'L’aperçu 3D n’est pas disponible sur cet appareil.']
  };
  /* id: [name, part number, revision, material, linked content count] */
  D.parts = {
    body: [['Body shell', 'Caisse'], 'BD-410', 'C', ['Steel, aluminum', 'Acier, aluminium'], 8],
    hood: [['Hood', 'Capot'], 'HD-120', 'B', ['Aluminum', 'Aluminium'], 3],
    doors: [['Doors and mirrors', 'Portes et rétroviseurs'], 'DR-230', 'B', ['Aluminum, glass', 'Aluminium, verre'], 6],
    roof: [['Removable hard top', 'Toit rigide amovible'], 'HT-300', 'B', ['Composite, glass', 'Composite, verre'], 9],
    front: [['Grille and headlamps', 'Calandre et phares'], 'GL-140', 'A', ['Polymer, LED', 'Polymère, DEL'], 4],
    bumperF: [['Front bumper', 'Pare-chocs avant'], 'FB-200', 'B', ['Steel', 'Acier'], 12],
    bumperR: [['Rear bumper', 'Pare-chocs arrière'], 'RB-210', 'A', ['Steel', 'Acier'], 4],
    wheels: [['Wheels and tires', 'Roues et pneus'], 'WT-33', 'B', ['Aluminum, rubber', 'Aluminium, caoutchouc'], 7],
    brakes: [['Brake system', 'Système de freinage'], 'BR-350', 'A', ['Cast iron, steel', 'Fonte, acier'], 5],
    susp: [['Axles and suspension', 'Essieux et suspension'], 'AX-510', 'B', ['Steel, forged aluminum', 'Acier, aluminium forgé'], 7],
    interior: [['Interior and seats', 'Habitacle et sièges'], 'IN-600', 'C', ['Polymer, textile', 'Polymère, textile'], 6],
    tail: [['Tailgate and lamps', 'Hayon et feux arrière'], 'TG-700', 'A', ['Steel, polymer', 'Acier, polymère'], 4]
  };
  D.alias = {};

  D.better = { scrapRot: [-7, 4, -3, 8, -5, 6, -9, 3] };

  D.ai = {
    typing: ['Prepare this product for manufacturing, training and aftermarket support.', 'Prépare ce produit pour la fabrication, la formation et le service après-vente.'],
    run: ['Run', 'Lancer'], again: ['Run again', 'Relancer'], generate: ['Draft the selected tasks', 'Rédiger les tâches choisies'],
    status: { draft: ['Draft ready', 'Brouillon prêt'], approved: ['Approved', 'Approuvé'], writing: ['Drafting…', 'Rédaction…'], skipped: ['Not selected', 'Non retenue'] },
    approve: ['Approve', 'Approuver'], approveAll: ['Approve all drafts', 'Approuver tous les brouillons'], edit: ['Open draft', 'Ouvrir le brouillon'],
    done: ['Approved drafts are published to revision B. Nothing ships without a review.', 'Les brouillons approuvés sont publiés dans la révision B. Rien n’est publié sans révision.'],
    pickFirst: ['Keep at least one task.', 'Gardez au moins une tâche.'],
    tasks: {
      assembly: { parts: ['body', 'doors', 'roof', 'hood', 'bumperF', 'wheels', 'interior'], out: ['Assembly instructions, 14 steps', 'Instructions d’assemblage, 14 étapes'] },
      training: { parts: ['wheels', 'brakes', 'front', 'tail', 'doors'], out: ['Dealer lesson, 6 checks', 'Leçon concessionnaire, 6 vérifications'] },
      parts: { parts: ['brakes', 'wheels', 'susp', 'tail'], out: ['Wear parts list, 9 items', 'Liste de pièces d’usure, 9 éléments'] },
      trouble: { parts: ['susp', 'wheels'], out: ['Article: clunk from the rear axle', 'Article : claquement à l’essieu arrière'] }
    }
  };

  D.studio = {
    steps: [
      [['Open both doors', 'Ouvrir les deux portes'], ['Park on level ground, switch off the vehicle and open both front doors.', 'Stationner sur un sol plat, couper le contact et ouvrir les deux portes avant.'], ['doors'], 0],
      [['Release the roof latches', 'Libérer les loquets du toit'], ['Turn the six roof latches a quarter turn, starting at the windshield header.', 'Tourner les six loquets du toit d’un quart de tour, en commençant par le haut du pare-brise.'], ['roof'], 0],
      [['Remove the front panels', 'Retirer les panneaux avant'], ['Lift each front panel up and out, then store it in its bag.', 'Soulever chaque panneau avant vers le haut et vers l’extérieur, puis le ranger dans sa housse.'], ['roof'], 0.5],
      [['Lift the rear hard top', 'Soulever le toit arrière'], ['With two people, lift the HT-300 rear section straight up and clear of the tailgate.', 'À deux, soulever la partie arrière du HT-300 bien droit pour dégager le hayon.'], ['roof', 'tail'], 0.8],
      [['Check the seals', 'Vérifier les joints'], ['Inspect the door and roof seals for wear before you refit the panels.', 'Inspecter les joints de porte et de toit avant de remettre les panneaux.'], ['roof', 'doors'], 0.3],
      [['Refit and torque', 'Remonter et serrer'], ['Refit in reverse order. Torque the rear section bolts to 12 N·m.', 'Remonter dans l’ordre inverse. Serrer les boulons de la partie arrière à 12 N·m.'], ['roof', 'body'], 0]
    ],
    stepOf: ['Step {i} of {n}', 'Étape {i} sur {n}'], prev: ['Previous', 'Précédente'], next: ['Next step', 'Étape suivante'], restart: ['Start again', 'Recommencer'],
    article: { t: ['Clunk from the rear axle', 'Claquement à l’essieu arrière'], p: ['Usually a worn track bar bushing or loose U-bolts. Check the track bar first, then torque the U-bolts to 135 N·m.', 'Le plus souvent une bague de barre Panhard usée ou des étriers desserrés. Vérifiez d’abord la barre, puis serrez les étriers à 135 N·m.'], parts: ['susp', 'wheels'] },
    q: ['What torque for the wheel nuts?', 'Quel couple pour les écrous de roue ?'], a: ['190 N·m, in a star pattern. Re-check after the first 100 km.', '190 N·m, en étoile. Revérifier après les 100 premiers kilomètres.'], src: ['Service manual SV-4, section 4.3', 'Manuel de service SV-4, section 4.3'],
    ask: ['Ask', 'Demander'], askPart: 'wheels',
    viewer: { explode: ['Explode', 'Vue éclatée'], assemble: ['Assemble', 'Assembler'], drawing: ['Drawing style', 'Style dessin'], shaded: ['Shaded', 'Ombré'], share: ['Copy share link', 'Copier le lien de partage'], copied: ['Link copied', 'Lien copié'], hint: ['Drag to rotate. Click a part to select it.', 'Faites glisser pour faire pivoter. Cliquez sur une pièce pour la sélectionner.'] },
    cust: [
      ['roof', ['Roof', 'Toit'], [['Hard top', 'Toit rigide'], ['Open top', 'Toit ouvert']]],
      ['doors', ['Doors', 'Portes'], [['Fitted', 'Installées'], ['Removed', 'Retirées']]]
    ],
    custNote: ['The configuration updates its parts list and guides automatically.', 'La configuration met à jour sa liste de pièces et ses guides automatiquement.'],
    custShare: ['Share this configuration', 'Partager cette configuration'],
    more: [
      [['Parts catalog', 'Catalogue de pièces'], ['bumperF', 'wheels', 'front']],
      [['Inspection checklists', 'Listes d’inspection'], ['susp', 'brakes', 'wheels']],
      [['Troubleshooting assistant', 'Assistant de dépannage'], ['brakes']],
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
    part: 'bumperF',
    sim: ['Simulate an engineering change', 'Simuler un changement d’ingénierie'], back: ['Show revision B', 'Revenir à la révision B'],
    relB: ['Revision B, released', 'Révision B, diffusée'], wait: ['Revision C, waiting for approval', 'Révision C, en attente d’approbation'], relC: ['Revision C, released', 'Révision C, diffusée'],
    tagB: 'FB-200', tagC: 'FB-210'
  };

  D.knowledge = {
    workstation: { dev: 'monitor', ui: [['Station 3', 'Poste 3'], ['Step 7 of 14', 'Étape 7 sur 14'], ['Mount the front bumper. Torque the bracket bolts to 120 N·m.', 'Monter le pare-chocs avant. Serrer les boulons de support à 120 N·m.']], parts: ['bumperF'] },
    maintenance: { dev: 'tablet', ui: [['10,000 km service', 'Entretien des 10 000 km'], ['Tire rotation', 'Permutation des pneus'], ['Rotate front to rear, then torque the wheel nuts to 190 N·m.', 'Permuter l’avant et l’arrière, puis serrer les écrous de roue à 190 N·m.']], parts: ['wheels'] },
    training: { dev: 'monitor', ui: [['Lesson 2 of 4', 'Leçon 2 sur 4'], ['Pre-delivery inspection', 'Inspection avant livraison'], ['Click the brakes to continue.', 'Cliquez sur les freins pour continuer.']], parts: ['brakes'] },
    portal: { dev: 'browser', ui: [['support.yourbrand.com', 'support.votremarque.com'], ['SV-4, VIN ending 0418', 'SV-4, NIV se terminant par 0418'], ['Manuals, spare parts and service history for this vehicle.', 'Manuels, pièces et historique d’entretien pour ce véhicule.']], parts: ['tail', 'wheels'] },
    apps: { dev: 'browser', ui: [['yourbrand.com/sv-4', 'votremarque.com/sv-4'], ['Embedded viewer', 'Visionneuse intégrée'], ['<synode-viewer product="sv-4"></synode-viewer>', '<synode-viewer product="sv-4"></synode-viewer>']], parts: [] },
    assistant: { dev: 'chat', ui: [['Which tires fit the SV-4 for snow?', 'Quels pneus conviennent au SV-4 pour la neige ?'], ['The 33-inch winter all-terrain tire, part WT-33W. It fits the standard WT-33 wheels.', 'Le pneu tout-terrain d’hiver de 33 pouces, pièce WT-33W. Il se monte sur les roues WT-33 d’origine.'], ['Parts catalog SV-4, page 12', 'Catalogue de pièces SV-4, page 12']], parts: ['wheels'] },
    mobile: { dev: 'phone', ui: [['SV-4', 'SV-4'], ['Scan the VIN plate', 'Scannez la plaque NIV'], ['Opens the right guides for this vehicle.', 'Ouvre les bons guides pour ce véhicule.']], parts: ['interior'] }
  };

  D.analytics = {
    heat: { roof: 0.62, bumperF: 0.42, wheels: 0.3, interior: 0.12 },
    sent: ['Sent to engineering, linked to {p}', 'Envoyé à l’ingénierie, lié à {p}'],
    loopBack: ['Back to engineering', 'Retour à l’ingénierie']
  };

  D.hero = { left: { roof: 1, interior: 1, tail: 1 } };
  D.compare = { left: D.ui.physical, right: D.ui.digital };
  G.SYND2 = D;
})(window);
