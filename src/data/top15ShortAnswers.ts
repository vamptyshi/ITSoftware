export type Top15Priority = 'P1' | 'P2';
export type StudyBlockId = 'B1' | 'B2' | 'B3';

export type AnswerSection =
  | {
      type: 'table';
      title?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'list';
      title?: string;
      ordered?: boolean;
      items: string[];
    }
  | {
      type: 'text';
      title?: string;
      body: string;
    };

export interface RequiredConcept {
  label: string;
  /** Any of these phrases/words (or all words inside a phrase) satisfies this concept */
  aliases: string[];
}

export interface FillBlankRow {
  prompt: string;
  /** Single-word blanks marked with ___ */
  template: string;
  blanks: string[];
}

export interface Top15ShortAnswer {
  id: string;
  rank: number;
  priority: Top15Priority;
  studyBlock: StudyBlockId;
  shortTopic: string;
  pattern: string;
  question: string;
  intro?: string;
  sections: AnswerSection[];
  memoryTrick: string;
  extraTrick?: {
    title: string;
    headers: string[];
    rows: string[][];
    note?: string;
  };
  requiredConcepts: RequiredConcept[];
  fillRows: FillBlankRow[];
}

export const TOP15_PRIORITIES: {
  id: Top15Priority;
  emoji: string;
  labelEs: string;
  labelEn: string;
  shortLabel: string;
  range: string;
  badgeClass: string;
  barClass: string;
}[] = [
  {
    id: 'P1',
    emoji: '🔴',
    labelEs: 'Prioridad máxima — SA1 a SA10',
    labelEn: 'Top Priority — SA1 to SA10',
    shortLabel: 'Prioridad máxima',
    range: 'SA1 – SA10',
    badgeClass: 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border-rose-500/30',
    barClass: 'bg-rose-500',
  },
  {
    id: 'P2',
    emoji: '🟠',
    labelEs: 'Prioridad alta — SA11 a SA15',
    labelEn: 'High Priority — SA11 to SA15',
    shortLabel: 'Prioridad alta',
    range: 'SA11 – SA15',
    badgeClass: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/30',
    barClass: 'bg-orange-500',
  },
];

export const STUDY_BLOCKS: {
  id: StudyBlockId;
  labelEs: string;
  labelEn: string;
  saList: string;
  minutes: string;
}[] = [
  {
    id: 'B1',
    labelEs: 'Bloque 1 · Procesos',
    labelEn: 'Block 1 · Processes',
    saList: 'SA1, SA2, SA4, SA10, SA12',
    minutes: '45 min',
  },
  {
    id: 'B2',
    labelEs: 'Bloque 2 · Listas y conceptos',
    labelEn: 'Block 2 · Lists & Concepts',
    saList: 'SA3, SA6, SA7, SA8, SA9',
    minutes: '40 min',
  },
  {
    id: 'B3',
    labelEs: 'Bloque 3 · Aplicación y estrategias',
    labelEn: 'Block 3 · Application & Strategies',
    saList: 'SA5, SA11, SA13, SA14, SA15',
    minutes: '40 min',
  },
];

export const TOP15_SHORT_ANSWERS: Top15ShortAnswer[] = [
  // ==================== SA1 ====================
  {
    id: 'SA1',
    rank: 1,
    priority: 'P1',
    studyBlock: 'B1',
    shortTopic: 'Scope Management',
    pattern: '6 processes + outputs',
    question:
      'Explain the six processes of Project Scope Management and their main outputs.',
    sections: [
      {
        type: 'table',
        headers: ['Process', 'Main outputs'],
        rows: [
          ['1. Plan Scope Management', 'Scope management plan and requirements management plan.'],
          ['2. Collect Requirements', 'Requirements documentation and requirements traceability matrix.'],
          ['3. Define Scope', 'Project scope statement.'],
          ['4. Create WBS', 'Scope baseline.'],
          ['5. Validate Scope', 'Accepted deliverables.'],
          ['6. Control Scope', 'Work performance information, change requests and plan updates.'],
        ],
      },
    ],
    memoryTrick: 'Plan → Collect → Define → Create → Validate → Control.',
    requiredConcepts: [
      { label: 'Plan Scope Management', aliases: ['plan scope management', 'plan scope'] },
      { label: 'Scope & Requirements Plans', aliases: ['scope management plan', 'requirements management plan'] },
      { label: 'Collect Requirements', aliases: ['collect requirements'] },
      { label: 'Requirements Doc / RTM', aliases: ['requirements documentation', 'traceability matrix', 'rtm'] },
      { label: 'Define Scope', aliases: ['define scope'] },
      { label: 'Project Scope Statement', aliases: ['scope statement'] },
      { label: 'Create WBS', aliases: ['create wbs', 'work breakdown structure'] },
      { label: 'Scope Baseline', aliases: ['scope baseline'] },
      { label: 'Validate Scope', aliases: ['validate scope'] },
      { label: 'Accepted Deliverables', aliases: ['accepted deliverables'] },
      { label: 'Control Scope', aliases: ['control scope'] },
      { label: 'WPI / Change Requests', aliases: ['work performance information', 'change requests'] },
    ],
    fillRows: [
      {
        prompt: '1. Plan Scope',
        template: '___ Scope Management → Scope management plan & ___ management plan.',
        blanks: ['Plan', 'requirements'],
      },
      {
        prompt: '2. Collect',
        template: '___ Requirements → Requirements documentation & requirements ___ matrix.',
        blanks: ['Collect', 'traceability'],
      },
      {
        prompt: '3. Define',
        template: '___ Scope → Project scope ___.',
        blanks: ['Define', 'statement'],
      },
      {
        prompt: '4. Create WBS',
        template: '___ WBS → Scope ___.',
        blanks: ['Create', 'baseline'],
      },
      {
        prompt: '5. Validate',
        template: '___ Scope → ___ deliverables.',
        blanks: ['Validate', 'Accepted'],
      },
      {
        prompt: '6. Control',
        template: '___ Scope → Work performance information, ___ requests & plan updates.',
        blanks: ['Control', 'change'],
      },
    ],
  },

  // ==================== SA2 ====================
  {
    id: 'SA2',
    rank: 2,
    priority: 'P1',
    studyBlock: 'B1',
    shortTopic: 'Schedule Management',
    pattern: '6 processes + outputs + conflicts',
    question:
      'Explain the six processes of Project Schedule Management, their main outputs and the main causes of schedule conflicts.',
    sections: [
      {
        type: 'table',
        headers: ['Process', 'Main outputs'],
        rows: [
          ['1. Plan Schedule Management', 'Schedule management plan.'],
          ['2. Define Activities', 'Activity list, activity attributes and milestone list.'],
          ['3. Sequence Activities', 'Project schedule network diagrams.'],
          ['4. Estimate Activity Durations', 'Duration estimates and basis of estimates.'],
          ['5. Develop Schedule', 'Schedule baseline and project schedule.'],
          ['6. Control Schedule', 'Schedule forecasts, work performance information and change requests.'],
        ],
      },
      {
        type: 'text',
        title: 'Main causes of schedule conflicts',
        body: 'Meeting deadlines is a major source of conflict because time is limited and inflexible. Different working styles, cultural differences and unrealistic deadlines can also cause schedule conflicts.',
      },
    ],
    memoryTrick: 'Plan → Define → Sequence → Estimate → Develop → Control.',
    requiredConcepts: [
      { label: 'Plan Schedule Management', aliases: ['plan schedule'] },
      { label: 'Define Activities', aliases: ['define activities'] },
      { label: 'Activity List / Milestones', aliases: ['activity list', 'milestone list', 'activity attributes'] },
      { label: 'Sequence Activities', aliases: ['sequence activities'] },
      { label: 'Network Diagrams', aliases: ['network diagram', 'network diagrams'] },
      { label: 'Estimate Activity Durations', aliases: ['estimate activity durations', 'estimate durations'] },
      { label: 'Duration Estimates', aliases: ['duration estimates', 'basis of estimates'] },
      { label: 'Develop Schedule', aliases: ['develop schedule'] },
      { label: 'Schedule Baseline / Schedule', aliases: ['schedule baseline', 'project schedule'] },
      { label: 'Control Schedule', aliases: ['control schedule'] },
      { label: 'Time Limited & Inflexible', aliases: ['inflexible', 'limited', 'deadlines'] },
      { label: 'Working Styles / Cultural / Unrealistic', aliases: ['working styles', 'cultural', 'unrealistic'] },
    ],
    fillRows: [
      {
        prompt: '1–2',
        template: '___ Schedule Management; ___ Activities (activity list, attributes & ___ list).',
        blanks: ['Plan', 'Define', 'milestone'],
      },
      {
        prompt: '3–4',
        template: '___ Activities (___ diagrams); ___ Activity Durations (duration estimates).',
        blanks: ['Sequence', 'network', 'Estimate'],
      },
      {
        prompt: '5–6',
        template: '___ Schedule (schedule ___); ___ Schedule (schedule forecasts & change requests).',
        blanks: ['Develop', 'baseline', 'Control'],
      },
      {
        prompt: 'Conflicts',
        template: 'Time is limited and ___; also working styles, ___ differences and ___ deadlines.',
        blanks: ['inflexible', 'cultural', 'unrealistic'],
      },
    ],
  },

  // ==================== SA3 ====================
  {
    id: 'SA3',
    rank: 3,
    priority: 'P1',
    studyBlock: 'B2',
    shortTopic: 'Scope Challenges',
    pattern: '2 definitions + 4 causes',
    question:
      'What is scope? What is Project Scope Management? Why is it challenging in IT projects?',
    sections: [
      {
        type: 'text',
        title: 'Scope',
        body: "All the work involved in creating the project's products and the processes used to create them.",
      },
      {
        type: 'text',
        title: 'Project Scope Management',
        body: 'The processes involved in defining and controlling what is or is not included in a project.',
      },
      {
        type: 'text',
        title: 'Challenges in IT projects',
        body: 'Requirements are often unclear and frequently change. Lack of user involvement and technological complexity can cause scope creep, rework, delays and increased costs.',
      },
    ],
    memoryTrick: 'Unclear requirements + Changes + Lack of involvement + Complexity.',
    requiredConcepts: [
      { label: 'Scope = Work + Products + Processes', aliases: ['all the work', 'products', 'processes'] },
      { label: 'Defining & Controlling Included/Not Included', aliases: ['defining and controlling', 'included', 'not included'] },
      { label: 'Unclear Requirements', aliases: ['unclear'] },
      { label: 'Frequent Changes', aliases: ['change', 'changes', 'frequently change'] },
      { label: 'Lack of User Involvement', aliases: ['user involvement', 'lack of involvement', 'involvement'] },
      { label: 'Technological Complexity', aliases: ['complexity', 'complex'] },
      { label: 'Consequences (Scope Creep / Rework / Delays / Cost)', aliases: ['scope creep', 'rework', 'delays', 'costs'] },
    ],
    fillRows: [
      {
        prompt: 'Scope',
        template: 'All the ___ involved in creating the ___ and the ___ used to create them.',
        blanks: ['work', 'products', 'processes'],
      },
      {
        prompt: 'Scope Mgmt',
        template: 'Processes for ___ and ___ what is or is ___ included in a project.',
        blanks: ['defining', 'controlling', 'not'],
      },
      {
        prompt: 'Challenges',
        template: 'Requirements are ___ and frequently ___; lack of user ___ and technological ___.',
        blanks: ['unclear', 'change', 'involvement', 'complexity'],
      },
      {
        prompt: 'Impact',
        template: 'Can cause scope ___, ___, delays and increased ___.',
        blanks: ['creep', 'rework', 'costs'],
      },
    ],
  },

  // ==================== SA4 ====================
  {
    id: 'SA4',
    rank: 4,
    priority: 'P1',
    studyBlock: 'B1',
    shortTopic: 'Cost Management',
    pattern: '4 processes',
    question: 'Describe the four processes of Project Cost Management.',
    sections: [
      {
        type: 'table',
        headers: ['Process', 'Description', 'Main output'],
        rows: [
          ['Plan Cost Management', 'Define how costs will be managed.', 'Cost management plan.'],
          ['Estimate Costs', 'Estimate the cost of required resources.', 'Cost estimates.'],
          ['Determine Budget', 'Allocate estimated costs to establish a budget.', 'Cost baseline.'],
          ['Control Costs', 'Monitor costs and manage budget changes.', 'Cost forecasts and change requests.'],
        ],
      },
      {
        type: 'text',
        body: 'The main objective is to complete the project within the approved budget.',
      },
    ],
    memoryTrick: 'Plan → Estimate → Determine → Control.',
    requiredConcepts: [
      { label: 'Plan Cost Management', aliases: ['plan cost management', 'plan cost'] },
      { label: 'Cost Management Plan', aliases: ['cost management plan'] },
      { label: 'Estimate Costs', aliases: ['estimate costs', 'estimate cost'] },
      { label: 'Cost Estimates', aliases: ['cost estimates', 'required resources'] },
      { label: 'Determine Budget', aliases: ['determine budget'] },
      { label: 'Cost Baseline', aliases: ['cost baseline'] },
      { label: 'Control Costs', aliases: ['control costs', 'control cost'] },
      { label: 'Cost Forecasts / Change Requests', aliases: ['cost forecasts', 'change requests', 'monitor costs'] },
      { label: 'Approved Budget Objective', aliases: ['approved budget', 'within budget'] },
    ],
    fillRows: [
      {
        prompt: '1. Plan',
        template: '___ Cost Management: define how costs will be managed → Cost management ___.',
        blanks: ['Plan', 'plan'],
      },
      {
        prompt: '2. Estimate',
        template: '___ Costs: estimate the cost of required ___ → Cost estimates.',
        blanks: ['Estimate', 'resources'],
      },
      {
        prompt: '3. Budget',
        template: '___ Budget: allocate estimated costs → Cost ___.',
        blanks: ['Determine', 'baseline'],
      },
      {
        prompt: '4. Control',
        template: '___ Costs: monitor costs & changes → Cost ___ and change requests (stay within approved ___).',
        blanks: ['Control', 'forecasts', 'budget'],
      },
    ],
  },

  // ==================== SA5 ====================
  {
    id: 'SA5',
    rank: 5,
    priority: 'P1',
    studyBlock: 'B3',
    shortTopic: 'Risk Responses',
    pattern: '5 + 5',
    question: 'Explain the response strategies for negative and positive risks.',
    sections: [
      {
        type: 'table',
        title: 'Negative risks — Threats',
        headers: ['Strategy', 'Description'],
        rows: [
          ['Avoidance', 'Eliminate the threat or its causes.'],
          ['Mitigation', 'Reduce the probability or impact of the threat.'],
          ['Transference', 'Transfer the risk to a third party.'],
          ['Acceptance', 'Accept the consequences if the risk occurs.'],
          ['Escalation', 'Refer the risk to a higher authority.'],
        ],
      },
      {
        type: 'table',
        title: 'Positive risks — Opportunities',
        headers: ['Strategy', 'Description'],
        rows: [
          ['Exploitation', 'Ensure that the opportunity occurs.'],
          ['Enhancement', 'Increase the probability or impact of the opportunity.'],
          ['Sharing', 'Share the opportunity with another party.'],
          ['Acceptance', 'Accept the opportunity without actively pursuing it.'],
          ['Escalation', 'Refer the opportunity to a higher authority.'],
        ],
      },
    ],
    memoryTrick: 'Avoid↔Exploit · Mitigate↔Enhance · Transfer↔Share · Accept↔Accept · Escalate↔Escalate.',
    extraTrick: {
      title: 'Truco para memorizar los pares',
      headers: ['Negative', 'Positive'],
      rows: [
        ['Avoid', 'Exploit'],
        ['Mitigate', 'Enhance'],
        ['Transfer', 'Share'],
        ['Accept', 'Accept'],
        ['Escalate', 'Escalate'],
      ],
      note: 'Solamente tenés que diferenciar las primeras tres.',
    },
    requiredConcepts: [
      { label: 'Avoidance (Eliminate)', aliases: ['avoidance', 'avoid'] },
      { label: 'Mitigation (Reduce)', aliases: ['mitigation', 'mitigate'] },
      { label: 'Transference (Third party)', aliases: ['transference', 'transfer'] },
      { label: 'Exploitation (Ensure)', aliases: ['exploitation', 'exploit'] },
      { label: 'Enhancement (Increase)', aliases: ['enhancement', 'enhance'] },
      { label: 'Sharing (Share)', aliases: ['sharing', 'share'] },
      { label: 'Acceptance (Both)', aliases: ['acceptance', 'accept'] },
      { label: 'Escalation (Higher authority)', aliases: ['escalation', 'escalate'] },
    ],
    fillRows: [
      {
        prompt: 'Negative 1–3',
        template: '___ (eliminate), ___ (reduce probability/impact), ___ (third party).',
        blanks: ['Avoidance', 'Mitigation', 'Transference'],
      },
      {
        prompt: 'Positive 1–3',
        template: '___ (ensure it occurs), ___ (increase probability/impact), ___ (another party).',
        blanks: ['Exploitation', 'Enhancement', 'Sharing'],
      },
      {
        prompt: 'Shared 4–5',
        template: 'Both threats and opportunities share ___ and ___ (refer to higher authority).',
        blanks: ['Acceptance', 'Escalation'],
      },
    ],
  },

  // ==================== SA6 ====================
  {
    id: 'SA6',
    rank: 6,
    priority: 'P1',
    studyBlock: 'B2',
    shortTopic: 'Organizational Frames',
    pattern: '4 frames',
    question: 'List and explain the four frames of organizations.',
    intro:
      'The four frames of organizations provide different perspectives for understanding how organizations operate.',
    sections: [
      {
        type: 'table',
        headers: ['Frame', 'Description'],
        rows: [
          ['Structural', 'Focuses on roles, responsibilities and organizational structure.'],
          ['Human Resources', "Focuses on people's needs, skills and motivation."],
          ['Political', 'Focuses on power, conflicts and competition for resources.'],
          ['Symbolic', 'Focuses on organizational culture, values and symbols.'],
        ],
      },
    ],
    memoryTrick: 'Structure → People → Power → Culture.',
    requiredConcepts: [
      { label: 'Structural (Roles & Responsibilities)', aliases: ['structural', 'roles', 'responsibilities'] },
      { label: 'Human Resources (Needs, Skills & Motivation)', aliases: ['human resources', 'human resource'] },
      { label: 'People / Needs / Motivation', aliases: ['needs', 'motivation', 'skills', 'people'] },
      { label: 'Political (Power, Conflicts & Competition)', aliases: ['political'] },
      { label: 'Power & Conflicts', aliases: ['power', 'conflicts', 'competition'] },
      { label: 'Symbolic (Culture, Values & Symbols)', aliases: ['symbolic'] },
      { label: 'Culture & Values', aliases: ['culture', 'values', 'symbols'] },
    ],
    fillRows: [
      {
        prompt: '1. Structural',
        template: '___ frame focuses on ___, responsibilities and organizational structure.',
        blanks: ['Structural', 'roles'],
      },
      {
        prompt: '2. HR',
        template: '___ Resources focuses on people’s needs, skills and ___.',
        blanks: ['Human', 'motivation'],
      },
      {
        prompt: '3. Political',
        template: '___ frame focuses on ___, conflicts and competition for resources.',
        blanks: ['Political', 'power'],
      },
      {
        prompt: '4. Symbolic',
        template: '___ frame focuses on organizational ___, values and symbols.',
        blanks: ['Symbolic', 'culture'],
      },
    ],
  },

  // ==================== SA7 ====================
  {
    id: 'SA7',
    rank: 7,
    priority: 'P1',
    studyBlock: 'B2',
    shortTopic: 'Maslow',
    pattern: '5 levels',
    question: "Explain Maslow's hierarchy of needs from the lowest to the highest level.",
    intro:
      "Maslow's theory states that human behavior is motivated by a hierarchy of needs. Lower-level needs generally must be satisfied before higher-level needs become strong motivators.",
    sections: [
      {
        type: 'table',
        headers: ['Level', 'Need', 'Description'],
        rows: [
          ['1', 'Physiological', 'Basic needs such as food, water and sleep.'],
          ['2', 'Safety', 'Security, protection and stability.'],
          ['3', 'Social', 'Friendship, relationships and belonging.'],
          ['4', 'Esteem', 'Recognition, respect and achievement.'],
          ['5', 'Self-actualization', "Personal growth and reaching one's full potential."],
        ],
      },
    ],
    memoryTrick: 'Physiological → Safety → Social → Esteem → Self-actualization.',
    requiredConcepts: [
      { label: 'Lower satisfied before higher', aliases: ['lower', 'higher', 'hierarchy'] },
      { label: '1. Physiological (Basic: food, water, sleep)', aliases: ['physiological'] },
      { label: '2. Safety (Security & stability)', aliases: ['safety'] },
      { label: '3. Social (Friendship & belonging)', aliases: ['social'] },
      { label: '4. Esteem (Recognition & respect)', aliases: ['esteem'] },
      { label: '5. Self-actualization (Full potential)', aliases: ['self-actualization', 'self actualization', 'actualization'] },
    ],
    fillRows: [
      {
        prompt: '1–2',
        template: '1. ___ (food, water, sleep) → 2. ___ (security, protection, stability).',
        blanks: ['Physiological', 'Safety'],
      },
      {
        prompt: '3–4',
        template: '3. ___ (friendship, belonging) → 4. ___ (recognition, respect, achievement).',
        blanks: ['Social', 'Esteem'],
      },
      {
        prompt: '5',
        template: '5. ___ (personal growth and reaching full ___).',
        blanks: ['Self-actualization', 'potential'],
      },
    ],
  },

  // ==================== SA8 ====================
  {
    id: 'SA8',
    rank: 8,
    priority: 'P1',
    studyBlock: 'B2',
    shortTopic: 'Knowledge Areas',
    pattern: '10 areas + 3 tools',
    question:
      'List the ten Project Management Knowledge Areas and provide three tools or techniques for one of them.',
    sections: [
      {
        type: 'list',
        title: 'The ten project management knowledge areas',
        ordered: true,
        items: [
          'Project Integration Management.',
          'Project Scope Management.',
          'Project Schedule Management.',
          'Project Cost Management.',
          'Project Quality Management.',
          'Project Resource Management.',
          'Project Communications Management.',
          'Project Risk Management.',
          'Project Procurement Management.',
          'Project Stakeholder Management.',
        ],
      },
      {
        type: 'list',
        title: 'Three tools and techniques for Project Schedule Management',
        ordered: false,
        items: [
          'Gantt Chart — Displays project activities over time.',
          'Network Diagram — Shows dependencies between activities.',
          'Critical Path Method — Identifies the longest path and determines project duration.',
        ],
      },
    ],
    memoryTrick: 'Memorizalos en el orden de los PowerPoint de tu profesora, desde Lecture 2 hasta Lecture 11.',
    requiredConcepts: [
      { label: 'Integration', aliases: ['integration'] },
      { label: 'Scope', aliases: ['scope'] },
      { label: 'Schedule', aliases: ['schedule'] },
      { label: 'Cost', aliases: ['cost'] },
      { label: 'Quality', aliases: ['quality'] },
      { label: 'Resource', aliases: ['resource', 'resources'] },
      { label: 'Communications', aliases: ['communication', 'communications'] },
      { label: 'Risk', aliases: ['risk'] },
      { label: 'Procurement', aliases: ['procurement'] },
      { label: 'Stakeholder', aliases: ['stakeholder'] },
      { label: 'Tool 1: Gantt Chart', aliases: ['gantt'] },
      { label: 'Tool 2: Network Diagram', aliases: ['network diagram'] },
      { label: 'Tool 3: Critical Path Method', aliases: ['critical path', 'cpm'] },
    ],
    fillRows: [
      {
        prompt: '1–5',
        template: '1. ___, 2. ___, 3. ___, 4. ___, 5. ___.',
        blanks: ['Integration', 'Scope', 'Schedule', 'Cost', 'Quality'],
      },
      {
        prompt: '6–10',
        template: '6. ___, 7. ___, 8. ___, 9. ___, 10. ___.',
        blanks: ['Resource', 'Communications', 'Risk', 'Procurement', 'Stakeholder'],
      },
      {
        prompt: '3 Schedule Tools',
        template: '___ Chart, ___ Diagram, and Critical ___ Method.',
        blanks: ['Gantt', 'Network', 'Path'],
      },
    ],
  },

  // ==================== SA9 ====================
  {
    id: 'SA9',
    rank: 9,
    priority: 'P1',
    studyBlock: 'B2',
    shortTopic: 'Project Management Plan',
    pattern: '6 elements',
    question: 'Describe the main contents of a Project Management Plan.',
    intro:
      'A Project Management Plan is a document that coordinates all project planning documents and guides project execution and control.',
    sections: [
      {
        type: 'list',
        title: 'Its main elements are:',
        ordered: true,
        items: [
          'Introduction and project overview.',
          'Description of the project organization.',
          'Management and technical processes.',
          'Work to be performed.',
          'Schedule and budget information.',
          'References to other project planning documents.',
        ],
      },
    ],
    memoryTrick: 'Overview → Organization → Processes → Work → Schedule and Budget → References.',
    requiredConcepts: [
      { label: 'Coordinates planning & guides execution/control', aliases: ['coordinates', 'execution', 'control'] },
      { label: '1. Introduction / Overview', aliases: ['introduction', 'overview'] },
      { label: '2. Project Organization', aliases: ['organization'] },
      { label: '3. Management & Technical Processes', aliases: ['management', 'technical', 'processes'] },
      { label: '4. Work to be Performed', aliases: ['work'] },
      { label: '5. Schedule & Budget', aliases: ['schedule', 'budget'] },
      { label: '6. References to Other Docs', aliases: ['references', 'other'] },
    ],
    fillRows: [
      {
        prompt: '1–3',
        template: '1. Introduction & ___; 2. Project ___; 3. Management & technical ___.',
        blanks: ['overview', 'organization', 'processes'],
      },
      {
        prompt: '4–6',
        template: '4. ___ to be performed; 5. ___ & budget; 6. ___ to other planning documents.',
        blanks: ['Work', 'Schedule', 'References'],
      },
    ],
  },

  // ==================== SA10 ====================
  {
    id: 'SA10',
    rank: 10,
    priority: 'P1',
    studyBlock: 'B1',
    shortTopic: 'Stakeholder Management',
    pattern: '4 processes',
    question: 'Explain the four processes of Project Stakeholder Management.',
    sections: [
      {
        type: 'table',
        headers: ['Process', 'Description'],
        rows: [
          ['Identify Stakeholders', 'Identify stakeholders and analyze their interests and influence.'],
          ['Plan Stakeholder Engagement', 'Develop strategies to engage stakeholders effectively.'],
          ['Manage Stakeholder Engagement', 'Communicate with stakeholders and address their needs and concerns.'],
          ['Monitor Stakeholder Engagement', 'Evaluate stakeholder relationships and adjust engagement strategies.'],
        ],
      },
    ],
    memoryTrick: 'Identify → Plan → Manage → Monitor.',
    requiredConcepts: [
      { label: 'Identify Stakeholders', aliases: ['identify stakeholders', 'identify'] },
      { label: 'Analyze Interests & Influence', aliases: ['interests', 'influence'] },
      { label: 'Plan Stakeholder Engagement', aliases: ['plan stakeholder engagement', 'plan stakeholder'] },
      { label: 'Develop Strategies', aliases: ['strategies', 'engage'] },
      { label: 'Manage Stakeholder Engagement', aliases: ['manage stakeholder engagement', 'manage stakeholder'] },
      { label: 'Communicate & Address Needs/Concerns', aliases: ['communicate', 'needs', 'concerns'] },
      { label: 'Monitor Stakeholder Engagement', aliases: ['monitor stakeholder engagement', 'monitor stakeholder'] },
      { label: 'Evaluate & Adjust', aliases: ['evaluate', 'adjust', 'relationships'] },
    ],
    fillRows: [
      {
        prompt: '1–2',
        template: '___ Stakeholders (interests & ___); ___ Stakeholder Engagement (develop strategies).',
        blanks: ['Identify', 'influence', 'Plan'],
      },
      {
        prompt: '3–4',
        template: '___ Stakeholder Engagement (___ & address needs); ___ Stakeholder Engagement (___ & adjust).',
        blanks: ['Manage', 'communicate', 'Monitor', 'evaluate'],
      },
    ],
  },

  // ==================== SA11 ====================
  {
    id: 'SA11',
    rank: 11,
    priority: 'P2',
    studyBlock: 'B3',
    shortTopic: 'Process Groups',
    pattern: '5 groups',
    question: 'Describe the five Project Management Process Groups.',
    sections: [
      {
        type: 'table',
        headers: ['Process group', 'Description'],
        rows: [
          ['Initiating', 'Define and authorize the project or phase.'],
          ['Planning', 'Establish objectives and determine how to achieve them.'],
          ['Executing', 'Perform the work defined in the project management plan.'],
          ['Monitoring and Controlling', 'Track performance and take corrective actions.'],
          ['Closing', 'Formally complete the project or phase.'],
        ],
      },
    ],
    memoryTrick: 'Initiating → Planning → Executing → Monitoring and Controlling → Closing.',
    requiredConcepts: [
      { label: 'Initiating (Define & authorize)', aliases: ['initiating'] },
      { label: 'Authorize project/phase', aliases: ['authorize', 'define'] },
      { label: 'Planning (Objectives & how to achieve)', aliases: ['planning'] },
      { label: 'Executing (Perform the work)', aliases: ['executing'] },
      { label: 'Monitoring and Controlling', aliases: ['monitoring and controlling', 'monitoring'] },
      { label: 'Track performance & corrective actions', aliases: ['track', 'corrective'] },
      { label: 'Closing (Formally complete)', aliases: ['closing'] },
    ],
    fillRows: [
      {
        prompt: '1–2',
        template: '___ (define & ___ the project); ___ (establish ___ & how to achieve them).',
        blanks: ['Initiating', 'authorize', 'Planning', 'objectives'],
      },
      {
        prompt: '3–5',
        template: '___ (perform work); ___ and Controlling (track & ___ actions); ___ (formally complete).',
        blanks: ['Executing', 'Monitoring', 'corrective', 'Closing'],
      },
    ],
  },

  // ==================== SA12 ====================
  {
    id: 'SA12',
    rank: 12,
    priority: 'P2',
    studyBlock: 'B1',
    shortTopic: 'Quality Management',
    pattern: '3 processes',
    question: 'Explain the three processes of Project Quality Management.',
    sections: [
      {
        type: 'table',
        headers: ['Process', 'Description'],
        rows: [
          ['Plan Quality Management', 'Identify quality requirements and determine how to meet them.'],
          ['Manage Quality', 'Ensure that project processes follow quality standards and improve them.'],
          ['Control Quality', 'Inspect and test deliverables to verify that they meet quality requirements.'],
        ],
      },
    ],
    memoryTrick: 'Plan Quality → Standards · Manage Quality → Processes · Control Quality → Products.',
    requiredConcepts: [
      { label: 'Plan Quality Management', aliases: ['plan quality'] },
      { label: 'Identify requirements & how to meet', aliases: ['identify', 'requirements', 'standards'] },
      { label: 'Manage Quality', aliases: ['manage quality'] },
      { label: 'Processes follow standards & improve', aliases: ['processes', 'improve'] },
      { label: 'Control Quality', aliases: ['control quality'] },
      { label: 'Inspect & test deliverables', aliases: ['inspect', 'test', 'deliverables', 'verify'] },
    ],
    fillRows: [
      {
        prompt: '1. Plan',
        template: '___ Quality Management: identify quality ___ and how to meet them.',
        blanks: ['Plan', 'requirements'],
      },
      {
        prompt: '2. Manage',
        template: '___ Quality: ensure project ___ follow quality ___ and improve them.',
        blanks: ['Manage', 'processes', 'standards'],
      },
      {
        prompt: '3. Control',
        template: '___ Quality: ___ and test ___ to verify they meet requirements.',
        blanks: ['Control', 'inspect', 'deliverables'],
      },
    ],
  },

  // ==================== SA13 ====================
  {
    id: 'SA13',
    rank: 13,
    priority: 'P2',
    studyBlock: 'B3',
    shortTopic: 'Tuckman',
    pattern: '5 stages',
    question: "Describe the five stages of Tuckman's Team Development Model.",
    sections: [
      {
        type: 'table',
        headers: ['Stage', 'Description'],
        rows: [
          ['Forming', 'Team members meet and learn about the project.'],
          ['Storming', 'Conflicts and disagreements arise among team members.'],
          ['Norming', 'Team members establish rules, trust and cooperation.'],
          ['Performing', 'The team works effectively to achieve project objectives.'],
          ['Adjourning', 'The team completes its work and disbands.'],
        ],
      },
    ],
    memoryTrick: 'Forming → Storming → Norming → Performing → Adjourning (Meet → Fight → Cooperate → Work → Finish).',
    requiredConcepts: [
      { label: 'Forming (Meet & learn)', aliases: ['forming'] },
      { label: 'Storming (Conflicts & disagreements)', aliases: ['storming'] },
      { label: 'Norming (Rules, trust & cooperation)', aliases: ['norming'] },
      { label: 'Performing (Work effectively)', aliases: ['performing'] },
      { label: 'Adjourning (Completes & disbands)', aliases: ['adjourning'] },
    ],
    fillRows: [
      {
        prompt: '1–3',
        template: '1. ___ (meet & learn) → 2. ___ (___ arise) → 3. ___ (rules, trust & cooperation).',
        blanks: ['Forming', 'Storming', 'conflicts', 'Norming'],
      },
      {
        prompt: '4–5',
        template: '4. ___ (work effectively to achieve objectives) → 5. ___ (completes work & ___).',
        blanks: ['Performing', 'Adjourning', 'disbands'],
      },
    ],
  },

  // ==================== SA14 ====================
  {
    id: 'SA14',
    rank: 14,
    priority: 'P2',
    studyBlock: 'B3',
    shortTopic: 'Conflict Resolution',
    pattern: '6 techniques',
    question: 'Explain the six conflict resolution techniques.',
    sections: [
      {
        type: 'table',
        headers: ['Technique', 'Description'],
        rows: [
          ['Confrontation', 'Address the conflict directly using a problem-solving approach.'],
          ['Compromise', 'Each party gives up something to reach an agreement.'],
          ['Smoothing', 'Emphasize areas of agreement and minimize differences.'],
          ['Forcing', "Impose one party's decision on another."],
          ['Withdrawal', 'Avoid or postpone the conflict.'],
          ['Collaborating', 'Combine different viewpoints to reach a mutually acceptable solution.'],
        ],
      },
    ],
    memoryTrick: 'Confrontation · Compromise · Smoothing · Forcing · Withdrawal · Collaborating.',
    extraTrick: {
      title: 'Truco para reconocerlas',
      headers: ['Keyword', 'Technique'],
      rows: [
        ['Solve the problem directly', 'Confrontation'],
        ['Give and take', 'Compromise'],
        ['Emphasize agreements', 'Smoothing'],
        ['Win-lose', 'Forcing'],
        ['Avoid', 'Withdrawal'],
        ['Consensus', 'Collaborating'],
      ],
    },
    requiredConcepts: [
      { label: 'Confrontation (Direct problem-solving)', aliases: ['confrontation', 'confront'] },
      { label: 'Compromise (Give up something)', aliases: ['compromise'] },
      { label: 'Smoothing (Emphasize agreement)', aliases: ['smoothing', 'smooth'] },
      { label: 'Forcing (Impose / win-lose)', aliases: ['forcing', 'force'] },
      { label: 'Withdrawal (Avoid / postpone)', aliases: ['withdrawal', 'withdraw'] },
      { label: 'Collaborating (Combine viewpoints / consensus)', aliases: ['collaborating', 'collaborate', 'collaboration'] },
    ],
    fillRows: [
      {
        prompt: '1–3',
        template: '___ (solve directly); ___ (each gives up something); ___ (emphasize agreements).',
        blanks: ['Confrontation', 'Compromise', 'Smoothing'],
      },
      {
        prompt: '4–6',
        template: '___ (impose decision); ___ (avoid or postpone); ___ (combine viewpoints).',
        blanks: ['Forcing', 'Withdrawal', 'Collaborating'],
      },
    ],
  },

  // ==================== SA15 ====================
  {
    id: 'SA15',
    rank: 15,
    priority: 'P2',
    studyBlock: 'B3',
    shortTopic: 'Communication Methods',
    pattern: '3 methods',
    question: 'Explain the three communication methods and provide examples.',
    sections: [
      {
        type: 'table',
        headers: ['Method', 'Description', 'Examples'],
        rows: [
          [
            'Interactive Communication',
            'A two-way exchange of information between two or more people.',
            'Meetings, phone calls and video conferences.',
          ],
          [
            'Push Communication',
            'Information is sent directly to recipients without their request.',
            'Emails, reports and voice messages.',
          ],
          [
            'Pull Communication',
            'Information is made available for recipients to access when needed.',
            'Websites, wikis and knowledge repositories.',
          ],
        ],
      },
    ],
    memoryTrick: 'Interactive = Talk · Push = Send · Pull = Access.',
    requiredConcepts: [
      { label: 'Interactive Communication', aliases: ['interactive'] },
      { label: 'Two-way exchange + examples (meetings/calls)', aliases: ['two-way', 'two way', 'meetings', 'phone', 'video'] },
      { label: 'Push Communication', aliases: ['push'] },
      { label: 'Sent directly + examples (emails/reports)', aliases: ['sent', 'emails', 'email', 'reports', 'voice'] },
      { label: 'Pull Communication', aliases: ['pull'] },
      { label: 'Access when needed + examples (websites/wikis)', aliases: ['access', 'websites', 'wikis', 'repositories'] },
    ],
    fillRows: [
      {
        prompt: '1. Interactive',
        template: '___ Communication: ___ exchange (meetings, phone calls, video conferences).',
        blanks: ['Interactive', 'two-way'],
      },
      {
        prompt: '2. Push',
        template: '___ Communication: sent directly without request (___, reports, voice messages).',
        blanks: ['Push', 'emails'],
      },
      {
        prompt: '3. Pull',
        template: '___ Communication: made available to ___ when needed (websites, ___, repositories).',
        blanks: ['Pull', 'access', 'wikis'],
      },
    ],
  },
];
