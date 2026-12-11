(() => {
  const keys = 'gabriel-preferences-v1';
  const lines = `
home|Inicio|Home|Start
brand|Centro de estudio Gabriel|Gabriel Study Centre|Lernzentrum Gabriel
subjects|Asignaturas|Subjects|Fächer
skip|Saltar al contenido|Skip to content|Zum Inhalt springen
notes|Apuntes|Study notes|Lernunterlagen
keyIdeas|Ideas clave|Key ideas|Kernaussagen
quiz|Examen|Exam|Prüfung
legacyQuiz|Práctica original|Original practice|Ursprüngliche Übungen
aula|Aula|Learning hub|Lernbereich
study|Estudiar|Study|Lernen
dashboard|Mi progreso|My progress|Mein Lernstand
teacher|Panel docente|Teacher workspace|Lehrbereich
research|Investigación|Research|Forschung
resources|Recursos|Resources|Materialien
settings|Configuración|Settings|Einstellungen
searchNotes|Buscar en apuntes|Search study notes|Lernunterlagen durchsuchen
searchAll|Buscar en todos los apuntes|Search all study notes|Alle Lernunterlagen durchsuchen
query|Palabra clave o pregunta|Keyword or question|Suchwort oder Frage
closeSearch|Cerrar buscador|Close search|Suche schließen
search|Buscar|Search|Suchen
subject|Asignatura|Subject|Fach
allSubjects|Todas las asignaturas|All subjects|Alle Fächer
topic|Tema o apartado|Topic or section|Thema oder Abschnitt
allTopics|Todos los apartados|All sections|Alle Abschnitte
searching|Buscando en los apuntes…|Searching study notes…|Lernunterlagen werden durchsucht…
results|Resultados mostrados|Results shown|Angezeigte Ergebnisse
noMatches|No se encontraron coincidencias relevantes. Prueba con otros términos.|No relevant matches. Try different terms.|Keine passenden Treffer. Versuche andere Suchbegriffe.
twoChars|Escribe al menos dos caracteres.|Enter at least two characters.|Gib mindestens zwei Zeichen ein.
extractive|Asistente extractivo|Extractive study assistant|Extraktiver Lernassistent
extractiveHelp|Encuentra citas de los apuntes con enlaces a su contexto.|Find excerpts from the notes with links to their context.|Zitate aus den Lernunterlagen mit Links zum Kontext finden.
sourceError|No se pudieron consultar algunos apuntes. Vuelve a intentarlo.|Some study notes could not be loaded. Try again.|Einige Lernunterlagen konnten nicht geladen werden. Versuche es erneut.
mode|Modalidad|Mode|Lernmodus
learn|Aprendizaje|Learning|Lernen
exam|Examen|Exam|Prüfung
review|Repaso de errores|Review mistakes|Fehler wiederholen
custom|Personalizado|Custom|Benutzerdefiniert
diagnostic|Diagnóstico|Baseline assessment|Eingangserhebung
final|Evaluación final|Final assessment|Abschlusstest
retention|Prueba de retención|Retention assessment|Behaltenstest
quantity|Preguntas|Questions|Fragen
difficulty|Dificultad|Difficulty|Schwierigkeit
starter|Inicial|Introductory|Einführung
core|Intermedia|Intermediate|Mittel
advanced|Avanzada|Advanced|Fortgeschritten
format|Tipo de ejercicio|Exercise type|Aufgabentyp
choice|Opción múltiple|Multiple choice|Mehrfachauswahl
boolean|Verdadero o falso|True or false|Wahr oder falsch
fill|Completar|Fill in the blank|Lückentext
match|Relacionar|Matching|Zuordnen
classify|Clasificar|Classification|Klassifizieren
open|Desarrollo|Extended response|Freie Antwort
true|Verdadero|True|Wahr
false|Falso|False|Falsch
all|Todos|All|Alle
timer|Temporizador (minutos, 0 desactivado)|Timer (minutes, 0 off)|Zeitlimit (Minuten, 0 aus)
shuffle|Mezclar preguntas y opciones|Shuffle questions and options|Fragen und Optionen mischen
start|Iniciar intento|Start attempt|Versuch starten
resume|Continuar intento|Resume attempt|Versuch fortsetzen
finish|Finalizar intento|Finish attempt|Versuch abschließen
discard|Descartar intento en curso|Discard current attempt|Aktuellen Versuch verwerfen
confirmDiscard|¿Descartar el intento en curso de este perfil?|Discard the current attempt for this profile?|Aktuellen Versuch dieses Profils verwerfen?
confirmFinish|¿Finalizar el intento? Las preguntas pendientes se registrarán en blanco.|Finish the attempt? Pending questions will be recorded as blank.|Versuch abschließen? Offene Fragen werden als unbeantwortet erfasst.
available|Actividades disponibles|Available activities|Verfügbare Aufgaben
none|Todavía no hay datos para mostrar.|No data to display yet.|Bisher liegen keine Daten vor.
noQuestions|No hay ejercicios con esta selección. Revisa los filtros.|No exercises match these filters.|Keine Aufgaben entsprechen diesen Filtern.
returnSetup|Volver a la configuración del intento|Back to attempt settings|Zurück zur Versuchsauswahl
previous|Anterior|Previous|Zurück
next|Siguiente|Next|Weiter
answer|Tu respuesta|Your answer|Deine Antwort
select|Elige una opción|Select an option|Wähle eine Option
check|Comprobar respuesta|Check answer|Antwort prüfen
correct|Correcta|Correct|Richtig
wrong|Incorrecta|Incorrect|Falsch
blank|En blanco|Blank|Unbeantwortet
manual|Revisión orientativa|Guided review|Orientierende Auswertung
solution|Solución orientativa|Suggested solution|Lösungshinweis
saved|Guardado en este dispositivo.|Saved on this device.|Auf diesem Gerät gespeichert.
storageError|No se pudo guardar. Comprueba el espacio, el formato o si otra pestaña cambió el registro. Los datos guardados se conservan.|Could not save. Check storage, file format or changes made in another tab. Saved data is preserved.|Speichern fehlgeschlagen. Prüfe Speicherplatz, Format oder Änderungen in einem anderen Tab. Gespeicherte Daten bleiben erhalten.
bankError|No se pudo cargar el banco de preguntas.|The question bank could not load.|Die Aufgabensammlung konnte nicht geladen werden.
changedBank|El banco cambió. Puedes exportar el intento antes de descartarlo.|The bank has changed. You can export the attempt before discarding it.|Die Aufgabensammlung wurde geändert. Der Versuch kann vor dem Verwerfen exportiert werden.
observed|Registrado en el aula|Recorded in the learning hub|Im Lernbereich erfasst
reported|Comunicado|Reported|Mitgeteilt
reconstructed|Reconstruido|Reconstructed|Rekonstruiert
example|De ejemplo|Example|Beispiel
legacy|Histórico sin procedencia verificable|Historical, provenance unverified|Historisch, Herkunft ungeprüft
simulated|Simulado|Simulated|Simuliert
history|Historial de intentos|Attempt history|Versuchsverlauf
date|Fecha|Date|Datum
mark|Nota /10|Score /10|Note /10
right|Aciertos|Correct answers|Richtige Antworten
errors|Errores|Mistakes|Fehler
source|Procedencia|Provenance|Herkunft
version|Versión del banco|Bank version|Version der Aufgabensammlung
materialsVersion|Versión de apuntes|Study notes version|Version der Lernunterlagen
legacyData|Resultados anteriores y recuperaciones|Earlier results and recoveries|Frühere Ergebnisse und Wiederherstellungen
goals|Objetivos|Goals|Ziele
goal|Objetivo de aprendizaje|Learning goal|Lernziel
add|Añadir|Add|Hinzufügen
remove|Eliminar|Delete|Löschen
reports|Informes|Reports|Berichte
focus|Temas para reforzar|Topics to revisit|Themen zum Vertiefen
mastery|Dominio estimado|Estimated mastery|Geschätzter Lernstand
progressing|En progreso|In progress|Im Aufbau
solid|Consolidado|Consolidated|Gefestigt
needsWork|Necesita refuerzo|Needs practice|Übungsbedarf
criteria|Consolidado: al menos 3 respuestas y un 80 % de aciertos. Refuerzo: al menos 2 errores y menos del 70 % de aciertos. Solo se usan respuestas registradas en el aula.|Consolidated: at least 3 answers and 80% correct. Needs practice: at least 2 errors and under 70% correct. Only answers recorded in the hub are used.|Gefestigt: mindestens 3 Antworten und 80 % richtig. Übungsbedarf: mindestens 2 Fehler und unter 70 % richtig. Berücksichtigt werden im Lernbereich erfasste Antworten.
repeat|Errores recurrentes|Recurring errors|Wiederkehrende Fehler
path|Itinerario recomendado|Suggested learning path|Empfohlener Lernpfad
pathSteps|Consulta el apartado, practica los errores y vuelve a comprobar el tema en una evaluación posterior.|Read the section, practise missed questions, and reassess the topic later.|Lies den Abschnitt, übe fehlerhafte Aufgaben und prüfe das Thema später erneut.
cards|Flashcards|Flashcards|Lernkarten
show|Mostrar respuesta|Show answer|Antwort anzeigen
know|Lo recordé|I remembered|Gewusst
again|Volver a ver|Review again|Erneut ansehen
due|Repasos previstos|Scheduled reviews|Geplante Wiederholungen
allCaught|No quedan tarjetas pendientes en esta asignatura.|There are no cards due in this subject.|In diesem Fach sind keine Karten fällig.
profile|Perfil local|Local profile|Lokales Profil
defaultProfile|Perfil original|Original profile|Ursprüngliches Profil
profileCode|Código seudónimo (3–24 caracteres, A–Z, 0–9 y guion)|Pseudonymous code (3–24 characters, A–Z, 0–9 and hyphen)|Pseudonym (3–24 Zeichen, A–Z, 0–9 und Bindestrich)
newProfile|Crear perfil|Create profile|Profil erstellen
backup|Descargar copia personal|Download personal backup|Persönliche Sicherung laden
share|Exportar resultados para el docente|Export results for a teacher|Ergebnisse für Lehrkraft exportieren
importFile|Archivo JSON|JSON file|JSON-Datei
importNew|Importar en un perfil nuevo|Import into a new profile|In ein neues Profil importieren
combine|Combinar en el perfil activo|Merge into active profile|Mit aktivem Profil zusammenführen
includeHistorical|Incluir resultados anteriores y recuperaciones, con su procedencia|Include earlier results and recoveries with their provenance|Frühere Ergebnisse und Wiederherstellungen mit Herkunft einbeziehen
restoreOriginal|Recuperar en las rutas originales vacías|Restore to empty original pages|Auf leeren Originalseiten wiederherstellen
restoreConfirm|¿Copiar el progreso compatible a las rutas originales que todavía no tienen datos?|Copy compatible progress to original pages that have no saved data yet?|Kompatiblen Fortschritt auf Originalseiten ohne gespeicherte Daten kopieren?
restoredKeys|Registros copiados|Records copied|Kopierte Datensätze
teacherBackup|Copia privada de registros docentes|Private backup of teacher records|Private Sicherung der Lehrkraftdaten
restoreLegacy|Importar progreso de Economía v1|Import Economics v1 progress|Economics-v1-Fortschritt importieren
clear|Eliminar los datos del perfil|Delete profile data|Profildaten löschen
confirmClear|¿Eliminar los datos de este perfil? Descarga una copia si quieres conservarlos.|Delete this profile’s data? Download a backup to keep it.|Daten dieses Profils löschen? Lade bei Bedarf vorher eine Sicherung herunter.
legacyScope|Las rutas originales usan el progreso histórico del navegador. Los perfiles adicionales se aplican al aula.|Original routes use this browser’s historical progress. Additional profiles apply to the learning hub.|Die ursprünglichen Seiten verwenden den bisherigen Browserfortschritt. Weitere Profile gelten im Lernbereich.
privacy|Los datos se guardan en este navegador. Usa códigos sin nombres y comparte solo los archivos necesarios.|Data is stored in this browser. Use codes instead of names and share only necessary files.|Daten bleiben in diesem Browser. Verwende Codes statt Namen und teile nur benötigte Dateien.
localTeacher|Espacio local sin cuentas. Importa el archivo de resultados del estudiante. Su origen se conserva y el archivo carece de firma.|Local workspace without accounts. Import the student’s results file. Provenance is retained and the file is unsigned.|Lokaler Bereich ohne Konten. Importiere die Ergebnisdatei. Die Herkunft bleibt erhalten; die Datei ist unsigniert.
student|Estudiante (código)|Learner (code)|Lernende (Code)
importResults|Importar resultados|Import results|Ergebnisse importieren
teacherNote|Observación pedagógica|Teaching observation|Pädagogische Beobachtung
activity|Actividad de refuerzo|Follow-up activity|Vertiefungsaufgabe
save|Guardar|Save|Speichern
deleteStudent|Eliminar registro del estudiante|Delete learner record|Lernendendatensatz löschen
exportCsv|Exportar CSV (Excel)|Export CSV (Excel)|CSV exportieren (Excel)
exportJson|Exportar JSON|Export JSON|JSON exportieren
print|Imprimir o guardar como PDF|Print or save as PDF|Drucken oder als PDF speichern
compare|Comparaciones antes y después|Before-and-after comparisons|Vorher-Nachher-Vergleiche
compareHelp|Se compara la evaluación inicial más reciente con la final o de retención del mismo banco y los mismos temas. Un cambio de nota no demuestra causalidad.|The latest baseline is compared with a final or retention assessment for the same bank and topics. A score change does not establish causality.|Die letzte Eingangserhebung wird mit einem Abschluss- oder Behaltenstest derselben Themen und Sammlung verglichen. Eine Notenänderung belegt keine Kausalität.
researchHelp|Instrumentos locales sin validación psicométrica. Su uso con datos reales exige autorización institucional y garantías de protección de datos.|Local instruments without psychometric validation. Use with real data requires institutional approval and privacy safeguards.|Lokale Instrumente ohne psychometrische Validierung. Reale Daten erfordern institutionelle Genehmigung und Datenschutzmaßnahmen.
instrument|Instrumento|Instrument|Instrument
motivation|Motivación: tengo intención de seguir practicando (1–5)|Motivation: I intend to keep practising (1–5)|Motivation: Ich möchte weiter üben (1–5)
satisfaction|Satisfacción: las actividades me han resultado útiles (1–5)|Satisfaction: the activities were useful to me (1–5)|Zufriedenheit: Die Aufgaben waren für mich hilfreich (1–5)
observation|Observación: autonomía observada (1–5)|Observation: observed autonomy (1–5)|Beobachtung: beobachtete Selbstständigkeit (1–5)
preparation|Tiempo de preparación (minutos)|Preparation time (minutes)|Vorbereitungszeit (Minuten)
phase|Momento|Stage|Zeitpunkt
initial|Inicial|Initial|Beginn
during|Durante|During|Verlauf
value|Valor|Value|Wert
comment|Notas de contexto sin datos identificables|Context notes without identifying details|Kontextnotizen ohne identifizierende Angaben
demo|Registro de demostración|Demonstration record|Demonstrationsdatensatz
includeExtra|Incluir datos de demostración y de procedencia no verificable|Include demonstration and unverified records|Demonstrationsdaten und Datensätze ungeprüfter Herkunft einbeziehen
dictionary|Diccionario de variables|Data dictionary|Datenwörterbuch
portfolio|Presentación del proyecto|Project portfolio|Projektpräsentation
projectLead|Proyecto educativo personal de 1.º de Bachillerato, centrado en evaluación formativa, aprendizaje personalizado, materiales digitales e investigación educativa.|A personal upper-secondary education project on formative assessment, personalised learning, digital resources and educational research.|Ein persönliches Projekt für die Oberstufe zu formativer Bewertung, personalisiertem Lernen, digitalen Lernmaterialien und Bildungsforschung.
degree|Continúa la línea del TFG «Capacitando a los docentes con Inteligencia Artificial: Estrategias para la enseñanza del futuro», realizado en la Universidad de Salamanca. Las posibles prácticas en Heidelberg en 2028 y la vinculación académica siguen siendo perspectivas futuras.|It builds on the undergraduate dissertation “Empowering teachers with Artificial Intelligence: Strategies for the teaching of the future” at the University of Salamanca. A possible placement in Heidelberg in 2028 and academic collaboration are future prospects.|Es knüpft an die Bachelorarbeit „Lehrkräfte mit künstlicher Intelligenz befähigen: Strategien für den Unterricht der Zukunft“ an der Universität Salamanca an. Ein mögliches Praktikum in Heidelberg 2028 und eine akademische Zusammenarbeit sind Zukunftsperspektiven.
language|Idioma|Language|Sprache
theme|Apariencia|Appearance|Darstellung
light|Claro|Light|Hell
dark|Oscuro|Dark|Dunkel
system|Del sistema|System|System
scale|Tamaño del texto|Text size|Schriftgröße
progressTitle|Tu progreso|Your progress|Dein Fortschritt
latest|Últimos contenidos incorporados|Latest study materials|Neueste Lernmaterialien
year|1.º de Bachillerato|Upper-secondary education|Gymnasiale Oberstufe
fromHome|Buscar desde la portada|Search from the homepage|Suche auf der Startseite
homeExample|Ej.: metáfora|e.g. metaphor|z. B. Metapher
legacyProgress|Se muestran respuestas guardadas en este navegador. En Literatura se consulta la ronda actual.|Shows answers saved in this browser. Literature displays the current round.|Zeigt die in diesem Browser gespeicherten Antworten. Literatur zeigt die aktuelle Runde.
continue|Continuar|Continue|Fortsetzen
continueStudy|Continuar estudiando|Keep studying|Weiterlernen
loadingInventory|Cargando el inventario de estudio…|Loading the study catalogue…|Lernkatalog wird geladen…
sectionUnavailable|Apartados sin consultar|Sections unavailable|Abschnitte nicht verfügbar
bankUnavailable|Banco sin consultar|Bank unavailable|Aufgabensammlung nicht verfügbar
partialInventory|Inventario parcial|Partial catalogue|Unvollständiger Katalog
recoveryExample|de recuperación o ejemplo|from recovery or example|aus Wiederherstellung oder Beispielen
noReview|Aún no hay errores registrados que sugieran un apartado de repaso.|There are no recorded mistakes suggesting a section to revisit yet.|Es liegen noch keine Fehler vor, die eine Wiederholung nahelegen.
error|error|mistake|Fehler
consulting|Consultando el banco y los apuntes…|Loading questions and study notes…|Aufgaben und Lernunterlagen werden geladen…
repeatBaseline|Reutilizar las preguntas del diagnóstico|Reuse baseline questions|Aufgaben der Eingangserhebung wiederverwenden
referenceInvalid|El diagnóstico seleccionado no coincide con esta versión del banco.|The selected baseline does not match this bank version.|Die ausgewählte Eingangserhebung passt nicht zu dieser Sammlungsfassung.
sameQuestions|Mismas preguntas|Same questions|Gleiche Aufgaben
yes|Sí|Yes|Ja
no|No|No|Nein
aulaInventory|Actividades adicionales del aula|Additional learning-hub activities|Zusätzliche Aufgaben im Lernbereich
calendar|Calendario de repaso|Review calendar|Wiederholungskalender
average|Nota media /10|Average score /10|Durchschnitt /10
homeLead|Consulta los apuntes, repasa las ideas clave y practica con exámenes de corrección inmediata.|Read the notes, review key ideas, and practise with instant-feedback exercises.|Lies die Unterlagen, wiederhole Kernaussagen und übe mit direkter Rückmeldung.
homeSearch|Buscar en todas las asignaturas|Search all subjects|Alle Fächer durchsuchen
sections|apartados|sections|Abschnitte
questions|preguntas|questions|Fragen
answered|contestadas|answered|beantwortet
hits|aciertos|correct|richtig
`;
  const dictionary = new Map(lines.trim().split('\n').map(line => {
    const [key, es, en, de] = line.split('|');
    return [key, { es, en, de }];
  }));
  function preferences() {
    try {
      const data = JSON.parse(localStorage.getItem(keys) || '{}') || {};
      return {
        lang: ['es','en','de'].includes(data.lang) ? data.lang : 'es',
        theme: ['light','dark','system'].includes(data.theme) ? data.theme : 'light',
        scale: [100,112,125].includes(data.scale) ? data.scale : 100,
      };
    } catch { return { lang:'es', theme:'light', scale:100 }; }
  }
  const t = key => dictionary.get(key)?.[preferences().lang] || key;
  const systemTheme = matchMedia('(prefers-color-scheme: dark)');
  function apply() {
    const p = preferences();
    const root = document.documentElement;
    root.lang = p.lang;
    root.dataset.theme = p.theme === 'system' ? (systemTheme.matches ? 'dark' : 'light') : p.theme;
    root.dataset.scale = p.scale;
    for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
    for (const node of document.querySelectorAll('[data-i18n-aria]')) node.setAttribute('aria-label',t(node.dataset.i18nAria));
    for (const node of document.querySelectorAll('[data-i18n-placeholder]')) node.placeholder = t(node.dataset.i18nPlaceholder);
    for (const node of document.querySelectorAll('main[data-content-es], main [data-content-es]')) node.lang = 'es';
  }
  function set(data) {
    localStorage.setItem(keys, JSON.stringify({ ...preferences(), ...data }));
    apply();
  }
  window.GabrielUI = { t, preferences, set, apply };
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  systemTheme.addEventListener('change', apply);
  window.addEventListener('storage', event => { if (event.key === keys) apply(); });
})();
