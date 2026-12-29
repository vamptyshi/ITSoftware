import { useAppStore } from '../store/useAppStore';

export type Lang = 'es' | 'en';

export const TRANSLATIONS = {
  en: {
    // Nav
    nav_dashboard: 'Dashboard',
    nav_study: 'Study',
    nav_flashcards: 'Flashcards',
    nav_definitions: 'Definitions',
    nav_top25: 'Top 25 Final',
    nav_top15_sa: 'Top 15 Short Answers',
    nav_mistakes: 'Review Mistakes',
    nav_weak_topics: 'Weak Topics',
    nav_exam: 'Exam Simulator',
    nav_glossary: 'Glossary',
    nav_statistics: 'Statistics',
    nav_settings: 'Settings',
    dark_mode: 'Dark Mode',
    light_mode: 'Light Mode',
    switch: 'Switch',
    language_label: 'Language',

    // Dashboard
    badge_exam: 'SCUT · IT Project Management Final Exam',
    welcome: 'Welcome back, Shin.',
    dash_empty_sub:
      'Your question bank is ready with {total} professor-verified questions. Start with T1 Scope Management or High Priority Mode.',
    dash_active_sub:
      'You have studied {answered} of {total} questions ({mastered} mastered). Keep building active recall!',
    countdown_title: 'Exam Countdown (Guangzhou UTC+8)',
    exam_day_msg: 'Exam Day! Good luck, Shin!',
    days: 'Days',
    hrs: 'Hrs',
    min: 'Min',
    sec: 'Sec',
    resume_prefix: 'Resume',
    review_due_btn: 'Review {n} Due Questions',
    continue_studying: 'Continue Studying',
    high_priority_mode: 'High Priority Mode',
    past_exam_mode: 'Past Exam Mode',
    exam_sim_50: '50-Pt Exam Simulator',
    content_studied: 'Content Studied',
    overall_accuracy: 'Overall Accuracy',
    correct_rate: 'correct rate',
    questions_mastered: 'Questions Mastered',
    daily_goal_streak: 'Daily Goal & Streak',
    today: 'today',
    streak_suffix: 'd streak',
    activity_snapshot: 'Activity Snapshot',
    total_study_time: 'Total Study Time',
    due_for_review: 'Due for Review (SRS)',
    questions_unit: 'questions',
    last_exam_score: 'Last Exam Score',
    no_exams_yet: 'No exams yet',
    weakest_topics: 'Weakest Topics',
    view_all: 'View all',
    no_weaknesses_yet:
      'No weaknesses detected yet because you are starting at 0%. Answer questions in Study Mode to automatically surface your weakest chapters.',
    recent_sessions: 'Recent Sessions',
    full_stats: 'Full stats',
    no_sessions_yet:
      'No completed sessions yet. Your recent study accuracy and durations will appear here.',
    metrics_disclaimer:
      'Practice metrics track your coverage, accuracy, and spaced-repetition mastery separately and are a study guide—not a guaranteed prediction of your final exam grade.',

    // Practice Session
    question_of: 'Question {cur} of {total}',
    pause: 'Pause',
    single_choice_badge: 'Single Choice (1 answer)',
    multiple_choice_badge: 'Multiple Choice (Select ALL that apply)',
    true_false_badge: 'True or False',
    definition_level_badge: 'Definition · Level {lvl}',
    multiple_hint_msg: 'Multiple correct answers possible — select all that apply before confirming.',
    hint: 'Hint',
    skip: 'Skip',
    confirm_answer: 'Confirm Answer (Enter)',
    correct_banner: 'Correct!',
    incorrect_banner: 'Incorrect — Scheduled for quick recall',
    partial_credit_label: 'Partial credit (Practice Mode)',
    verified_exam: 'Verified {year} Exam',
    offline_rubric_title: 'Offline Rubric Evaluation',
    present_concepts: 'Present concepts:',
    missing_concepts: 'Missing concepts:',
    grammar_notes: 'Grammar / Style (separate from concept score):',
    model_answer_en: 'Model Answer (EN):',
    manual_override: 'Manual self-grade override:',
    explanation_title: 'Explanation (Spanish)',
    why_others_wrong: 'Why the other options are incorrect',
    memory_trick: 'Memory Trick:',
    source: 'Source:',
    finish_session: 'Finish Session',
    next_question: 'Next Question (Space)',
    session_complete: 'Session Complete!',
    correct: 'Correct',
    accuracy: 'Accuracy',
    study_time: 'Study Time',
    back_to_hub: 'Back to Hub',
    leave_session_title: 'Leave study session?',
    leave_session_desc:
      'Your answered questions are already saved. You can also pause and resume this exact session later from the Dashboard.',
    cancel: 'Cancel',
    pause_and_save: 'Pause & Save',
    exit_now: 'Exit Now',
    expected_keywords: 'Expected keywords:',
    written_placeholder: 'Write the English definition of "{term}" from memory...',
    written_offline_note:
      'Note: offline automatic grading is approximate based on key concept rubrics and synonyms. You can adjust your score manually after seeing the model answer.',

    // Study Hub
    study_hub_title: 'Study Hub',
    study_hub_sub: 'Practice by chapter, customize random drills, or search any course concept.',
    tab_topics: 'Study by Topic',
    tab_random: 'Random Practice',
    tab_search: 'Search Concepts',
    total: 'Total',
    completed: 'Completed',
    mastered: 'Mastered',
    remaining: 'Remaining',
    practice_chapter: 'Practice Chapter',
    subtopics: 'Subtopics',
    configure_random: 'Configure Custom Practice Session',
    num_questions: 'Number of Questions',
    all_matching: 'All Matching',
    chapters_label: 'Chapters (leave empty for all)',
    question_type: 'Question Type',
    difficulty: 'Difficulty',
    exam_priority: 'Exam Priority',
    only_new: 'Only New Questions',
    only_incorrect: 'Only Incorrect',
    only_favorites: 'Only Favorites',
    only_hard: 'Only Hard',
    matching_available: 'Matching questions available:',
    start_practice: 'Start Practice Session',
    search_placeholder:
      'Search concepts, keywords, or terms (e.g., WBS, Tuckman, PTA, EVM, Scrum, CMMI)...',
    found_matches: 'Found {n} matching questions',
    practice_all_matches: 'Practice All {n} Matches',
    practice_btn: 'Practice',

    // Flashcards
    flashcards_title: 'Flashcards',
    flashcards_sub:
      'Active recall deck for all {n} technical terms (press Space to flip).',
    all_chapters: 'All Chapters',
    shuffle: 'Shuffle',
    card_of: 'Card {cur} of {total}',
    past_exam: 'Past Exam',
    technical_term_en: 'Technical Term (EN)',
    click_to_reveal: 'Click or press Space to reveal definition',
    short_def_en: 'Short Definition (English — Exam Ready)',
    simple_exp_es: 'Simple Explanation (Spanish)',
    example: 'Example:',
    confused_with: 'Often confused with:',
    previous: 'Previous',
    next: 'Next',
    reveal_card: 'Reveal Card (Space)',
    rate_again: 'Again',
    rate_hard: 'Hard',
    rate_good: 'Good',
    rate_easy: 'Easy',

    // Definitions Page
    definitions_title: 'Definitions Training',
    definitions_sub:
      'Definitions are worth 20 points on the final exam. Train progressively from recognition to full written recall.',
    past_exam_terms_only: 'Past Exam Terms Only',
    lvl1_title: 'Level 1 — Recognition',
    lvl1_sub: 'Choose the exact English definition among 4 randomized options.',
    lvl1_badge: 'Fast Warm-Up',
    lvl2_title: 'Level 2 — Fill in the Blanks',
    lvl2_sub: 'Recall and type the missing exam keywords inside the canonical definition.',
    lvl2_badge: 'Keyword Lock-In',
    lvl3_title: 'Level 3 — Written Answer',
    lvl3_sub:
      'Write the full English definition from memory. Graded /4 via offline concept rubric + manual override.',
    lvl3_badge: 'Real Exam Prep (4 pts)',
    start_terms: 'Start ({n} terms)',
    offline_grading_note:
      'Offline Written Grading Note: Level 3 evaluates your English answer completely offline using each term’s concept rubric and synonym lists (allowing flexible word order). Because offline NLP is approximate, you always see present vs. missing concepts, separate grammar tips, the model answer, and a 0–4 manual self-grade override.',

    // Mistakes
    mistakes_title: 'Review Mistakes',
    mistakes_sub:
      'Every missed question is automatically logged here so you can drill it until mastered.',
    hide_mastered: 'Hide Mastered',
    practice_all: 'Practice All ({n})',
    no_mistakes_title: 'No pending mistakes!',
    no_mistakes_desc:
      'Any question you miss during Study Mode, Definitions, or Exam Simulation will automatically appear here with full error history.',
    errors_of_attempts: '{err} errors / {att} attempts',
    last_answer: 'Last answer:',
    retry_now: 'Retry Now',

    // Weak Topics
    weak_title: 'Weak Topics Detector',
    weak_sub:
      'Chapters ranked from lowest to highest accuracy. Launch an adaptive session weighted toward your misses.',
    start_weighted_drill: 'Start Weighted Weak-Topics Drill (20 Qs)',
    not_started: 'Not started',
    drill_chapter: 'Drill Chapter',
    studied_errors: 'Studied {ans}/{tot} · Total errors: {err}',

    // Exam Simulator
    exam_title: 'Exam Simulator',
    exam_sub:
      'Timed simulation with strict Multiple Choice grading, hidden answers during the exam, flagging, and full error review.',
    official_format: '2024 / 2025 Recalled Format',
    points: 'Points',
    timer_minutes: 'Timer (minutes):',
    start_official_exam: 'Start 50-Point Exam Simulation',
    custom_exam_builder: 'Custom Exam Builder',
    start_custom_exam: 'Start Custom Exam',
    simulation_history: 'Simulation History',
    no_exams_history:
      'No exam simulations completed yet. Complete your first 50-point exam to track score progression.',
    review_btn: 'Review',
    answered: 'Answered',
    submit_exam: 'Submit Exam',
    flagged: 'Flagged',
    flag_for_review: 'Flag for Review',
    finish_and_submit: 'Finish & Submit',
    submit_modal_title: 'Submit Exam?',
    submit_modal_desc:
      'You answered {ans} of {tot} questions{flagText}. Once submitted, your score and detailed solutions will be revealed.',
    keep_reviewing: 'Keep Reviewing',
    confirm_and_grade: 'Confirm & Grade',
    exam_results: 'Exam Results',
    back_to_exam_sim: 'Back to Exam Simulator',
    detailed_review: 'Detailed Question Review',
    correct_answer: 'Correct Answer:',
    explanation: 'Explanation:',
    passed: 'passed',

    // Glossary
    glossary_title: 'Technical Glossary',
    glossary_sub:
      'All {n} core IT Project Management terms aligned with SCUT Lecture 1–11 slides.',
    glossary_search: 'Search term, keyword, or Spanish explanation...',
    past_exam_only: 'Past Exam Only',

    // Statistics
    stats_title: 'Statistics & Analytics',
    stats_sub:
      'Track studied coverage, accuracy, mastery distribution, daily activity, and exam simulation trends.',
    chart_chapter: 'Accuracy & Coverage by Chapter (%)',
    chart_mastery: 'Mastery Distribution ({n} Questions)',
    chart_type: 'Accuracy by Question Type (%)',
    chart_exam_hist: 'Exam Score History (%)',
    chart_daily: 'Daily Activity (Questions Answered)',
    no_trends_yet: 'Complete your first practice session or exam to populate daily trends.',
    session_history: 'Session History',
    no_session_records: 'No study sessions recorded yet.',
    col_date: 'Date',
    col_mode: 'Mode',
    col_score: 'Score',
    col_duration: 'Duration',
    col_chapters: 'Chapters',

    // Settings
    settings_title: 'Settings',
    settings_sub:
      'Configure interface language, study goals, short-term SRS intervals, audio, exam date, and JSON backups.',
    preferences_title: 'Preferences & Study Targets',
    daily_goal_label: 'Daily Goal (Questions / Day)',
    exam_date_label: 'Exam Date (ISO — Guangzhou UTC+8)',
    theme_label: 'Theme',
    sounds_label: 'Sounds',
    on: 'On',
    off: 'Off',
    partial_credit_toggle: 'Partial Credit for Multiple Choice in Practice Mode',
    srs_title: 'Short-Term Spaced Repetition (SRS)',
    srs_desc:
      'Default intervals adapted for final-week cramming: 10m, 1h (60m), 4h (240m), 12h (720m), 24h (1440m).',
    save_intervals: 'Save Intervals',
    advance_reviews: 'Advance All Pending Reviews Now',
    data_title: 'Data Persistence & Backup',
    export_json: 'Export Progress (JSON)',
    import_json: 'Import Progress (JSON)',
    reset_progress: 'Reset All Progress',
    reset_modal_title: 'Reset all progress to 0%?',
    reset_modal_desc:
      'This will permanently clear all question mastery, exam history, and daily streaks. Export a JSON backup first if you want to keep a copy.',
    confirm_reset: 'Yes, Reset Everything',
    language_exam_note:
      'Note: Interface language switches all menus, dashboards, and controls. Exam questions, options, and definitions remain in English (with Spanish explanations) to match your real SCUT exam.',
  },

  es: {
    // Nav
    nav_dashboard: 'Panel Principal',
    nav_study: 'Estudiar',
    nav_flashcards: 'Flashcards',
    nav_definitions: 'Definiciones',
    nav_top25: 'Top 25 Final',
    nav_top15_sa: 'Top 15 Short Answers',
    nav_mistakes: 'Repasar Errores',
    nav_weak_topics: 'Temas Débiles',
    nav_exam: 'Simulacro',
    nav_glossary: 'Glosario',
    nav_statistics: 'Estadísticas',
    nav_settings: 'Configuración',
    dark_mode: 'Modo Oscuro',
    light_mode: 'Modo Claro',
    switch: 'Cambiar',
    language_label: 'Idioma',

    // Dashboard
    badge_exam: 'SCUT · Examen Final de IT Project Management',
    welcome: '¡Bienvenido de vuelta, Shin!',
    dash_empty_sub:
      'Tu banco de estudio está listo con {total} preguntas verificadas con las diapositivas. Empieza por T1 Scope Management o Modo Alta Prioridad.',
    dash_active_sub:
      'Ya estudiaste {answered} de {total} preguntas ({mastered} dominadas). ¡Sigue reforzando con Active Recall!',
    countdown_title: 'Cuenta regresiva al examen (Guangzhou UTC+8)',
    exam_day_msg: '¡Hoy es el examen! ¡Mucho éxito, Shin!',
    days: 'Días',
    hrs: 'Hrs',
    min: 'Min',
    sec: 'Seg',
    resume_prefix: 'Reanudar',
    review_due_btn: 'Repasar {n} pendientes',
    continue_studying: 'Continuar estudiando',
    high_priority_mode: 'Modo Alta Prioridad',
    past_exam_mode: 'Exámenes Anteriores',
    exam_sim_50: 'Simulacro (50 pts)',
    content_studied: 'Contenido Estudiado',
    overall_accuracy: 'Precisión Global',
    correct_rate: 'tasa de acierto',
    questions_mastered: 'Preguntas Dominadas',
    daily_goal_streak: 'Objetivo Diario y Racha',
    today: 'hoy',
    streak_suffix: 'd racha',
    activity_snapshot: 'Resumen de Actividad',
    total_study_time: 'Tiempo Total de Estudio',
    due_for_review: 'Pendientes de Repaso (SRS)',
    questions_unit: 'preguntas',
    last_exam_score: 'Último Simulacro',
    no_exams_yet: 'Sin simulacros aún',
    weakest_topics: 'Temas Más Débiles',
    view_all: 'Ver todos',
    no_weaknesses_yet:
      'Todavía no hay debilidades detectadas porque empiezas en 0%. Responde preguntas en Estudiar para detectar tus capítulos más flojos automáticamente.',
    recent_sessions: 'Sesiones Recientes',
    full_stats: 'Ver estadísticas',
    no_sessions_yet:
      'Aún no completaste sesiones. Tu precisión y tiempos recientes aparecerán aquí.',
    metrics_disclaimer:
      'Estas métricas miden por separado cobertura, acierto y dominio en tu práctica; son una guía de estudio y no una predicción garantizada de tu nota real.',

    // Practice Session
    question_of: 'Pregunta {cur} de {total}',
    pause: 'Pausar',
    single_choice_badge: 'Opción Única (1 respuesta)',
    multiple_choice_badge: 'Opción Múltiple (Selecciona TODAS las correctas)',
    true_false_badge: 'Verdadero o Falso',
    definition_level_badge: 'Definición · Nivel {lvl}',
    multiple_hint_msg:
      'Puede haber varias respuestas correctas — marca todas las que apliquen antes de confirmar.',
    hint: 'Pista',
    skip: 'Saltar',
    confirm_answer: 'Confirmar Respuesta (Enter)',
    correct_banner: '¡Correcto!',
    incorrect_banner: 'Incorrecto — Programada para repaso rápido',
    partial_credit_label: 'Puntuación parcial (Modo Práctica)',
    verified_exam: 'Examen {year} Verificado',
    offline_rubric_title: 'Evaluación Offline por Rúbrica',
    present_concepts: 'Conceptos presentes:',
    missing_concepts: 'Conceptos faltantes:',
    grammar_notes: 'Gramática / Redacción (separado del puntaje conceptual):',
    model_answer_en: 'Respuesta Modelo (Inglés):',
    manual_override: 'Autocorrección manual:',
    explanation_title: 'Explicación (Español)',
    why_others_wrong: 'Por qué las otras opciones son incorrectas',
    memory_trick: 'Truco de memoria:',
    source: 'Fuente:',
    finish_session: 'Finalizar Sesión',
    next_question: 'Siguiente Pregunta (Espacio)',
    session_complete: '¡Sesión Completada!',
    correct: 'Correctas',
    accuracy: 'Precisión',
    study_time: 'Tiempo',
    back_to_hub: 'Volver al Inicio',
    leave_session_title: '¿Salir de la sesión de estudio?',
    leave_session_desc:
      'Tus preguntas respondidas ya se guardaron. También puedes pausar y reanudar esta sesión exactamente donde la dejaste.',
    cancel: 'Cancelar',
    pause_and_save: 'Pausar y Guardar',
    exit_now: 'Salir Ahora',
    expected_keywords: 'Palabras clave esperadas:',
    written_placeholder: 'Escribe de memoria la definición en inglés de "{term}"...',
    written_offline_note:
      'Nota: la corrección automática offline es aproximada basada en rúbrica de conceptos y sinónimos. Siempre podrás ajustar tu puntaje manualmente al ver la respuesta modelo.',

    // Study Hub
    study_hub_title: 'Centro de Estudio',
    study_hub_sub:
      'Estudia por capítulo, arma sesiones aleatorias personalizadas o busca cualquier concepto del curso.',
    tab_topics: 'Por Tema',
    tab_random: 'Práctica Aleatoria',
    tab_search: 'Buscar Conceptos',
    total: 'Total',
    completed: 'Completadas',
    mastered: 'Dominadas',
    remaining: 'Restantes',
    practice_chapter: 'Practicar Capítulo',
    subtopics: 'Subtemas',
    configure_random: 'Configurar Sesión Aleatoria Personalizada',
    num_questions: 'Cantidad de Preguntas',
    all_matching: 'Todas',
    chapters_label: 'Capítulos (vacío = todos)',
    question_type: 'Tipo de Pregunta',
    difficulty: 'Dificultad',
    exam_priority: 'Prioridad de Examen',
    only_new: 'Solo preguntas nuevas',
    only_incorrect: 'Solo incorrectas',
    only_favorites: 'Solo favoritas',
    only_hard: 'Solo difíciles',
    matching_available: 'Preguntas disponibles con estos filtros:',
    start_practice: 'Iniciar Sesión de Práctica',
    search_placeholder:
      'Buscar conceptos, palabras clave o términos (ej. WBS, Tuckman, PTA, EVM, Scrum, CMMI)...',
    found_matches: 'Se encontraron {n} preguntas coincidentes',
    practice_all_matches: 'Practicar las {n} coincidencias',
    practice_btn: 'Practicar',

    // Flashcards
    flashcards_title: 'Flashcards',
    flashcards_sub:
      'Mazo de Active Recall con los {n} términos técnicos del curso (pulsa Espacio para girar).',
    all_chapters: 'Todos los Capítulos',
    shuffle: 'Mezclar',
    card_of: 'Tarjeta {cur} de {total}',
    past_exam: 'Examen Pasado',
    technical_term_en: 'Término Técnico (Inglés)',
    click_to_reveal: 'Haz clic o pulsa Espacio para revelar la definición',
    short_def_en: 'Definición Corta (Inglés — Lista para el Examen)',
    simple_exp_es: 'Explicación Sencilla (Español)',
    example: 'Ejemplo:',
    confused_with: 'Suele confundirse con:',
    previous: 'Anterior',
    next: 'Siguiente',
    reveal_card: 'Revelar Tarjeta (Espacio)',
    rate_again: 'Repetir',
    rate_hard: 'Difícil',
    rate_good: 'Bien',
    rate_easy: 'Fácil',

    // Definitions Page
    definitions_title: 'Entrenamiento de Definiciones',
    definitions_sub:
      'Las definiciones valen 20 puntos en el examen final. Entrena progresivamente desde reconocimiento hasta escritura de memoria.',
    past_exam_terms_only: 'Solo términos de exámenes anteriores',
    lvl1_title: 'Nivel 1 — Reconocimiento',
    lvl1_sub: 'Elige la definición exacta en inglés entre 4 opciones aleatorizadas.',
    lvl1_badge: 'Calentamiento Rápido',
    lvl2_title: 'Nivel 2 — Completar Espacios',
    lvl2_sub: 'Recuerda y escribe las palabras clave faltantes dentro de la definición.',
    lvl2_badge: 'Fijar Palabras Clave',
    lvl3_title: 'Nivel 3 — Respuesta Escrita',
    lvl3_sub:
      'Escribe la definición completa en inglés de memoria. Evaluación /4 por rúbrica offline + autocorrección manual.',
    lvl3_badge: 'Preparación Real (4 pts)',
    start_terms: 'Comenzar ({n} términos)',
    offline_grading_note:
      'Nota sobre corrección offline: el Nivel 3 evalúa tu respuesta en inglés completamente sin conexión usando la rúbrica de conceptos y sinónimos (aceptando distintos órdenes). Como la evaluación automática offline es aproximada, siempre verás conceptos presentes/faltantes, consejos de gramática aparte, la respuesta modelo y ajuste manual de 0 a 4 puntos.',

    // Mistakes
    mistakes_title: 'Repasar Errores',
    mistakes_sub:
      'Cada pregunta fallada queda registrada automáticamente aquí para que la practiques hasta dominarla.',
    hide_mastered: 'Ocultar dominadas',
    practice_all: 'Practicar Todas ({n})',
    no_mistakes_title: '¡No hay errores pendientes!',
    no_mistakes_desc:
      'Cualquier pregunta que falles en Práctica, Definiciones o Simulacro aparecerá automáticamente aquí con su historial.',
    errors_of_attempts: '{err} errores / {att} intentos',
    last_answer: 'Última respuesta:',
    retry_now: 'Reintentar',

    // Weak Topics
    weak_title: 'Detector de Temas Débiles',
    weak_sub:
      'Capítulos ordenados de menor a mayor precisión. Lanza una sesión adaptativa dando más peso a lo que fallas.',
    start_weighted_drill: 'Iniciar Sesión Ponderada de Debilidades (20 pregs)',
    not_started: 'Sin empezar',
    drill_chapter: 'Practicar Capítulo',
    studied_errors: 'Estudiadas {ans}/{tot} · Errores totales: {err}',

    // Exam Simulator
    exam_title: 'Simulacro de Examen',
    exam_sub:
      'Simulacro cronometrado con puntuación estricta en opción múltiple, sin pistas ni respuestas visibles hasta entregar.',
    official_format: 'Formato Recordado 2024 / 2025',
    points: 'Puntos',
    timer_minutes: 'Temporizador (minutos):',
    start_official_exam: 'Iniciar Simulacro de 50 Puntos',
    custom_exam_builder: 'Simulacro Personalizado',
    start_custom_exam: 'Iniciar Simulacro Personalizado',
    simulation_history: 'Historial de Simulacros',
    no_exams_history:
      'Todavía no completaste ningún simulacro. Haz tu primer examen de 50 puntos para ver tu evolución.',
    review_btn: 'Revisar',
    answered: 'Respondidas',
    submit_exam: 'Entregar Examen',
    flagged: 'Marcada',
    flag_for_review: 'Marcar para revisar',
    finish_and_submit: 'Finalizar y Entregar',
    submit_modal_title: '¿Entregar examen?',
    submit_modal_desc:
      'Respondiste {ans} de {tot} preguntas{flagText}. Al entregar se calculará tu nota y podrás revisar cada respuesta.',
    keep_reviewing: 'Seguir revisando',
    confirm_and_grade: 'Confirmar y Calificar',
    exam_results: 'Resultado del Simulacro',
    back_to_exam_sim: 'Volver al Simulacro',
    detailed_review: 'Revisión Completa de Respuestas',
    correct_answer: 'Respuesta Correcta:',
    explanation: 'Explicación:',
    passed: 'aprobadas',

    // Glossary
    glossary_title: 'Glosario Técnico',
    glossary_sub:
      'Los {n} términos clave de IT Project Management alineados con las clases 1–11 de SCUT.',
    glossary_search: 'Buscar término, palabra clave o explicación en español...',
    past_exam_only: 'Solo exámenes anteriores',

    // Statistics
    stats_title: 'Estadísticas y Progreso',
    stats_sub:
      'Revisa tu cobertura, precisión, distribución de dominio, actividad diaria e historial de simulacros.',
    chart_chapter: 'Precisión y Cobertura por Capítulo (%)',
    chart_mastery: 'Distribución de Dominio ({n} Preguntas)',
    chart_type: 'Precisión por Tipo de Pregunta (%)',
    chart_exam_hist: 'Historial de Puntaje en Simulacros (%)',
    chart_daily: 'Actividad Diaria (Preguntas Respondidas)',
    no_trends_yet: 'Completa tu primera sesión o simulacro para ver las tendencias diarias.',
    session_history: 'Historial de Sesiones',
    no_session_records: 'Todavía no hay sesiones registradas.',
    col_date: 'Fecha',
    col_mode: 'Modo',
    col_score: 'Puntaje',
    col_duration: 'Duración',
    col_chapters: 'Capítulos',

    // Settings
    settings_title: 'Configuración',
    settings_sub:
      'Configura idioma de la interfaz, metas diarias, intervalos SRS, sonido, fecha del examen y respaldos JSON.',
    preferences_title: 'Preferencias y Objetivos',
    daily_goal_label: 'Objetivo Diario (Preguntas / Día)',
    exam_date_label: 'Fecha del Examen (ISO — Guangzhou UTC+8)',
    theme_label: 'Tema',
    sounds_label: 'Sonidos',
    on: 'Activados',
    off: 'Desactivados',
    partial_credit_toggle: 'Puntuación parcial en Opción Múltiple (Modo Práctica)',
    srs_title: 'Repetición Espaciada a Corto Plazo (SRS)',
    srs_desc:
      'Intervalos adaptados para los últimos días antes del examen: 10m, 1h (60m), 4h (240m), 12h (720m), 24h (1440m).',
    save_intervals: 'Guardar Intervalos',
    advance_reviews: 'Adelantar Todos los Repasos Ahora',
    data_title: 'Persistencia y Respaldo de Datos',
    export_json: 'Exportar Progreso (JSON)',
    import_json: 'Importar Progreso (JSON)',
    reset_progress: 'Reiniciar Todo el Progreso',
    reset_modal_title: '¿Reiniciar todo el progreso a 0%?',
    reset_modal_desc:
      'Se borrarán permanentemente el dominio de preguntas, historial de simulacros y rachas. Exporta primero un JSON si quieres guardar una copia.',
    confirm_reset: 'Sí, Reiniciar Todo',
    language_exam_note:
      'Nota: El idioma cambia todos los menús, botones y paneles. Las preguntas, opciones y definiciones modelo se mantienen en inglés (con explicaciones en español) porque tu examen real en SCUT es en inglés.',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

export function useT() {
  const { store } = useAppStore();
  const lang: Lang = store.settings.language ?? 'es';
  const dict = TRANSLATIONS[lang];

  const t = (key: TranslationKey, vars?: Record<string, string | number>): string => {
    let text: string = dict[key] ?? TRANSLATIONS.en[key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
      });
    }
    return text;
  };

  return { t, lang };
}
