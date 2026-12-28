export type Top25Priority = 'P1' | 'P2' | 'P3' | 'P4';

export interface Top25Definition {
  id: string;
  rank: number;
  priority: Top25Priority;
  term: string;
  definition: string;
  subPoints?: string[];
  spanishSummary: string;
  memoryFormula: string;
  keywords: string[];
  /** Single-word blanks inside the exact definition (Space jumps to next blank) */
  fillTemplate: string;
  fillBlanks: string[];
}

export const TOP25_PRIORITIES: {
  id: Top25Priority;
  emoji: string;
  labelEs: string;
  labelEn: string;
  shortLabel: string;
  range: string;
  badgeClass: string;
  borderClass: string;
  barClass: string;
}[] = [
  {
    id: 'P1',
    emoji: '🔴',
    labelEs: 'Prioridad 1 — Memorizar Primero',
    labelEn: 'Priority 1 — Memorize First',
    shortLabel: 'P1',
    range: '#1 – #8',
    badgeClass: 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border-rose-500/30',
    borderClass: 'border-rose-500/25',
    barClass: 'bg-rose-500',
  },
  {
    id: 'P2',
    emoji: '🟠',
    labelEs: 'Prioridad 2 — Memorizar Segundo',
    labelEn: 'Priority 2 — Memorize Second',
    shortLabel: 'P2',
    range: '#9 – #16',
    badgeClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    borderClass: 'border-orange-500/25',
    barClass: 'bg-orange-500',
  },
  {
    id: 'P3',
    emoji: '🟡',
    labelEs: 'Prioridad 3 — Memorizar Tercero',
    labelEn: 'Priority 3 — Memorize Last',
    shortLabel: 'P3',
    range: '#17 – #20',
    badgeClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    borderClass: 'border-amber-500/25',
    barClass: 'bg-amber-500',
  },
  {
    id: 'P4',
    emoji: '🟣',
    labelEs: 'Prioridad 4 — Predicciones Adicionales',
    labelEn: 'Priority 4 — Additional Exam Predictions',
    shortLabel: 'P4',
    range: '#21 – #25',
    badgeClass: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
    borderClass: 'border-purple-500/25',
    barClass: 'bg-purple-500',
  },
];

export const TOP25_DEFINITIONS: Top25Definition[] = [
  // ==================== PRIORITY 1 (1–8) ====================
  {
    id: 'TOP25-01',
    rank: 1,
    priority: 'P1',
    term: 'Critical Path Method (CPM)',
    definition:
      'A network diagramming technique used to predict total project duration by identifying the longest path through the network.',
    spanishSummary:
      'Técnica de diagrama de red para predecir la duración total del proyecto identificando el camino más largo de la red.',
    memoryFormula: 'CPM = Network technique + Predict total duration + Longest path',
    keywords: ['network diagramming', 'predict', 'total project duration', 'longest path'],
    fillTemplate:
      'A ___ diagramming technique used to ___ total project ___ by identifying the ___ path through the network.',
    fillBlanks: ['network', 'predict', 'duration', 'longest'],
  },
  {
    id: 'TOP25-02',
    rank: 2,
    priority: 'P1',
    term: 'Systems Approach',
    definition:
      'A holistic and analytical approach to solving complex problems that includes systems philosophy, systems analysis and systems management.',
    spanishSummary:
      'Enfoque holístico y analítico para resolver problemas complejos que incluye filosofía, análisis y gestión de sistemas.',
    memoryFormula: 'Holistic + Analytical → Philosophy + Analysis + Management',
    keywords: ['holistic', 'analytical', 'complex problems', 'systems philosophy', 'systems analysis', 'systems management'],
    fillTemplate:
      'A ___ and ___ approach to solving complex problems that includes systems ___, systems ___ and systems ___.',
    fillBlanks: ['holistic', 'analytical', 'philosophy', 'analysis', 'management'],
  },
  {
    id: 'TOP25-03',
    rank: 3,
    priority: 'P1',
    term: 'Stakeholder',
    definition:
      'A person, group or organization involved in or affected by project activities.',
    spanishSummary:
      'Persona, grupo u organización involucrada en o afectada por las actividades del proyecto.',
    memoryFormula: 'Person / Group / Organization → Involved in OR Affected by',
    keywords: ['person', 'group', 'organization', 'involved in', 'affected by', 'project activities'],
    fillTemplate:
      'A ___, ___ or organization ___ in or ___ by project activities.',
    fillBlanks: ['person', 'group', 'involved', 'affected'],
  },
  {
    id: 'TOP25-04',
    rank: 4,
    priority: 'P1',
    term: 'Scope',
    definition:
      'All the work involved in creating the products of the project and the processes used to create them.',
    spanishSummary:
      'Todo el trabajo necesario para crear los productos del proyecto y los procesos usados para crearlos.',
    memoryFormula: 'Scope = All the Work + Products + Processes',
    keywords: ['all the work', 'creating', 'products', 'processes'],
    fillTemplate:
      'All the ___ involved in creating the ___ of the project and the ___ used to create them.',
    fillBlanks: ['work', 'products', 'processes'],
  },
  {
    id: 'TOP25-05',
    rank: 5,
    priority: 'P1',
    term: 'Quality',
    definition:
      'The degree to which a set of inherent characteristics fulfills requirements.',
    spanishSummary:
      'Grado en que un conjunto de características inherentes cumple con los requisitos.',
    memoryFormula: 'Degree + Inherent characteristics + Fulfills requirements',
    keywords: ['degree', 'inherent characteristics', 'fulfills requirements'],
    fillTemplate:
      'The ___ to which a set of ___ ___ fulfills ___.',
    fillBlanks: ['degree', 'inherent', 'characteristics', 'requirements'],
  },
  {
    id: 'TOP25-06',
    rank: 6,
    priority: 'P1',
    term: 'Earned Value Management (EVM)',
    definition:
      'A project performance measurement technique that integrates scope, time and cost data.',
    spanishSummary:
      'Técnica de medición del desempeño del proyecto que integra datos de alcance, tiempo y costo.',
    memoryFormula: 'EVM = Performance measurement + Integrates Scope, Time & Cost',
    keywords: ['performance measurement', 'integrates', 'scope', 'time', 'cost'],
    fillTemplate:
      'A project ___ measurement technique that ___ ___, ___ and ___ data.',
    fillBlanks: ['performance', 'integrates', 'scope', 'time', 'cost'],
  },
  {
    id: 'TOP25-07',
    rank: 7,
    priority: 'P1',
    term: 'Scrum',
    definition:
      'An agile framework used to manage complex projects through short development cycles called sprints.',
    spanishSummary:
      'Marco ágil usado para gestionar proyectos complejos mediante ciclos cortos de desarrollo llamados sprints.',
    memoryFormula: 'Agile framework + Complex projects + Short cycles (Sprints)',
    keywords: ['agile framework', 'complex projects', 'short development cycles', 'sprints'],
    fillTemplate:
      'An ___ ___ used to manage complex projects through short development cycles called ___.',
    fillBlanks: ['agile', 'framework', 'sprints'],
  },
  {
    id: 'TOP25-08',
    rank: 8,
    priority: 'P1',
    term: 'Project Management Plan',
    definition:
      'A document that coordinates all project planning documents and guides project execution and control.',
    spanishSummary:
      'Documento maestro que coordina todos los planes del proyecto y guía su ejecución y control.',
    memoryFormula: 'Coordinates ALL planning docs + Guides Execution & Control',
    keywords: ['coordinates', 'planning documents', 'guides', 'execution', 'control'],
    fillTemplate:
      'A document that ___ all project ___ documents and guides project ___ and ___.',
    fillBlanks: ['coordinates', 'planning', 'execution', 'control'],
  },

  // ==================== PRIORITY 2 (9–16) ====================
  {
    id: 'TOP25-09',
    rank: 9,
    priority: 'P2',
    term: 'Quality Assurance (QA)',
    definition:
      'The activities performed to ensure that project processes satisfy relevant quality standards.',
    spanishSummary:
      'Actividades realizadas para asegurar que los procesos del proyecto cumplan con los estándares de calidad relevantes.',
    memoryFormula: 'QA = Activities + Project Processes + Satisfy quality standards',
    keywords: ['activities', 'project processes', 'satisfy', 'quality standards'],
    fillTemplate:
      'The ___ performed to ensure that project ___ ___ relevant quality ___.',
    fillBlanks: ['activities', 'processes', 'satisfy', 'standards'],
  },
  {
    id: 'TOP25-10',
    rank: 10,
    priority: 'P2',
    term: 'Project Charter',
    definition:
      'A document that formally authorizes a project and gives the project manager authority to use organizational resources.',
    spanishSummary:
      'Documento que autoriza formalmente un proyecto y da autoridad al PM para usar recursos de la organización.',
    memoryFormula: 'Formally authorizes project + Gives PM authority to use resources',
    keywords: ['formally authorizes', 'project manager', 'authority', 'organizational resources'],
    fillTemplate:
      'A document that ___ ___ a project and gives the project manager ___ to use organizational ___.',
    fillBlanks: ['formally', 'authorizes', 'authority', 'resources'],
  },
  {
    id: 'TOP25-11',
    rank: 11,
    priority: 'P2',
    term: 'Cost of Quality (COQ)',
    definition:
      'The total cost of conformance and nonconformance to quality requirements.',
    spanishSummary:
      'Costo total de conformidad (cumplir) y no conformidad (fallas) respecto a los requisitos de calidad.',
    memoryFormula: 'COQ = Cost of Conformance + Nonconformance',
    keywords: ['total cost', 'conformance', 'nonconformance', 'quality requirements'],
    fillTemplate:
      'The total cost of ___ and ___ to ___ ___.',
    fillBlanks: ['conformance', 'nonconformance', 'quality', 'requirements'],
  },
  {
    id: 'TOP25-12',
    rank: 12,
    priority: 'P2',
    term: 'Qualitative Risk Analysis',
    definition:
      'The process of prioritizing identified risks based on their probability of occurrence and impact on project objectives.',
    spanishSummary:
      'Proceso de priorizar los riesgos identificados según su probabilidad de ocurrencia e impacto en los objetivos.',
    memoryFormula: 'Prioritizing risks = Probability + Impact',
    keywords: ['prioritizing', 'identified risks', 'probability', 'impact', 'project objectives'],
    fillTemplate:
      'The process of ___ identified risks based on their ___ of occurrence and ___ on project ___.',
    fillBlanks: ['prioritizing', 'probability', 'impact', 'objectives'],
  },
  {
    id: 'TOP25-13',
    rank: 13,
    priority: 'P2',
    term: 'Resource Loading',
    definition:
      'The amount of individual resources an existing schedule requires during specific time periods.',
    spanishSummary:
      'Cantidad de recursos individuales que requiere un cronograma existente durante períodos de tiempo específicos.',
    memoryFormula: 'Amount of individual resources + Schedule requires + Specific time periods',
    keywords: ['amount', 'individual resources', 'existing schedule', 'specific time periods'],
    fillTemplate:
      'The ___ of individual ___ an existing ___ requires during specific ___ periods.',
    fillBlanks: ['amount', 'resources', 'schedule', 'time'],
  },
  {
    id: 'TOP25-14',
    rank: 14,
    priority: 'P2',
    term: 'Project Management',
    definition:
      'The application of knowledge, skills, tools and techniques to project activities to meet project requirements.',
    spanishSummary:
      'Aplicación de conocimientos, habilidades, herramientas y técnicas a las actividades del proyecto para cumplir requisitos.',
    memoryFormula: 'K-S-T-T (Knowledge, Skills, Tools, Techniques) → Activities → Meet Requirements',
    keywords: ['knowledge', 'skills', 'tools', 'techniques', 'project activities', 'meet project requirements'],
    fillTemplate:
      'The application of ___, ___, ___ and ___ to project activities to meet project ___.',
    fillBlanks: ['knowledge', 'skills', 'tools', 'techniques', 'requirements'],
  },
  {
    id: 'TOP25-15',
    rank: 15,
    priority: 'P2',
    term: 'Reserves',
    definition:
      'Funds allocated to mitigate cost risks and deal with uncertain future situations.',
    subPoints: [
      'Contingency Reserves → Known unknowns, included in the cost baseline.',
      'Management Reserves → Unknown unknowns, excluded from the cost baseline.',
    ],
    spanishSummary:
      'Fondos asignados para mitigar riesgos de costo ante situaciones inciertas. Contingency = conocidos-desconocidos (EN baseline); Management = desconocidos-desconocidos (FUERA de baseline).',
    memoryFormula: 'Mitigate cost risks | Contingency = Known (IN) · Management = Unknown (OUT)',
    keywords: ['funds', 'mitigate cost risks', 'uncertain', 'Contingency', 'Management', 'baseline'],
    fillTemplate:
      '___ allocated to mitigate ___ ___ and deal with ___ future situations.',
    fillBlanks: ['Funds', 'cost', 'risks', 'uncertain'],
  },
  {
    id: 'TOP25-16',
    rank: 16,
    priority: 'P2',
    term: 'CMMI (Capability Maturity Model Integration)',
    definition:
      'A process improvement framework that provides organizations with the essential elements of effective processes.',
    spanishSummary:
      'Marco de mejora de procesos que brinda a las organizaciones los elementos esenciales de procesos efectivos.',
    memoryFormula: 'Process improvement framework + Essential elements of effective processes',
    keywords: ['process improvement', 'framework', 'essential elements', 'effective processes'],
    fillTemplate:
      'A ___ ___ framework that provides organizations with the essential elements of ___ processes.',
    fillBlanks: ['process', 'improvement', 'effective'],
  },

  // ==================== PRIORITY 3 (17–20) ====================
  {
    id: 'TOP25-17',
    rank: 17,
    priority: 'P3',
    term: 'PMI Talent Triangle',
    definition:
      'A model that describes three essential skill areas for project managers: technical project management, strategic and business management, and leadership.',
    spanishSummary:
      'Modelo que describe 3 áreas esenciales de habilidades del PM: gestión técnica, gestión estratégica y de negocios, y liderazgo.',
    memoryFormula: '3 skills: Technical PM + Strategic & Business + Leadership',
    keywords: ['three essential skill areas', 'technical project management', 'strategic and business management', 'leadership'],
    fillTemplate:
      'A model that describes three essential skill areas: ___ project management, ___ and ___ management, and ___.',
    fillBlanks: ['technical', 'strategic', 'business', 'leadership'],
  },
  {
    id: 'TOP25-18',
    rank: 18,
    priority: 'P3',
    term: 'Waterfall Model',
    definition:
      'A software development model that follows well-defined, linear and sequential stages of analysis, design, construction, testing and support.',
    spanishSummary:
      'Modelo de desarrollo de software con etapas lineales y secuenciales bien definidas: análisis, diseño, construcción, pruebas y soporte.',
    memoryFormula: 'Linear & Sequential: Analysis → Design → Construction → Testing → Support',
    keywords: ['linear', 'sequential', 'analysis', 'design', 'construction', 'testing', 'support'],
    fillTemplate:
      'A software development model with ___ and ___ stages of ___, design, ___, testing and support.',
    fillBlanks: ['linear', 'sequential', 'analysis', 'construction'],
  },
  {
    id: 'TOP25-19',
    rank: 19,
    priority: 'P3',
    term: 'SDLC (Systems Development Life Cycle)',
    definition:
      'A framework that describes the phases of developing an information system.',
    spanishSummary:
      'Marco de trabajo que describe las fases de desarrollo de un sistema de información.',
    memoryFormula: 'Framework + Phases + Developing an information system',
    keywords: ['framework', 'phases', 'developing', 'information system'],
    fillTemplate:
      'A ___ that describes the ___ of developing an ___ ___.',
    fillBlanks: ['framework', 'phases', 'information', 'system'],
  },
  {
    id: 'TOP25-20',
    rank: 20,
    priority: 'P3',
    term: 'Duration',
    definition:
      'The total time required to complete an activity, including working time and waiting time.',
    spanishSummary:
      'Tiempo total requerido para completar una actividad, incluyendo tiempo de trabajo y tiempo de espera.',
    memoryFormula: 'Duration = Working time + Waiting time',
    keywords: ['total time', 'complete an activity', 'working time', 'waiting time'],
    fillTemplate:
      'The ___ time required to complete an ___, including ___ time and ___ time.',
    fillBlanks: ['total', 'activity', 'working', 'waiting'],
  },

  // ==================== PRIORITY 4 (21–25) ====================
  {
    id: 'TOP25-21',
    rank: 21,
    priority: 'P4',
    term: 'Work Breakdown Structure (WBS)',
    definition:
      'A deliverable-oriented grouping of the work involved in a project that defines its total scope.',
    spanishSummary:
      'Agrupación orientada a entregables del trabajo del proyecto que define su alcance total.',
    memoryFormula: 'Deliverable-oriented grouping + Defines Total Scope',
    keywords: ['deliverable-oriented', 'grouping', 'work', 'defines', 'total scope'],
    fillTemplate:
      'A ___ ___ of the work involved in a project that defines its total ___.',
    fillBlanks: ['deliverable-oriented', 'grouping', 'scope'],
  },
  {
    id: 'TOP25-22',
    rank: 22,
    priority: 'P4',
    term: 'Scope Creep',
    definition:
      'The uncontrolled expansion of project scope without appropriate adjustments to time, cost and resources.',
    spanishSummary:
      'Expansión descontrolada del alcance del proyecto sin ajustes adecuados en tiempo, costo ni recursos.',
    memoryFormula: 'Uncontrolled expansion + Without adjustments to Time, Cost & Resources',
    keywords: ['uncontrolled expansion', 'project scope', 'without', 'time', 'cost', 'resources'],
    fillTemplate:
      'The ___ ___ of project scope without appropriate adjustments to ___, ___ and ___.',
    fillBlanks: ['uncontrolled', 'expansion', 'time', 'cost', 'resources'],
  },
  {
    id: 'TOP25-23',
    rank: 23,
    priority: 'P4',
    term: 'Six Sigma',
    definition:
      'A data-driven approach to improving quality by reducing process variation and defects, with a target of 3.4 defects per million opportunities.',
    spanishSummary:
      'Enfoque basado en datos para mejorar calidad reduciendo la variación y defectos, con meta de 3.4 defectos por millón de oportunidades.',
    memoryFormula: 'Data-driven + Reduce variation & defects + 3.4 DPMO',
    keywords: ['data-driven', 'reducing', 'variation', 'defects', '3.4', 'million'],
    fillTemplate:
      'A ___ approach to improving quality by reducing process ___ and defects, with a target of ___ defects per ___ opportunities.',
    fillBlanks: ['data-driven', 'variation', '3.4', 'million'],
  },
  {
    id: 'TOP25-24',
    rank: 24,
    priority: 'P4',
    term: 'Risk Register',
    definition:
      'A document that records identified risks, their probability, impact, owners, responses and status.',
    spanishSummary:
      'Documento que registra los riesgos identificados, su probabilidad, impacto, responsables, respuestas y estado.',
    memoryFormula: 'Records Risks: Probability + Impact + Owners + Responses + Status',
    keywords: ['identified risks', 'probability', 'impact', 'owners', 'responses', 'status'],
    fillTemplate:
      'A document that records identified risks, their ___, ___, ___, ___ and status.',
    fillBlanks: ['probability', 'impact', 'owners', 'responses'],
  },
  {
    id: 'TOP25-25',
    rank: 25,
    priority: 'P4',
    term: 'Project Risk Management',
    definition:
      'The process of identifying, analyzing and responding to risks throughout the project life cycle to achieve project objectives.',
    spanishSummary:
      'Proceso de identificar, analizar y responder a los riesgos durante todo el ciclo de vida del proyecto para lograr sus objetivos.',
    memoryFormula: 'Identifying + Analyzing + Responding throughout project life cycle',
    keywords: ['identifying', 'analyzing', 'responding', 'project life cycle', 'project objectives'],
    fillTemplate:
      'The process of ___, ___ and ___ to risks throughout the project life cycle to achieve project ___.',
    fillBlanks: ['identifying', 'analyzing', 'responding', 'objectives'],
  },
];
