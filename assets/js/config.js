/* ============================================================
   RÉGLAGES DU SITE — seul fichier à modifier pour activer les fonctions.
   Une valeur vide = la fonction correspondante est masquée sur le site.
   ============================================================ */
window.SITE = {
  siteUrl: "https://jackmutobu.github.io/SarahAndJ/", // URL des invitations choisie par Jack
  base: "/SarahAndJ",                       // chemin du projet sur GitHub Pages
  mariage: "2026-12-19",                     // date du mariage
  fuseau: "Africa/Lubumbashi",               // Bunia = UTC+2
  moments: [
    // Horaires, lieux et liens de carte donnés par Jack le 3 décembre 2026. adresse : complément facultatif affiché sous le lieu.
    // gps : "latitude,longitude" du point, pour la carte Google intégrée à la page Programme ; sans gps, le bouton « Voir sur la carte » ouvre le lien carte.
    { id: "civil",     debut: "09:00", fin: "11:00", lieu: "Hôtel Executive Lodge",   adresse: "", carte: "https://maps.app.goo.gl/Wk8jEt8yRtvrvvyn7", gps: "1.569664,30.2175584" },
    { id: "eglise",    debut: "12:00", fin: "14:00", lieu: "Église CBCA Bunia Ville", adresse: "", carte: "https://maps.app.goo.gl/yaQFP88rtiWsxcuu9", gps: "1.5602186,30.2416857" },
    { id: "reception", debut: "17:00", fin: "20:00", lieu: "Espace Maman Baggy",      adresse: "derrière MSF · Kanyatsi", carte: "https://maps.app.goo.gl/Bt8eFUYpZo6eG16c6", gps: "1.569302,30.228627" }
  ],
  photos: { lieu: "Kingakati", carte: "https://maps.app.goo.gl/v2Eue5fWtJ92rxd67" }, // photos des mariés après l'église ; lieu vide = ligne masquée
  whatsapp: "",            // ex. "243812345678" — numéro qui reçoit les RSVP de secours
  assistanceJourJ: "",     // numéro WhatsApp d'assistance pendant le direct
  appsScript: "",          // URL /exec du script Google (RSVP, livre d'or)
  youtube: "",             // ex. "https://www.youtube.com/watch?v=XXXXXXXX"
  diffusionDebut: "12:00", // mariage religieux, heure de Bunia
  facebook: "https://www.facebook.com/share/1FtR5Mdcej/",
  facebookPage: "https://www.facebook.com/100068853665587",
  facebookVideo: "",       // URL publique de la vidéo pour remplacer le fil de l’église
  directCivil: "",         // lien distinct du mariage civil
  rediffusions: [          // après le mariage : [titre, lien YouTube]
    // ["Cérémonie religieuse", "https://youtu.be/..."],
  ],
  album: "",               // lien Google Photos partagé
  mobileMoney: [           // ex. ["Airtel Money", "+243 ..."], ["M-Pesa", "+243 ..."]
  ],
  banque: "",              // "sur demande" ou coordonnées
  hotels: [                // ex. ["Hôtel ...", "tarif négocié ...", "lien ou téléphone"]
  ],
  audio: { sarah: "", jack: "" },   // ex. "assets/audio/sarah.m4a"
  rsvpLimite: "2026-11-20",
  rsvpFerme: true,         // confirmations closes (Jack, 3 décembre 2026) : boutons et formulaire masqués, message de clôture affiché. false = rouvrir.
  // Plan de la salle (page Programme) : "" = masqué tant que le plan de réception n'est pas choisi ;
  // "1" = scène au pignon ; "3" = scène centrée sur le grand côté. Après tout changement, lancer
  // python3 outputs/sources/build_site_room_plan.py : lui seul écrit assets/data/plan-salle.js.
  planSalle: "3"   // plan 3 choisi par Jack le 3 décembre 2026
};
