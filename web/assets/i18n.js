// Idiomas de projo: el texto de las páginas está en español y aquí están las traducciones.
// El selector va arriba, al lado de «Iniciar sesión». La elección se guarda en el navegador.
(function () {
  var LANGS = [
    { code: "es", name: "Español" },
    { code: "en", name: "English" },
    { code: "fr", name: "Français" },
    { code: "ca", name: "Català" },
  ];

  // español → [inglés, francés, catalán]
  var D = {
    "projo · El proyector, en tu bolsillo": ["projo · The projector, in your pocket", "projo · Le projecteur, dans ta poche", "projo · El projector, a la butxaca"],
    "Cada diapositiva y cada palabra de tu profe, en directo en tu móvil. Sin app y sin cuenta.": ["Every slide and every word your teacher says, live on your phone. No app, no account.", "Chaque diapo et chaque mot de ton prof, en direct sur ton téléphone. Sans appli, sans compte.", "Cada diapositiva i cada paraula del teu profe, en directe al mòbil. Sense app i sense compte."],
    "Inicio de projo": ["projo home", "Accueil projo", "Inici de projo"],
    "Iniciar sesión": ["Sign in", "Se connecter", "Inicia la sessió"],
    "Entrar en una clase": ["Join a class", "Rejoindre un cours", "Entra en una classe"],
    "Cada diapositiva.": ["Every slide.", "Chaque diapo.", "Cada diapositiva."],
    "Cada palabra.": ["Every word.", "Chaque mot.", "Cada paraula."],
    "Las diapositivas de tu profe y todo lo que dice, en directo en tu móvil. ¿Te has perdido algo? Vuelve atrás. Sin app y sin cuenta.": ["Your teacher's slides and everything they say, live on your phone. Missed something? Scroll back. No app, no account.", "Les diapos de ton prof et tout ce qu'il dit, en direct sur ton téléphone. Tu as raté quelque chose ? Reviens en arrière. Sans appli, sans compte.", "Les diapositives del teu profe i tot el que diu, en directe al mòbil. T'has perdut alguna cosa? Torna enrere. Sense app i sense compte."],
    "Escanear el código QR": ["Scan the QR code", "Scanner le code QR", "Escaneja el codi QR"],
    "Imagen de la cámara": ["Camera view", "Image de la caméra", "Imatge de la càmera"],
    "Cerrar la cámara": ["Close the camera", "Fermer la caméra", "Tanca la càmera"],
    "O escribe el código de la pantalla del profe": ["Or type the code from the teacher's screen", "Ou tape le code affiché par le prof", "O escriu el codi de la pantalla del profe"],
    "Código de la clase, 6 caracteres. Entras en cuanto escribes el último.": ["Class code, 6 characters. You're in as soon as you type the last one.", "Code du cours, 6 caractères. Tu entres dès que tu tapes le dernier.", "Codi de la classe, 6 caràcters. Entres tan bon punt escrius l'últim."],
    "Carácter 1 de 6": ["Character 1 of 6", "Caractère 1 sur 6", "Caràcter 1 de 6"],
    "Carácter 2 de 6": ["Character 2 of 6", "Caractère 2 sur 6", "Caràcter 2 de 6"],
    "Carácter 3 de 6": ["Character 3 of 6", "Caractère 3 sur 6", "Caràcter 3 de 6"],
    "Carácter 4 de 6": ["Character 4 of 6", "Caractère 4 sur 6", "Caràcter 4 de 6"],
    "Carácter 5 de 6": ["Character 5 of 6", "Caractère 5 sur 6", "Caràcter 5 de 6"],
    "Carácter 6 de 6": ["Character 6 of 6", "Caractère 6 sur 6", "Caràcter 6 de 6"],
    "Cómo funciona": ["How it works", "Comment ça marche", "Com funciona"],
    "Tu profe empieza la clase": ["Your teacher starts a class", "Ton prof lance le cours", "El teu profe comença la classe"],
    "Comparte su pantalla y su micro. En el proyector aparecen un código y un QR.": ["They share their screen and mic. A code and a QR show up on the projector.", "Il partage son écran et son micro. Un code et un QR s'affichent au projecteur.", "Comparteix la pantalla i el micro. Al projector apareixen un codi i un QR."],
    "Tú entras": ["You join", "Tu rejoins", "Tu hi entres"],
    "Escaneas el QR o escribes el código. Y ya está.": ["Scan the QR or type the code. That's it.", "Tu scannes le QR ou tu tapes le code. C'est tout.", "Escaneges el QR o escrius el codi. I ja està."],
    "Sigues la clase": ["Follow along", "Tu suis le cours", "Segueixes la classe"],
    "Cada diapositiva nueva y lo que se va diciendo aparecen en tu móvil al momento.": ["Each new slide and what's being said appear on your phone as it happens.", "Chaque nouvelle diapo et ce qui se dit arrivent sur ton téléphone en direct.", "Cada diapositiva nova i el que es va dient apareixen al mòbil a l'instant."],
    "Hoy no necesitas cuenta. Inicia sesión para guardar las clases y ver las anteriores.": ["No account needed today. Sign in to keep lectures and see past ones.", "Pas besoin de compte aujourd'hui. Connecte-toi pour garder les cours et revoir les anciens.", "Avui no et cal compte. Inicia la sessió per guardar les classes i veure les anteriors."],
    "¿Das clase? Empieza una": ["Teaching? Start a class", "Tu enseignes ? Lance un cours", "Fas classe? Comença'n una"],
    "Privacidad": ["Privacy", "Confidentialité", "Privacitat"],
    "Código abierto": ["Open source", "Code source", "Codi obert"],
    "Biología celular": ["Cell biology", "Biologie cellulaire", "Biologia cel·lular"],
    "La pila de llamadas": ["The call stack", "La pile d'appels", "La pila de crides"],
    "La Gran Guerra": ["World War I", "La Grande Guerre", "La Gran Guerra"],
    "Oferta y demanda": ["Supply and demand", "L'offre et la demande", "Oferta i demanda"],
    "Química orgánica": ["Organic chemistry", "Chimie organique", "Química orgànica"],
    "Álgebra lineal": ["Linear algebra", "Algèbre linéaire", "Àlgebra lineal"],

    "Para profes · projo": ["For teachers · projo", "Pour les profs · projo", "Per a profes · projo"],
    "Da clase con projo": ["Teach with projo", "Enseigne avec projo", "Fes classe amb projo"],
    "Tus alumnos reciben cada diapositiva y cada palabra en el móvil mientras das clase. No hay nada que instalar, ni para ti ni para ellos.": ["Your students get every slide and every word on their phones while you teach. Nothing to install, for you or for them.", "Tes élèves reçoivent chaque diapo et chaque mot sur leur téléphone pendant que tu enseignes. Rien à installer, ni pour toi ni pour eux.", "Els teus alumnes reben cada diapositiva i cada paraula al mòbil mentre fas classe. No cal instal·lar res, ni tu ni ells."],
    "Inicia sesión y crea una clase": ["Sign in and create a class", "Connecte-toi et crée un cours", "Inicia la sessió i crea una classe"],
    "Ponle un nombre. Recibes un código de 6 caracteres que no cambia en todo el curso.": ["Give it a name. You get a 6-character code that stays the same all term.", "Donne-lui un nom. Tu reçois un code de 6 caractères qui reste le même tout le semestre.", "Posa-li un nom. Reps un codi de 6 caràcters que no canvia en tot el curs."],
    "Comparte pantalla y micro": ["Share your screen and mic", "Partage ton écran et ton micro", "Comparteix pantalla i micro"],
    "Desde el navegador, como en una videollamada. Pon el código y el QR en el proyector.": ["From the browser, like in a video call. Put the code and QR on the projector.", "Depuis le navigateur, comme en visio. Affiche le code et le QR au projecteur.", "Des del navegador, com en una videotrucada. Posa el codi i el QR al projector."],
    "Da la clase como siempre": ["Teach as usual", "Fais cours comme d'habitude", "Fes la classe com sempre"],
    "projo guarda cada diapositiva y convierte tu voz en texto. Después puedes revisarlo y borrar lo que quieras.": ["projo saves each slide and turns your voice into text. Afterwards you can review it and delete anything.", "projo garde chaque diapo et transforme ta voix en texte. Ensuite tu peux tout relire et supprimer ce que tu veux.", "projo guarda cada diapositiva i converteix la teva veu en text. Després ho pots revisar i esborrar el que vulguis."],
    "Inicia sesión para empezar una clase": ["Sign in to start a class", "Connecte-toi pour lancer un cours", "Inicia la sessió per començar una classe"],
    "Solo tú necesitas cuenta. Tus alumnos entran con el código, sin registrarse.": ["Only you need an account. Students join with the code, without signing up.", "Seul toi as besoin d'un compte. Tes élèves entrent avec le code, sans inscription.", "Només tu necessites compte. Els alumnes entren amb el codi, sense registrar-se."],
    "Qué guardamos": ["What we keep", "Ce que nous gardons", "Què guardem"],

    "Privacidad · projo": ["Privacy · projo", "Confidentialité · projo", "Privacitat · projo"],
    "projo nació como un proyecto de un hackathon de Georgia Tech. El profe comparte su pantalla y su micrófono durante la clase. Guardamos las diapositivas que se han mostrado y lo que ha dicho, para que los alumnos puedan seguir la clase y repasarla después.": ["projo started as a Georgia Tech hackathon project. A teacher shares their screen and microphone during class. We keep the slides that were shown and what the teacher said, so students can follow along and look back.", "projo est né d'un projet de hackathon à Georgia Tech. Le prof partage son écran et son micro pendant le cours. Nous gardons les diapos montrées et ce qu'il a dit, pour que les élèves puissent suivre et réviser ensuite.", "projo va néixer com un projecte d'un hackathon de Georgia Tech. El profe comparteix la pantalla i el micròfon durant la classe. Guardem les diapositives que s'han mostrat i el que ha dit, perquè els alumnes puguin seguir la classe i repassar-la després."],
    "Las diapositivas (imágenes de la pantalla compartida) y las palabras del profe, de cada clase.": ["Slides (pictures of the shared screen) and the words the teacher said, for each lecture.", "Les diapos (images de l'écran partagé) et les paroles du prof, pour chaque cours.", "Les diapositives (imatges de la pantalla compartida) i les paraules del profe, de cada classe."],
    "Si inicias sesión: tu correo y tu nombre, las clases que guardas y un enlace personal para tu propia IA, si creas una.": ["If you sign in: your email address and name, the classes you save, and a personal link for your own AI if you make one.", "Si tu te connectes : ton e-mail et ton nom, les cours que tu gardes et un lien personnel pour ta propre IA, si tu en crées une.", "Si inicies la sessió: el teu correu i el teu nom, les classes que guardes i un enllaç personal per a la teva pròpia IA, si en crees una."],
    "Las preguntas que haces en «Preguntar» se envían a OpenAI para obtener la respuesta. Deepgram convierte la voz en texto.": ["Questions asked in Ask are sent to OpenAI to get an answer. Speech is turned into text by Deepgram.", "Les questions posées dans « Demander » sont envoyées à OpenAI pour obtenir la réponse. Deepgram transforme la voix en texte.", "Les preguntes que fas a «Pregunta» s'envien a OpenAI per obtenir la resposta. Deepgram converteix la veu en text."],
    "Qué no hacemos": ["What we don't do", "Ce que nous ne faisons pas", "Què no fem"],
    "No grabamos la voz ni la cámara de los alumnos. El lector de QR lee el código en tu móvil y no guarda nada.": ["We don't record students' voices or cameras. The QR scanner reads the code on your phone and keeps nothing.", "Nous n'enregistrons ni la voix ni la caméra des élèves. Le lecteur QR lit le code sur ton téléphone et ne garde rien.", "No gravem la veu ni la càmera dels alumnes. El lector de QR llegeix el codi al mòbil i no guarda res."],
    "No vendemos ni compartimos tus datos, y no hay anuncios ni rastreadores.": ["We don't sell or share your data, and there are no ads or trackers.", "Nous ne vendons ni ne partageons tes données, et il n'y a ni pub ni traceurs.", "No venem ni compartim les teves dades, i no hi ha anuncis ni rastrejadors."],
    "Borrar": ["Deleting", "Supprimer", "Esborrar"],
    "Los profes pueden borrar cualquier diapositiva o clase desde la página de su clase. Para borrar tu cuenta,": ["Teachers can delete any slide or lecture from their class page. To delete your account,", "Les profs peuvent supprimer n'importe quelle diapo ou cours depuis la page de leur cours. Pour supprimer ton compte,", "Els profes poden esborrar qualsevol diapositiva o classe des de la pàgina de la seva classe. Per esborrar el teu compte,"],
    "escribe al correo de soporte que aparece en la pantalla de inicio de sesión de Google.": ["write to the support email shown on Google's sign-in screen.", "écris à l'adresse d'assistance affichée sur l'écran de connexion Google.", "escriu al correu de suport que apareix a la pantalla d'inici de sessió de Google."],
    "← Volver al inicio": ["← Back to the start", "← Retour à l'accueil", "← Torna a l'inici"],

    "Iniciar sesión · projo": ["Sign in · projo", "Connexion · projo", "Inicia la sessió · projo"],
    "Guarda las clases que te interesan y vuelve a ver las anteriores. Para seguir la clase de hoy nunca necesitas cuenta.": ["Keep the lectures of classes you save, and see past ones. You never need an account to follow today's lecture.", "Garde les cours qui t'intéressent et revois les anciens. Pour suivre le cours du jour, tu n'as jamais besoin de compte.", "Guarda les classes que t'interessen i torna a veure les anteriors. Per seguir la classe d'avui mai no et cal compte."],
    "Las cuentas todavía no están abiertas en esta versión de projo. Puedes entrar en cualquier clase con su código desde la": ["Accounts aren't open yet in this version of projo. You can still join any class with its code on the", "Les comptes ne sont pas encore ouverts dans cette version de projo. Tu peux rejoindre n'importe quel cours avec son code depuis la", "Els comptes encara no estan oberts en aquesta versió de projo. Pots entrar a qualsevol classe amb el seu codi des de la"],
    "página de inicio": ["start page", "page d'accueil", "pàgina d'inici"],

    "Página no encontrada · projo": ["Page not found · projo", "Page introuvable · projo", "Pàgina no trobada · projo"],
    "Esta página no existe": ["This page doesn't exist", "Cette page n'existe pas", "Aquesta pàgina no existeix"],
    "Puede que el enlace esté mal o sea antiguo. Si quieres entrar en una clase, escribe en la página de inicio el código que aparece en la pantalla del profe.": ["The link may be wrong or old. If you're trying to join a class, type the code from the teacher's screen on the start page.", "Le lien est peut-être faux ou ancien. Pour rejoindre un cours, tape sur la page d'accueil le code affiché par le prof.", "Potser l'enllaç és incorrecte o antic. Si vols entrar en una classe, escriu a la pàgina d'inici el codi que apareix a la pantalla del profe."],
    "Ir al inicio": ["Go to the start", "Aller à l'accueil", "Vés a l'inici"],

    // Mensajes de las casillas y del QR ({c} es el código)
    "Buscando la clase {c}…": ["Looking for class {c}…", "Recherche du cours {c}…", "Buscant la classe {c}…"],
    "Parece que no tienes conexión. Revísala y pulsa Intro para volver a intentarlo.": ["You seem to be offline. Check your connection and press Enter to try again.", "Tu sembles hors ligne. Vérifie ta connexion et appuie sur Entrée pour réessayer.", "Sembla que no tens connexió. Revisa-la i prem Retorn per tornar-ho a provar."],
    "El servidor no responde ahora mismo y no podemos abrir la clase {c}. Pulsa Intro para volver a intentarlo en un momento.": ["The server isn't answering right now, so we can't open class {c}. Press Enter to try again in a moment.", "Le serveur ne répond pas pour l'instant, impossible d'ouvrir le cours {c}. Appuie sur Entrée pour réessayer dans un moment.", "El servidor no respon ara mateix i no podem obrir la classe {c}. Prem Retorn per tornar-ho a provar d'aquí a una estona."],
    "Ninguna clase usa el código {c}. Mira el código en la pantalla del profe y vuelve a escribirlo.": ["No class uses the code {c}. Check the code on the teacher's screen and type it again.", "Aucun cours n'utilise le code {c}. Regarde le code affiché par le prof et retape-le.", "Cap classe no fa servir el codi {c}. Mira el codi a la pantalla del profe i torna'l a escriure."],
    "La clase {c} existe, pero la vista en directo todavía no está conectada en esta versión.": ["Class {c} is there, but the live view isn't connected yet in this version.", "Le cours {c} existe, mais la vue en direct n'est pas encore branchée dans cette version.", "La classe {c} existeix, però la vista en directe encara no està connectada en aquesta versió."],
    "¡Encontrada! Abriendo la clase {c}…": ["Found it. Opening class {c}…", "Trouvé ! Ouverture du cours {c}…", "Trobada! Obrint la classe {c}…"],
    "Este navegador no puede escanear aquí. Abre la cámara del móvil y apunta al código QR.": ["This browser can't scan here. Open your phone's camera app and point it at the QR code instead.", "Ce navigateur ne peut pas scanner ici. Ouvre l'appareil photo de ton téléphone et vise le QR code.", "Aquest navegador no pot escanejar aquí. Obre la càmera del mòbil i apunta al codi QR."],
    "No hemos podido usar la cámara. Dale permiso o escribe el código abajo.": ["We couldn't use the camera. Allow camera access, or type the code below.", "Impossible d'utiliser la caméra. Autorise-la ou tape le code ci-dessous.", "No hem pogut fer servir la càmera. Dona-li permís o escriu el codi a sota."],
    "No se ha podido encender la cámara. Escribe el código abajo.": ["We couldn't start the camera. Type the code below instead.", "La caméra n'a pas pu démarrer. Tape le code ci-dessous.", "No s'ha pogut engegar la càmera. Escriu el codi a sota."],
    "Ese QR no es de una clase de projo. Prueba con el código de la pantalla del profe.": ["That QR code isn't a projo class. Try the code on the teacher's screen.", "Ce QR n'est pas un cours projo. Essaie le code affiché par le prof.", "Aquest QR no és d'una classe de projo. Prova amb el codi de la pantalla del profe."],
    "escribe a {mail} y la borramos.": ["write to {mail} and we'll delete it.", "écris à {mail} et nous le supprimons.", "escriu a {mail} i l'esborrem."],
    "Idioma": ["Language", "Langue", "Idioma"],
    // ---- En directo: alumno y profe ----
    "Clase en directo · projo": ["Live class · projo", "Cours en direct · projo", "Classe en directe · projo"],
    "Salir": ["Leave", "Quitter", "Surt"],
    "Cargando la clase…": ["Loading the class…", "Chargement du cours…", "Carregant la classe…"],
    "Sin emisión": ["Not live", "Pas en direct", "Sense emissió"],
    "En directo": ["Live", "En direct", "En directe"],
    "Diapositivas": ["Slides", "Diapos", "Diapositives"],
    "Esperando la primera diapositiva": ["Waiting for the first slide", "En attente de la première diapo", "Esperant la primera diapositiva"],
    "Aparecerá aquí en cuanto el profe comparta su pantalla.": ["It'll show up here as soon as the teacher shares their screen.", "Elle apparaîtra ici dès que le prof partagera son écran.", "Apareixerà aquí tan bon punt el profe comparteixi la pantalla."],
    "Ver en pantalla completa": ["View full screen", "Voir en plein écran", "Mostra a pantalla completa"],
    "Diapositiva anterior": ["Previous slide", "Diapo précédente", "Diapositiva anterior"],
    "Diapositiva siguiente": ["Next slide", "Diapo suivante", "Diapositiva següent"],
    "Volver al directo": ["Back to live", "Revenir au direct", "Torna al directe"],
    "Todas las diapositivas": ["All slides", "Toutes les diapos", "Totes les diapositives"],
    "Lo que dice el profe": ["What the teacher says", "Ce que dit le prof", "El que diu el profe"],
    "Cambiar el tamaño del texto": ["Change text size", "Changer la taille du texte", "Canvia la mida del text"],
    "Cuando el profe hable, sus palabras irán apareciendo aquí.": ["When the teacher speaks, their words will appear here.", "Quand le prof parlera, ses mots apparaîtront ici.", "Quan el profe parli, les seves paraules aniran apareixent aquí."],
    "Ir a lo último": ["Jump to latest", "Aller au plus récent", "Ves a l'últim"],
    "Diapositiva {n}": ["Slide {n}", "Diapo {n}", "Diapositiva {n}"],
    "{a} de {b}": ["{a} of {b}", "{a} sur {b}", "{a} de {b}"],
    "Ver la diapositiva de este momento": ["See the slide from this moment", "Voir la diapo de ce moment", "Mostra la diapositiva d'aquest moment"],
    "El profe ha borrado esta clase.": ["The teacher deleted this class.", "Le prof a supprimé ce cours.", "El profe ha esborrat aquesta classe."],
    "Sin conexión. Volveremos a conectar en cuanto vuelva.": ["You're offline. We'll reconnect as soon as you're back.", "Pas de connexion. On se reconnecte dès qu'elle revient.", "Sense connexió. Tornarem a connectar tan bon punt torni."],
    "Se ha cortado la conexión. Reconectando…": ["Connection lost. Reconnecting…", "Connexion coupée. Reconnexion…", "S'ha tallat la connexió. Reconnectant…"],
    "El servidor no responde. Lo volvemos a intentar…": ["The server isn't answering. Trying again…", "Le serveur ne répond pas. On réessaie…", "El servidor no respon. Ho tornem a provar…"],
    "Esta clase no existe": ["This class doesn't exist", "Ce cours n'existe pas", "Aquesta classe no existeix"],
    "Ninguna clase usa el código {c}. Revisa el código en la pantalla del profe.": ["No class uses the code {c}. Check the code on the teacher's screen.", "Aucun cours n'utilise le code {c}. Vérifie le code sur l'écran du prof.", "Cap classe fa servir el codi {c}. Revisa el codi a la pantalla del profe."],
    "Escribir otro código": ["Type another code", "Taper un autre code", "Escriu un altre codi"],
    "Dar clase · projo": ["Teach · projo", "Donner cours · projo", "Fer classe · projo"],
    "Empieza una clase": ["Start a class", "Lance un cours", "Comença una classe"],
    "Ponle un nombre y te damos un código para tus alumnos. El código no cambia, así que sirve para todo el curso.": ["Give it a name and you get a code for your students. The code never changes, so it works all year.", "Donne-lui un nom et tu reçois un code pour tes élèves. Le code ne change pas : il sert toute l'année.", "Posa-li un nom i et donem un codi per als alumnes. El codi no canvia, així que serveix per a tot el curs."],
    "Nombre de la clase": ["Class name", "Nom du cours", "Nom de la classe"],
    "Crear la clase": ["Create the class", "Créer le cours", "Crea la classe"],
    "Tus clases": ["Your classes", "Tes cours", "Les teves classes"],
    "← Tus clases": ["← Your classes", "← Tes cours", "← Les teves classes"],
    "Se guardan en este navegador. Si lo borras o cambias de ordenador, crea la clase de nuevo.": ["They're saved in this browser. If you clear it or switch computers, create the class again.", "Ils sont enregistrés dans ce navigateur. Si tu l'effaces ou changes d'ordinateur, recrée le cours.", "Es guarden en aquest navegador. Si l'esborres o canvies d'ordinador, torna a crear la classe."],
    "Código para entrar": ["Code to join", "Code pour entrer", "Codi per entrar"],
    "Tus alumnos entran con": ["Your students join with", "Tes élèves entrent avec", "Els teus alumnes entren amb"],
    "o en": ["or at", "ou sur", "o a"],
    "Dirección para los móviles": ["Address for phones", "Adresse pour les téléphones", "Adreça per als mòbils"],
    "Mostrar en el proyector": ["Show on the projector", "Afficher au projecteur", "Mostra al projector"],
    "Copiar enlace": ["Copy link", "Copier le lien", "Copia l'enllaç"],
    "¡Copiado!": ["Copied!", "Copié !", "Copiat!"],
    "Copia este enlace:": ["Copy this link:", "Copie ce lien :", "Copia aquest enllaç:"],
    "Durante la clase": ["During class", "Pendant le cours", "Durant la classe"],
    "Pantalla": ["Screen", "Écran", "Pantalla"],
    "Comparte la ventana de tus diapositivas. Cuando cambies de diapositiva, se envía sola.": ["Share the window with your slides. When you change slides, it's sent automatically.", "Partage la fenêtre de tes diapos. Quand tu changes de diapo, elle part toute seule.", "Comparteix la finestra de les diapositives. Quan canviïs de diapositiva, s'envia sola."],
    "Compartir pantalla": ["Share screen", "Partager l'écran", "Comparteix la pantalla"],
    "Dejar de compartir": ["Stop sharing", "Arrêter le partage", "Deixa de compartir"],
    "Compartiendo. Cada diapositiva nueva se envía sola.": ["Sharing. Each new slide is sent automatically.", "Partage en cours. Chaque nouvelle diapo part toute seule.", "Compartint. Cada diapositiva nova s'envia sola."],
    "No se ha podido compartir la pantalla.": ["Couldn't share the screen.", "Impossible de partager l'écran.", "No s'ha pogut compartir la pantalla."],
    "Enviar esta diapositiva ya": ["Send this slide now", "Envoyer cette diapo maintenant", "Envia aquesta diapositiva ara"],
    "Enviar sola al cambiar": ["Send automatically on change", "Envoyer seule au changement", "Envia-la sola en canviar"],
    "No se ha podido enviar la diapositiva. Lo volvemos a intentar.": ["Couldn't send the slide. We'll try again.", "Impossible d'envoyer la diapo. On réessaie.", "No s'ha pogut enviar la diapositiva. Ho tornem a provar."],
    "Micro": ["Mic", "Micro", "Micro"],
    "Lo que digas aparece escrito en los móviles.": ["What you say shows up as text on phones.", "Ce que tu dis s'affiche par écrit sur les téléphones.", "El que diguis apareix escrit als mòbils."],
    "Idioma en el que hablas": ["Language you speak", "Langue dans laquelle tu parles", "Idioma en què parles"],
    "Activar el micro": ["Turn on the mic", "Activer le micro", "Activa el micro"],
    "Apagar el micro": ["Turn off the mic", "Couper le micro", "Apaga el micro"],
    "Escuchando. Habla con normalidad.": ["Listening. Speak normally.", "À l'écoute. Parle normalement.", "Escoltant. Parla amb normalitat."],
    "El navegador no deja usar el micro. Dale permiso en la barra de direcciones.": ["The browser won't let us use the mic. Allow it in the address bar.", "Le navigateur bloque le micro. Autorise-le dans la barre d'adresse.", "El navegador no deixa fer servir el micro. Dona-li permís a la barra d'adreces."],
    "El servicio de voz a texto no responde. Revisa la conexión a internet.": ["The speech-to-text service isn't answering. Check your internet connection.", "Le service de transcription ne répond pas. Vérifie la connexion internet.", "El servei de veu a text no respon. Revisa la connexió a internet."],
    "No encontramos ningún micro en este ordenador.": ["We can't find a microphone on this computer.", "Aucun micro trouvé sur cet ordinateur.", "No trobem cap micro en aquest ordinador."],
    "Este navegador no pasa la voz a texto. Usa Chrome o Edge, o escribe las frases abajo.": ["This browser can't turn speech into text. Use Chrome or Edge, or type below.", "Ce navigateur ne transcrit pas la voix. Utilise Chrome ou Edge, ou écris en dessous.", "Aquest navegador no passa la veu a text. Fes servir Chrome o Edge, o escriu a sota."],
    "Escribir una frase": ["Write a sentence", "Écrire une phrase", "Escriu una frase"],
    "O escribe una frase y pulsa Intro": ["Or type a sentence and press Enter", "Ou écris une phrase et appuie sur Entrée", "O escriu una frase i prem Intro"],
    "Enviar": ["Send", "Envoyer", "Envia"],
    "No se ha podido enviar la frase.": ["Couldn't send the sentence.", "Impossible d'envoyer la phrase.", "No s'ha pogut enviar la frase."],
    "alumnos conectados": ["students connected", "élèves connectés", "alumnes connectats"],
    "alumno conectado": ["student connected", "élève connecté", "alumne connectat"],
    "diapositivas": ["slides", "diapos", "diapositives"],
    "frases": ["sentences", "phrases", "frases"],
    "Ver lo que ven los alumnos": ["See what students see", "Voir ce que voient les élèves", "Mira el que veuen els alumnes"],
    "Terminar la clase": ["End the class", "Terminer le cours", "Acaba la classe"],
    "Clase terminada. Todo queda guardado para que tus alumnos lo repasen.": ["Class ended. Everything stays saved so your students can review it.", "Cours terminé. Tout reste enregistré pour que tes élèves révisent.", "Classe acabada. Tot queda guardat perquè els alumnes ho repassin."],
    "Más opciones": ["More options", "Plus d'options", "Més opcions"],
    "Cambiar el nombre": ["Rename", "Renommer", "Canvia el nom"],
    "Guardar": ["Save", "Enregistrer", "Desa"],
    "Nombre cambiado.": ["Name changed.", "Nom modifié.", "Nom canviat."],
    "No se ha podido cambiar el nombre.": ["Couldn't change the name.", "Impossible de changer le nom.", "No s'ha pogut canviar el nom."],
    "Borrar la clase y todo lo guardado": ["Delete the class and everything saved", "Supprimer le cours et tout ce qui est enregistré", "Esborra la classe i tot el que s'ha guardat"],
    "¿Borrar «{n}» con todas sus diapositivas y frases? No se puede deshacer.": ["Delete “{n}” with all its slides and sentences? This can't be undone.", "Supprimer « {n} » avec toutes ses diapos et phrases ? C'est irréversible.", "Vols esborrar «{n}» amb totes les diapositives i frases? No es pot desfer."],
    "No se ha podido borrar la clase.": ["Couldn't delete the class.", "Impossible de supprimer le cours.", "No s'ha pogut esborrar la classe."],
    "Entra en la clase desde tu móvil": ["Join the class from your phone", "Rejoins le cours depuis ton téléphone", "Entra a la classe des del mòbil"],
    "Código": ["Code", "Code", "Codi"],
    "Cerrar (Esc)": ["Close (Esc)", "Fermer (Échap)", "Tanca (Esc)"],
    "Los móviles tienen que estar en la misma wifi que este ordenador.": ["Phones need to be on the same Wi-Fi as this computer.", "Les téléphones doivent être sur le même wifi que cet ordinateur.", "Els mòbils han d'estar a la mateixa wifi que aquest ordinador."],
    "Este ordenador no está conectado a ninguna red. Los móviles no podrán entrar hasta que lo conectes a la misma wifi que ellos.": ["This computer isn't on any network. Phones can't join until you connect it to the same Wi-Fi.", "Cet ordinateur n'est connecté à aucun réseau. Les téléphones ne pourront pas entrer tant qu'il n'est pas sur le même wifi.", "Aquest ordinador no està connectat a cap xarxa. Els mòbils no podran entrar fins que el connectis a la mateixa wifi."],
    "Para compartir la pantalla, abre projo en este ordenador como http://localhost:{p}.": ["To share your screen, open projo on this computer as http://localhost:{p}.", "Pour partager l'écran, ouvre projo sur cet ordinateur via http://localhost:{p}.", "Per compartir la pantalla, obre projo en aquest ordinador com a http://localhost:{p}."],
    "No hemos podido crear la clase: el servidor no responde. ¿Está en marcha «node servidor.js»?": ["We couldn't create the class: the server isn't answering. Is “node servidor.js” running?", "Impossible de créer le cours : le serveur ne répond pas. « node servidor.js » est-il lancé ?", "No hem pogut crear la classe: el servidor no respon. Està en marxa «node servidor.js»?"],
    "Esa clase ya no existe en el servidor.": ["That class no longer exists on the server.", "Ce cours n'existe plus sur le serveur.", "Aquesta classe ja no existeix al servidor."],
    "La llave de esta clase no es válida en este navegador.": ["This class's key isn't valid in this browser.", "La clé de ce cours n'est pas valide dans ce navigateur.", "La clau d'aquesta classe no és vàlida en aquest navegador."],
    "Esta clase no está guardada en este navegador.": ["This class isn't saved in this browser.", "Ce cours n'est pas enregistré dans ce navigateur.", "Aquesta classe no està guardada en aquest navegador."],
    "Por ejemplo: Biología 2.º B": ["For example: Biology, Year 10", "Par exemple : Biologie 2nde B", "Per exemple: Biologia 2n B"],
    "Soy profe": ["I'm a teacher", "Je suis prof", "Soc profe"],
    "El código de tu clase no cambia. Con él puedes volver cuando quieras a repasar lo que se dijo.": ["Your class code never changes. Use it to come back any time and go over what was said.", "Le code de ton cours ne change pas. Avec lui, reviens quand tu veux relire ce qui s'est dit.", "El codi de la teva classe no canvia. Amb ell pots tornar quan vulguis a repassar el que es va dir."],
    "Volver a una clase": ["Back to a class", "Revenir à un cours", "Torna a una classe"],
    "Conectando…": ["Connecting…", "Connexion…", "Connectant…"],
    "Clase terminada": ["Class over", "Cours terminé", "Classe acabada"],
    "Aún no ha empezado": ["Not started yet", "Pas encore commencé", "Encara no ha començat"],
    "En esta clase no se guardó texto.": ["No text was saved for this class.", "Aucun texte n'a été enregistré pour ce cours.", "En aquesta classe no es va guardar text."],
    "Ir a la última": ["Go to the last one", "Aller à la dernière", "Ves a l'última"],
    "Diapositiva borrada": ["Deleted slide", "Diapo supprimée", "Diapositiva esborrada"],
    "Antes de la primera diapositiva": ["Before the first slide", "Avant la première diapo", "Abans de la primera diapositiva"],
    "Clase borrada": ["Class deleted", "Cours supprimé", "Classe esborrada"],
    "Sin clase": ["No class", "Pas de cours", "Sense classe"],
    "Sin emitir": ["Off air", "Hors antenne", "Sense emetre"],
    "Ya enviadas": ["Already sent", "Déjà envoyées", "Ja enviades"],
    "· ¿se ha colado algo? Bórralo con la × y desaparece de todos los móviles": ["· something slipped in? Remove it with the × and it's gone from every phone", "· quelque chose s'est glissé ? Supprime-le avec la × : il disparaît de tous les téléphones", "· s'ha colat alguna cosa? Esborra-la amb la × i desapareix de tots els mòbils"],
    "Se han creado muchas clases seguidas desde esta red. Espera un rato y vuelve a probar.": ["Too many classes were created from this network in a row. Wait a while and try again.", "Trop de cours ont été créés d'affilée depuis ce réseau. Attends un peu et réessaie.", "S'han creat moltes classes seguides des d'aquesta xarxa. Espera una estona i torna-ho a provar."],
    "El servidor no ha podido guardar la clase. Revisa que quede espacio en el disco.": ["The server couldn't save the class. Check there's disk space left.", "Le serveur n'a pas pu enregistrer le cours. Vérifie qu'il reste de la place sur le disque.", "El servidor no ha pogut guardar la classe. Revisa que quedi espai al disc."],
    "Este navegador no deja guardar la llave de la clase. No cierres esta pestaña hasta terminar: después no podrás volver a este panel.": ["This browser won't save the class key. Don't close this tab until you're done: you won't be able to get back to this panel.", "Ce navigateur n'enregistre pas la clé du cours. Ne ferme pas cet onglet avant la fin : tu ne pourras plus revenir à ce panneau.", "Aquest navegador no deixa guardar la clau de la classe. No tanquis aquesta pestanya fins que acabis: després no podràs tornar a aquest tauler."],
    "Clase terminada. Tus alumnos pueden repasarla con el mismo código.": ["Class ended. Your students can go over it with the same code.", "Cours terminé. Tes élèves peuvent le revoir avec le même code.", "Classe acabada. Els alumnes la poden repassar amb el mateix codi."],
    "Borrar la diapositiva {n}": ["Delete slide {n}", "Supprimer la diapo {n}", "Esborra la diapositiva {n}"],
    "No se ha podido borrar la diapositiva.": ["Couldn't delete the slide.", "Impossible de supprimer la diapo.", "No s'ha pogut esborrar la diapositiva."],
    // ---- Página de profes y privacidad actualizadas ----
    "Crea una clase": ["Create a class", "Crée un cours", "Crea una classe"],
    "Empezar una clase": ["Start a class", "Lancer un cours", "Comença una classe"],
    "No hace falta cuenta: tu navegador guarda la llave de tus clases. Tus alumnos entran con el código.": ["No account needed: your browser keeps the key to your classes. Students join with the code.", "Pas besoin de compte : ton navigateur garde la clé de tes cours. Tes élèves entrent avec le code.", "No cal compte: el navegador guarda la clau de les teves classes. Els alumnes entren amb el codi."],
    "projo envía cada diapositiva nueva y convierte tu voz en texto. Después puedes borrar la clase cuando quieras.": ["projo sends each new slide and turns your voice into text. You can delete the class whenever you like.", "projo envoie chaque nouvelle diapo et transforme ta voix en texte. Tu peux supprimer le cours quand tu veux.", "projo envia cada diapositiva nova i converteix la teva veu en text. Després pots esborrar la classe quan vulguis."],
    "Desde Chrome o Edge, como en una videollamada. Pon el código y el QR en el proyector.": ["From Chrome or Edge, like a video call. Put the code and QR on the projector.", "Depuis Chrome ou Edge, comme en visio. Affiche le code et le QR au projecteur.", "Des de Chrome o Edge, com en una videotrucada. Posa el codi i el QR al projector."],
    "No hay cuentas: el navegador del profe guarda una llave secreta para su clase. A los alumnos no les pedimos nada.": ["There are no accounts: the teacher's browser keeps a secret key for their class. We ask students for nothing.", "Il n'y a pas de comptes : le navigateur du prof garde une clé secrète pour son cours. On ne demande rien aux élèves.", "No hi ha comptes: el navegador del profe guarda una clau secreta per a la seva classe. Als alumnes no els demanem res."],
    "Para pasar la voz a texto se usa el reconocimiento de voz del navegador del profe (en Chrome, lo procesa Google).": ["Speech-to-text uses the teacher's browser speech recognition (in Chrome, Google processes it).", "La transcription utilise la reconnaissance vocale du navigateur du prof (dans Chrome, c'est Google qui la traite).", "Per passar la veu a text es fa servir el reconeixement de veu del navegador del profe (a Chrome, el processa Google)."],
    "El profe puede borrar su clase entera, con todas las diapositivas y frases, desde «Más opciones» en su panel.": ["The teacher can delete the whole class, with all slides and sentences, from “More options” in their panel.", "Le prof peut supprimer tout le cours, avec toutes les diapos et phrases, depuis « Plus d'options » dans son panneau.", "El profe pot esborrar la classe sencera, amb totes les diapositives i frases, des de «Més opcions» al seu tauler."],
  };

  var IDX = { en: 0, fr: 1, ca: 2 };
  // En francés el espacio antes de ? ! : ; no debe partir la línea
  Object.keys(D).forEach(function (k) { D[k][1] = D[k][1].replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"); });
  var supported = LANGS.map(function (l) { return l.code; });

  function pick() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && supported.indexOf(q) >= 0) { try { localStorage.setItem("projo-lang", q); } catch (e) {} return q; }
    try { var s = localStorage.getItem("projo-lang"); if (s && supported.indexOf(s) >= 0) return s; } catch (e) {}
    var nav = navigator.languages || [navigator.language || "es"];
    for (var i = 0; i < nav.length; i++) {
      var c = String(nav[i]).slice(0, 2).toLowerCase();
      if (supported.indexOf(c) >= 0) return c;
    }
    return "es";
  }
  var lang = pick();

  function T(s, vars) {
    var out = s;
    if (lang !== "es" && D[s]) out = D[s][IDX[lang]];
    if (vars) Object.keys(vars).forEach(function (k) { out = out.split("{" + k + "}").join(vars[k]); });
    return out;
  }
  window.PROJO_LANG = lang;
  window.PROJO_T = T;

  // Traducir la página ya escrita (texto y atributos)
  document.documentElement.lang = lang;
  if (lang !== "es") {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var raw = n.nodeValue, key = raw.trim();
      if (!key || !D[key]) return;
      n.nodeValue = raw.replace(key, D[key][IDX[lang]]);
    });
    document.querySelectorAll("[placeholder]").forEach(function (el) {
      var v = el.getAttribute("placeholder");
      if (D[v]) el.setAttribute("placeholder", D[v][IDX[lang]]);
    });
    document.querySelectorAll("[aria-label]").forEach(function (el) {
      var v = el.getAttribute("aria-label");
      if (D[v]) el.setAttribute("aria-label", D[v][IDX[lang]]);
    });
    var md = document.querySelector('meta[name="description"]');
    if (md && D[md.content]) md.content = D[md.content][IDX[lang]];
    if (D[document.title]) document.title = D[document.title][IDX[lang]];
  }

  // ---------- Selector de idioma ----------
  var bar = document.querySelector(".topbar");
  if (!bar) return;
  var actions = document.createElement("div");
  actions.className = "top-actions";
  var existing = bar.querySelector(".link-quiet");

  var wrap = document.createElement("div");
  wrap.className = "lang";
  var current = LANGS.filter(function (l) { return l.code === lang; })[0];
  var globe = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3z"/></svg>';
  var chev = '<svg class="lang-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  var check = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  wrap.innerHTML =
    '<button type="button" class="lang-btn" aria-haspopup="menu" aria-expanded="false" aria-label="' + T("Idioma") + ': ' + current.name + '">' +
      globe + '<span class="lang-code">' + lang.toUpperCase() + "</span>" + chev +
    "</button>" +
    '<div class="lang-menu" role="menu" aria-label="' + T("Idioma") + '">' +
      '<p class="lang-title" aria-hidden="true">' + T("Idioma") + "</p>" +
      LANGS.map(function (l) {
        var on = l.code === lang;
        return '<button type="button" role="menuitemradio" aria-checked="' + on + '" class="lang-item" data-lang="' + l.code + '" lang="' + l.code + '">' +
          '<span class="lang-tag">' + l.code.toUpperCase() + "</span>" +
          '<span class="lang-name">' + l.name + "</span>" +
          '<span class="lang-check">' + (on ? check : "") + "</span></button>";
      }).join("") +
    "</div>";

  actions.appendChild(wrap);
  if (existing) actions.appendChild(existing);
  bar.appendChild(actions);

  var btn = wrap.querySelector(".lang-btn");
  var menu = wrap.querySelector(".lang-menu");
  var items = Array.prototype.slice.call(menu.querySelectorAll(".lang-item"));

  function open() {
    wrap.classList.add("open");
    btn.setAttribute("aria-expanded", "true");
    var cur = menu.querySelector('[aria-checked="true"]') || items[0];
    setTimeout(function () { cur.focus(); }, 0);
  }
  function close(refocus) {
    if (!wrap.classList.contains("open")) return;
    wrap.classList.remove("open");
    btn.setAttribute("aria-expanded", "false");
    if (refocus) btn.focus();
  }
  btn.addEventListener("click", function () { wrap.classList.contains("open") ? close(false) : open(); });
  document.addEventListener("pointerdown", function (e) { if (!wrap.contains(e.target)) close(false); });
  wrap.addEventListener("keydown", function (e) {
    var i = items.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); close(true); }
    else if (e.key === "ArrowDown") { e.preventDefault(); if (!wrap.classList.contains("open")) open(); else items[(i + 1) % items.length].focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (!wrap.classList.contains("open")) open(); else items[(i - 1 + items.length) % items.length].focus(); }
    else if (e.key === "Tab" && wrap.classList.contains("open")) close(false);
  });
  items.forEach(function (it) {
    it.addEventListener("click", function () {
      var code = it.dataset.lang;
      if (code === lang) { close(true); return; }
      try { localStorage.setItem("projo-lang", code); } catch (e) {}
      items.forEach(function (x) { x.setAttribute("aria-checked", x === it ? "true" : "false"); x.querySelector(".lang-check").innerHTML = x === it ? check : ""; });
      wrap.querySelector(".lang-code").textContent = code.toUpperCase();
      // Pequeña pausa para ver la marca y luego la página se recarga en el idioma nuevo
      setTimeout(function () {
        document.documentElement.classList.add("leaving");
        setTimeout(function () {
          var u = new URL(location.href);
          u.searchParams.delete("lang");
          if (u.toString() === location.href) location.reload(); else location.replace(u.toString());
        }, 180);
      }, 140);
    });
  });
})();
