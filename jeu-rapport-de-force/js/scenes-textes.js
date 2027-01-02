// Ce que chacun·e dit, et ce que Rémi peut répondre. La mécanique est dans scenes.js.
//
// Dans les paroles, {cle|des mots} marque des mots que l'on peut relever.
// Une réplique : id, dis (ce que dit Rémi), o (ouvre ou ferme), marque (écoute, droit, coup de main),
// note (ce qu'on retient à la fin), rep (la réponse), vers (la suite), mot (le mot qui la déclenche).
// « carte » sert quand le frein de la personne est celui de son histoire ; s'il a été tiré au sort
// autrement à cette partie, la scène prend les arguments généraux.

import { AUTRES_SCENES } from './scenes-autres.js';
import { VOISINS_SCENES } from './scenes-voisins.js';

export const PROPOSER = (dis) => ({ id: 'proposer', dis });
export const PARTIR = { id: 'partir', dis: 'Je te laisse, on en reparle.' };

const PREMIERES = {
    // ---------- Samira : pressée ----------
    samira: {
        lieu: 'À la machine à café, trois minutes avant la reprise',
        caractere: 'Pressée',
        elle: true,
        pause: 4,
        ensuite: 'recit',
        ouvre: '« Encore un {texto|texto du chef} hier soir. J’ai arrêté de {projets|faire des projets}. »',
        retour: {
            bien: '« Ah, c’est toi. J’ai repensé à ce qu’on disait sur les {texto|textos}. Mais je n’ai pas décidé. »',
            mal: '« Tu reviens ? La dernière fois, tu allais plus vite que moi. Ce {texto|texto}, tu veux savoir ou pas ? »'
        },
        sonnerie: { dit: 'La sonnerie. « Faut que j’y retourne. »', proposer: 'Demain à la pause, avec la ligne 2 ?', partir: 'Vas-y. On reprendra.' },
        noeuds: {
            debut: [
                { id: 'ecouter', mot: 'texto', dis: 'Un texto hier soir ? Il disait quoi ?', o: 1, marque: 'ecoute', note: 'Partir de ses mots à elle.', rep: '« “Demain tu es du matin.” À vingt et une heures. Je prends à cinq heures, et {petits|l’école de mes petits} ouvre à huit heures et demie. »', vers: 'recit' },
                { id: 'projets', mot: 'projets', dis: 'Des projets, comme quoi ?', o: 1, marque: 'ecoute', note: 'Une question ouverte sur sa vie.', rep: '« Juste un mercredi avec {petits|les petits}. Savoir à l’avance si je serai là. »', vers: 'recit' },
                { id: 'demande', dis: 'Ça n’a pas l’air d’aller. Qu’est-ce qui se passe ?', o: 0, marque: 'ecoute', note: 'Ouvrir la porte, sans la pousser.', rep: '« Les horaires. Ce {texto|texto} du soir, encore. “Demain tu es du matin.” »', vers: 'recit' },
                { id: 'expliquer', dis: 'J’ai entendu parler d’un délai de prévenance. Tu veux que je regarde le texte avant qu’on en discute ?', o: 0, note: 'Tu apportes une piste juridique, mais avant d’avoir compris les faits et ses contraintes. Commence par écouter.', rep: '« Le droit… J’ai pas le temps de lire le code du travail, moi. »', vers: 'repart' },
                { id: 'collegue', dis: 'Moi aussi, j’ai des histoires de planning. Attends que je te raconte la mienne.', o: -1, note: 'Tu recentres la discussion sur ton expérience au lieu d’approfondir la sienne.', rep: '« Ouais. Bon. »', vers: 'repart' },
                PROPOSER('On prépare une démarche sur les horaires. Tu veux qu’on te compte parmi les personnes intéressées ?'),
                PARTIR
            ],
            repart: [
                { id: 'ecouter', dis: 'Pardon, je suis allé trop vite. Si tu veux, reprenons : qu’est-ce qui s’est passé hier ?', o: 1, marque: 'ecoute', note: 'Revenir en arrière et écouter.', rep: '« Un texto à vingt et une heures : “Demain tu es du matin.” Et {petits|l’école de mes petits} n’ouvre qu’à huit heures et demie. »', vers: 'recit' },
                PROPOSER('Alors viens à la réunion, tu verras.'),
                PARTIR
            ],
            recit: [
                { id: 'petits', mot: 'petits', dis: 'Et ce matin, tes petits, tu as fait comment ?', o: 1, note: 'Revenir à ce qui compte pour elle.', rep: '« J’ai réveillé ma voisine. Je ne peux pas lui faire ça toutes les semaines. La ligne 2 non plus n’en peut plus, on râle {seules|chacune de notre côté}. »', vers: 'appui' },
                { id: 'ligne', dis: 'Toute la ligne reçoit les mêmes ?', o: 1, note: 'Voir qu’elle n’est pas seule.', rep: '« La ligne 2, oui. On râle {seules|chacune de notre côté}. »', vers: 'appui' },
                { id: 'droit', dis: 'On doit regarder ton contrat et l’accord applicable : dans certains aménagements, à défaut d’autre règle, le délai est de sept jours.', o: 1, marque: 'explique', note: 'Vérifier le droit applicable et mettre les faits du salarié au centre.', rep: '« Alors il faut vérifier l’accord d’ici ? J’ai gardé tous les messages. »', vers: 'appui' },
                { id: 'ailleurs', dis: 'Tu as pensé à demander à changer d’équipe ? Ça te soulagerait peut-être.', o: -2, note: 'Une solution individuelle peut sembler utile, mais elle ne traite pas la cause du problème collectif.', rep: '« Je ne veux pas changer d’équipe, je veux pouvoir prévoir mes horaires. »', vers: 'appui' },
                PROPOSER('Tu viendrais en parler à plusieurs ?'),
                PARTIR
            ],
            appui: [
                { id: 'aider', dis: 'On classe tes textos ensemble et, si tu es d’accord, on prépare une demande écrite. Puis on regarde qui d’autre est concerné.', o: 1, marque: 'aide', note: 'Agir avec elle, tenir parole et identifier les collègues qui vivent la même situation.', rep: '« Tu ferais ça ? J’ai tout. Onze changements en deux mois. »', vers: 'fin' },
                { id: 'ensemble', mot: 'seules', dis: 'Et si on réunissait la ligne 2 pour construire une demande commune, à partir de vos contraintes ?', o: 1, note: 'Transformer une difficulté partagée en revendication construite collectivement.', rep: '« Faudrait déjà qu’on se parle. À la pause, peut-être… »', vers: 'fin' },
                { id: 'moi', dis: 'Je peux écrire au chef tout de suite, comme ça tu n’auras plus à t’en occuper.', o: -1, note: 'Un courrier peut être utile, mais l’aide ne doit pas se substituer à la décision et à l’action des collègues.', rep: '« Toi tout [seul|seule] ? Et nous, on fait quoi si le chef refuse ? »', vers: 'fin' },
                PROPOSER('On va voir les autres de la ligne 2 ensemble ?'),
                PARTIR
            ],
            fin: [
                PROPOSER('On a une demande à construire avec la ligne 2. Tu veux aussi adhérer à la CGT pour la décider et la porter avec nous ?'),
                PARTIR
            ]
        },
        carte: {
            indice: '« Le soir, {petits|je récupère les petits}, les devoirs, le repas, et {neuf|à neuf heures je tombe}. »',
            justes: [
                { id: 'juste', dis: 'On pourrait te transmettre les comptes rendus : tu resterais informée même si tu ne peux pas venir.' },
                { id: 'pause', mot: 'petits', dis: 'Et si on choisissait ensemble un horaire à la pause, en alternant selon les équipes ?', note: 'Adapter la vie syndicale aux contraintes des salarié·es et leur permettre de décider.' }
            ],
            fausses: [
                { id: 'faux1', dis: 'La cotisation permet de financer une organisation indépendante. On peut en parler si c’est ce qui te retient.' },
                { id: 'faux2', dis: 'Adhérer te permet de débattre et de décider ; participer à une grève reste ton choix.' }
            ]
        }
    },

    // ---------- Bruno : en colère ----------
    bruno: {
        lieu: 'À son poste de soudure, la visière relevée',
        caractere: 'En colère',
        pause: 4,
        ensuite: 'vent',
        ouvre: '« Approche pas trop, {yeux|ça pique encore les yeux}. Et viens pas me parler de réunion. »',
        retour: {
            bien: '« Te revoilà. J’ai toussé toute la nuit. {yeux|Mes yeux} aussi. »',
            mal: '« Encore toi ? J’ai pas besoin qu’on me calme. J’ai besoin d’air. {yeux|Regarde mes yeux}. »'
        },
        chef: {
            dit: '👔 Le chef d’atelier s’approche des postes.',
            choix: [
                { id: 'discret', dis: 'Alors, ce match d’hier soir ?', o: 1, note: 'Protéger la conversation devant le chef.' },
                { id: 'rdv', dis: '(Plus bas) On finit au vestiaire ?', o: 1, note: 'Choisir un endroit à l’abri.' },
                { id: 'fort', dis: 'Qu’il entende ! On continue.', o: -2, note: 'Devant le chef, on l’expose : il se ferme.' }
            ]
        },
        sonnerie: { dit: 'La pièce suivante arrive. « J’ai du boulot. »', proposer: 'Ce midi, avec les autres soudeurs ?', partir: 'Je repasse.' },
        noeuds: {
            debut: [
                { id: 'ecouter', dis: 'Vas-y. Qu’est-ce qui ne va pas ?', o: 1, marque: 'ecoute', note: 'Laisser sortir la colère.', rep: '« L’{aspiration|aspiration} est morte depuis l’hiver. On m’a dit d’ouvrir la porte. La PORTE ! »', vers: 'vent' },
                { id: 'fumee', mot: 'yeux', dis: 'Tes yeux, ce sont les fumées ?', o: 1, marque: 'ecoute', note: 'Relever ce qu’il montre.', rep: '« Évidemment. L’{aspiration|aspiration} est morte depuis l’hiver. »', vers: 'vent' },
                { id: 'calme', dis: 'Calme-toi d’abord, on va pouvoir chercher une solution ensuite.', o: -2, note: 'Tu veux apaiser, mais lui demandes de retenir sa colère avant de reconnaître ce qui la provoque.', rep: '« Que je me calme ? Tu respires ça, toi ? »', vers: 'repart' },
                PROPOSER('On prépare déjà une pétition sur les conditions de travail. Tu veux signer ?'),
                PARTIR
            ],
            repart: [
                { id: 'ecouter', dis: 'Tu as raison, j’ai été maladroit. Dis-moi.', o: 1, marque: 'ecoute', note: 'Reconnaître son erreur et revenir aux besoins exprimés rétablit la confiance.', rep: '« Depuis l’hiver, plus d’{aspiration|aspiration}. Voilà. »', vers: 'vent' },
                PROPOSER('Viens à la réunion, tu le diras à tout le monde.'),
                PARTIR
            ],
            vent: [
                { id: 'silence', dis: '… (Ne rien dire, le laisser finir.)', o: 1, note: 'Se taire, c’est aussi écouter.', rep: '« Le soir je tousse jusqu’à minuit. Et les {autres|trois autres soudeurs} pareil. »', vers: 'agir' },
                { id: 'signale', mot: 'aspiration', dis: 'Tu l’as signalée, cette panne ?', o: 1, note: 'Chercher les faits avec lui.', rep: '« Deux fois. De vive voix. Ils ont “noté”. Les {autres|autres soudeurs} aussi ont râlé. »', vers: 'agir' },
                { id: 'droit', dis: 'Les fumées doivent être maîtrisées à la source. Il faut signaler le risque sans attendre et vérifier les mesures de prévention, pas simplement ouvrir la porte.', o: 1, marque: 'explique', note: 'Le droit donne une prise à la colère.', rep: '« Donc c’est pas moi qui suis douillet. »', vers: 'agir' },
                { id: 'petition', dis: 'On pourrait lancer une pétition aujourd’hui, et s’occuper des détails ensuite.', o: -1, note: 'La pétition peut être utile après l’écoute, mais le risque immédiat doit être traité sans attendre.', rep: '« Une pétition. Et je la respire, ta pétition ? »', vers: 'agir' },
                PROPOSER('Alors on se bouge. Tu viens ?'),
                PARTIR
            ],
            agir: [
                { id: 'aider', dis: 'On fait un signalement daté et on alerte les personnes compétentes sans attendre, en gardant une copie. On le prépare ensemble.', o: 1, marque: 'aide', note: 'Transformer la colère en trace écrite.', rep: '« Une trace… Ça, ils ne pourront pas dire qu’ils ne savaient pas. »', vers: 'fin' },
                { id: 'collectif', mot: 'autres', dis: 'Les trois autres vivent la même chose. On pourrait leur proposer de porter une demande commune, sans retarder la protection de votre santé.', o: 1, note: 'Sa colère est celle de l’équipe.', rep: '« Eux ? Ils en ont ras le bol. »', vers: 'fin' },
                { id: 'fichus', dis: 'Je vais remonter le problème au syndicat et je reviendrai quand j’aurai une réponse.', o: -1, note: 'Tu prends le dossier en charge sans convenir d’une suite avec Bruno et les autres soudeurs.', rep: '« Et si je ne te revois pas ? Ça fait deux fois qu’on dit qu’on va s’en occuper. »', vers: 'fin' },
                PROPOSER('Vous y allez à quatre, et je viens avec vous ?'),
                PARTIR
            ],
            fin: [
                PROPOSER('Tu veux prendre ta carte et construire avec les autres soudeurs une CGT capable de suivre vos revendications ?'),
                PARTIR
            ]
        },
        carte: {
            indice: '« Mon {beau|beau-frère} dit toujours : ceux-là disent non {avant|avant d’avoir lu}. J’ai pas envie de gueuler pour gueuler. »',
            justes: [
                { id: 'juste', dis: 'On peut juger sur des actes : d’abord faire traiter le risque, vérifier les mesures prises et continuer jusqu’à une solution adaptée.' },
                { id: 'lire', mot: 'avant', dis: 'Les syndiqués discutent des propositions et décident de ce qu’ils portent. Tu peux venir voir comment ça se prépare.', note: 'Lui donner de quoi juger lui-même.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'beau', dis: 'Je comprends ce que dit ton beau-frère, mais lui n’a pas vécu ce qui se passe ici.' },
                { id: 'faux2', dis: 'La CGT est indépendante des partis et construit ses orientations dans le débat de ses organisations.' }
            ]
        }
    },

    // ---------- Karim : méfiant ----------
    karim: {
        lieu: 'Sur le parking, les clés à la main',
        caractere: 'Méfiant',
        pause: 3,
        ensuite: 'preuve',
        ouvre: '« Si c’est pour un {tract|tract}, garde-le. Moi, je {regle|règle les machines} : je crois ce que je vois. »',
        retour: {
            bien: '« J’ai ressorti mes papiers. Mais je {regle|règle les machines}, pas les affaires des autres. »',
            mal: '« Les grandes phrases, j’ai donné. Moi je {regle|règle les machines}. »'
        },
        sonnerie: { dit: 'Il ouvre sa portière. « Faut que j’y aille. »', proposer: 'On regarde ça jeudi, avec les deux opératrices ?', partir: 'Bonne route.' },
        noeuds: {
            debut: [
                { id: 'ecouter', mot: 'regle', dis: 'Justement, ces machines, tu les règles depuis quand ?', o: 1, marque: 'ecoute', note: 'Reconnaître la connaissance du travail réel du collègue avant de proposer.', rep: '« Un an sur les nouvelles lignes. Je forme les nouveaux. Et ma {fiche|fiche de paie} n’a pas bougé. »', vers: 'preuve' },
                { id: 'question', dis: 'Pas de tract. Juste une question.', o: 0, rep: '« Pose. »', vers: 'repart' },
                { id: 'slogan', dis: 'On distribue justement un tract sur les salaires, tu veux le lire ?', o: -1, note: 'L’information est utile si elle est reliée au travail réel et aux questions du collègue.', rep: '« Encore un tract ? Je te parle de mon poste, moi. »', vers: 'repart' },
                PROPOSER('Rejoins-nous, on est de plus en plus nombreux.'),
                PARTIR
            ],
            repart: [
                { id: 'ecouter', dis: 'Sur ta fiche de paie, ton travail se voit ?', o: 1, marque: 'ecoute', note: 'Une question précise, sur lui.', rep: '« Non. Même niveau qu’à mon embauche. Ma {fiche|fiche} n’a pas bougé, alors que je forme les nouveaux. »', vers: 'preuve' },
                PROPOSER('Je te propose de venir à la prochaine réunion, on pourra en reparler.'),
                PARTIR
            ],
            preuve: [
                { id: 'fiche', mot: 'fiche', dis: 'Ta fiche, elle dit quoi exactement ?', o: 1, note: 'Réunir les faits avec la personne pour construire une revendication vérifiable.', rep: '« Le même niveau qu’à mon embauche. “On en reparlera”, à chaque entretien. »', vers: 'agir' },
                { id: 'droit', dis: 'Regardons les critères de classification de ta convention et les tâches que tu réalises réellement. C’est sur ces éléments qu’on pourra agir.', o: 1, marque: 'explique', note: 'Du vérifiable, pas des promesses.', rep: '« Des critères écrits ? Montre. »', vers: 'agir' },
                { id: 'garanti', dis: 'Je pense qu’avec le syndicat on va obtenir rapidement ton augmentation, tu peux compter dessus.', o: -2, note: 'Tu avances un résultat avant d’avoir vérifié les critères et construit le rapport de force.', rep: '« Tu la signes de ta main, ta garantie ? »', vers: 'agir' },
                PROPOSER('Ça se réglera avec le syndicat. Tu viens ?'),
                PARTIR
            ],
            agir: [
                { id: 'aider', dis: 'On compare ton travail aux critères, ligne par ligne. Tu jugeras.', o: 1, marque: 'aide', note: 'Partager les éléments et lui permettre de se faire sa propre opinion.', rep: '« Ça, ça me va. Apporte-les. »', vers: 'fin' },
                { id: 'autres', dis: 'Tu es le seul à faire du réglage sans que ça se voie ?', o: 1, note: 'Partir du travail réel pour rapprocher les revendications de salariés aux métiers différents.', rep: '« Non… deux opératrices aussi. »', vers: 'fin' },
                { id: 'exemple', dis: 'Fais confiance, ça a marché ailleurs.', o: -1, note: '« Fais confiance » n’est pas une preuve.', rep: '« Ailleurs, c’est ailleurs. »', vers: 'fin' },
                PROPOSER('Avec les deux opératrices, vous portez le dossier ensemble ?'),
                PARTIR
            ],
            fin: [
                PROPOSER('On vérifie les classifications ensemble avec les opératrices. Tu veux adhérer pour construire et décider de cette revendication avec nous ?'),
                PARTIR
            ]
        },
        carte: {
            indice: '« Si un jour vous {debraye|débrayez} et que moi je ne veux pas, avec {carte|une carte dans la poche}, je passe pour quoi ? »',
            justes: [
                { id: 'juste', dis: 'La décision de participer à une grève reste la tienne. Avec la carte, tu peux aussi débattre et décider des actions du syndicat.' },
                { id: 'voix', mot: 'carte', dis: 'La carte te donne une voix dans le collectif : tu peux défendre ton point de vue et personne ne te force à faire grève.', note: 'La carte, c’est une voix, pas une obligation.' }
            ],
            fausses: [
                { id: 'faux1', mot: 'debraye', dis: 'Une grève, on n’en fait pas tous les jours. On verra bien le moment venu.' },
                { id: 'faux2', dis: 'La cotisation permet de faire vivre le collectif. On peut en parler si c’est une question pour toi.' }
            ],
            relance: {
                dit: '« Et si l’assemblée vote le contraire de ce que je pense ? »',
                choix: [
                    { id: 'juste', dis: 'Tu peux défendre ton avis avant la décision. Ensuite, le collectif respecte la décision débattue, et tu restes libre de participer ou non à une grève.' },
                    { id: 'faux1', dis: 'On suivra la décision sans en reparler : ce sera plus simple.' },
                    { id: 'faux2', dis: 'Si nous avons bien préparé l’assemblée, nous n’aurons sans doute pas de désaccord.' }
                ]
            }
        }
    }
};

export const SCENES = { ...PREMIERES, ...AUTRES_SCENES, ...VOISINS_SCENES };
