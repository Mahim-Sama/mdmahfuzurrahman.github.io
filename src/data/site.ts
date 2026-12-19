/**
 * All of the site's content lives in this file.
 * Edit the text here — the components only handle layout.
 *
 * Key terms: wrap a phrase in **double stars** to give it a subtle highlight, so readers skimming the page
 * catch it first. Works in the About paragraphs, experience highlights, the featured model and project blurbs.
 * Use a few per paragraph at most — if everything stands out, nothing does.
 */

export const profile = {
  name: 'Md. Mahfuzur Rahman',
  nickname: 'Mahim',
  role: 'ML Researcher & Engineer',
  location: 'Dhaka, Bangladesh',
  email: 'mahim1066@gmail.com',
  phone: '+880 1914 603813',
  phoneHref: 'tel:+8801914603813',
  cv: 'docs/CV_of_Md__Mahfuzur_Rahman_v2.pdf',
  /** Hero introduction: who you are, in one or two sentences. */
  headline:
    'I research how machines perceive and predict the world, and I build the models, datasets and tools that put that research to work.',
  /** Short "currently working on" line shown in the hero. */
  now: 'World models for autonomous driving',
  /** Words typed one after another in the hero's "> focus:" line. */
  typed: ['world_models', 'autonomous_driving', 'computer_vision', 'vision_robotics', 'cyber_defense', 'vision_language'],
  /**
   * The three rows under the hero introduction (the "constellation").
   * Each item names a real contribution, with a short proof line and a link to it.
   * `note` may contain {downloads}, replaced at build time with the Hugging Face count.
   * Items without `href` are shown as plain text (used for "Next", where there is no work to link yet).
   */
  focus: [
    {
      k: 'Research',
      items: [
        { name: 'TriCosmos', note: 'driving world model · −2.1 m LiDAR error', href: '#c-tricosmos' },
        { name: 'WALDO', note: 'one-shot object detection', href: '#c-waldo' },
        { name: 'VLCE', note: 'first author · ALVR 2026', href: '#c-vlce' },
      ],
    },
    {
      k: 'Built',
      items: [
        { name: 'TriCosmos-2.5', note: '{downloads} downloads · 30 days', href: 'https://huggingface.co/SORALab/TriCosmos-2.5-predict' },
        { name: 'BanglaCalamityMMD', note: '7,903 text–image pairs · IJDRR', href: '#c-calamity' },
        { name: 'PCMDE', note: 'open-source benchmark', href: '#c-pcmde' },
      ],
    },
    {
      k: 'Next',
      items: [
        { name: 'Cyber defense', note: 'AI security · adversarial ML' },
        { name: 'Vision robotics', note: 'perception that holds up' },
      ],
    },
  ] as { k: string; items: { name: string; note: string; href?: string }[] }[],
  /** Compact intro shown first in About. The full paragraphs below open from its "Read more" button. */
  aboutShort:
    "I am a **machine learning engineer and researcher** specializing in **computer vision**. I am also interested in **cyber defense**, **AI security** and **vision robotics**. I have worked with cutting-edge tools for machine learning and am eager to explore new topics where I can contribute innovative ideas. I am always looking for opportunities to grow, as I believe learning never ends. I hold the conviction that knowledge is invaluable, and challenges only serve to strengthen us. My goal is to expand my knowledge further and use it to make a positive impact on the world. I am actively looking for **PhD or Master’s opportunities** in my areas of interest.",
  /** Full About paragraphs, inside the "Read more" tray. Each gets a small label; use **double stars** for key terms. */
  about: [
    { label: 'Now', text: "Since March 2024 I've been on the ML team at **Silicon Orchard Ltd.**, where research and engineering are the same job. I propose models, then write the code that **trains and evaluates** them and ship the tools around them, from an **agentic one-shot retrieval** pipeline to a **RAG service deployed** on a client's own servers." },
    { label: 'Research', text: 'My current research is on **world models** for **autonomous driving**. I proposed **TriCosmos**, a driving world model that forecasts what a car’s **RGB camera, thermal camera and LiDAR** will record over the next two seconds, even in fog, rain, snow and at night. I also co-authored **WALDO**, which uses world-model features to find one specific car or aircraft in a crowded scene from a single photo. Earlier, I worked on knowledge-enhanced captioning of disaster imagery, rule-guided clustering, **multimodal datasets** for low-resource Bangla, and the **security risks of AI coding assistants**.' },
    { label: 'Next', text: 'Moving forward, my goal is to excel in **vision robotics** or **cybersecurity and cyber defense**, fields where systems must reliably perceive their environment and withstand threats, rather than merely performing well on tests.' },
  ],
  interests: [
    'World Models',
    'Autonomous Driving',
    'Computer Vision',
    'Vision Robotics',
    'Cybersecurity',
    'Cyber Defense',
    'AI Security',
    'Adversarial ML',
    'Vision-Language Models',
    'Generative AI',
    'Graph Neural Networks',
  ],
};

export type SocialKey =
  | 'linkedin'
  | 'github'
  | 'scholar'
  | 'researchgate'
  | 'kaggle'
  | 'huggingface'
  | 'x';

export const socials: { key: SocialKey; label: string; handle: string; href: string }[] = [
  { key: 'linkedin', label: 'LinkedIn', handle: 'mahfuzur-mahim-rahman', href: 'https://www.linkedin.com/in/mahfuzur-mahim-rahman/' },
  { key: 'github', label: 'GitHub', handle: 'Mahim-Sama', href: 'https://github.com/Mahim-Sama' },
  { key: 'scholar', label: 'Google Scholar', handle: 'Scholar profile', href: 'https://scholar.google.com/citations?user=2MtNSl0AAAAJ&hl=en' },
  { key: 'researchgate', label: 'ResearchGate', handle: 'Md-Mahfuzur-Rahman-32', href: 'https://www.researchgate.net/profile/Md-Mahfuzur-Rahman-32' },
  { key: 'kaggle', label: 'Kaggle', handle: 'mahfuzurmahimrahman', href: 'https://www.kaggle.com/mahfuzurmahimrahman/models' },
  { key: 'huggingface', label: 'Hugging Face', handle: 'Miham-Sama', href: 'https://huggingface.co/Miham-Sama' },
  { key: 'x', label: 'X', handle: '@MI05ic50', href: 'https://x.com/MI05ic50' },
];

/** Google Scholar numbers. There is no public API, so update these by hand now and then. */
export const scholar = {
  citations: 76,
  hIndex: 4,
  i10Index: 2,
  asOf: 'Dec 2026',
};

/* ------------------------------------------------------------------ */
/* Contributions                                                       */
/* ------------------------------------------------------------------ */

export type Contribution = {
  /** Anchor id; the hero rows link here. */
  id: string;
  name: string;
  /** What kind of contribution this is: a model, a dataset, a metric… */
  kind: string;
  /** Start of the paper's title in `publications`; venue and year are read from it. */
  paper?: string;
  /** Animated figure (drawn in src/scripts/figures.ts) and its caption. */
  figure: { kind: FigureKind; caption: string };
  /** One or two sentences on what it does. Lead with the result. **double stars** highlight. */
  claim: string;
  /** Headline numbers. `v` may contain {downloads}, replaced at build time. */
  metrics?: { v: string; k: string }[];
  links: { label: string; href: string }[];
  /** Shown as the wide card at the top. */
  wide?: boolean;
};

export const contributions: Contribution[] = [
  {
    id: 'c-tricosmos',
    name: 'TriCosmos',
    kind: 'Driving world model',
    paper: 'Beyond the Camera',
    wide: true,
    figure: { kind: 'tricosmos', caption: 'Five observed frames, then a 20-frame forecast for all three sensors, through rain, fog, snow and night.' },
    claim:
      'To our knowledge, the **first world model to forecast RGB, thermal and LiDAR together**: it watches 0.5 s of driving and predicts the next 2 s for all three sensors, **in fog, rain, snow and at night**.',
    metrics: [
      { v: '−2.1 m', k: '2-second LiDAR error, from showing all three sensors as one video' },
      { v: '{downloads}', k: 'Hugging Face downloads, last 30 days' },
      { v: '5 → 20', k: 'frames observed → frames forecast' },
    ],
    links: [
      { label: 'Paper', href: 'https://arxiv.org/abs/2611.22669' },
      { label: 'Model (lab)', href: 'https://huggingface.co/SORALab/TriCosmos-2.5-predict' },
      { label: 'Model (mine)', href: 'https://huggingface.co/Miham-Sama/TriCosmos-2.5-predict' },
      { label: 'Kaggle', href: 'https://www.kaggle.com/models/mahfuzurmahimrahman/tricosmos-2.5-predict' },
    ],
  },
  {
    id: 'c-waldo',
    name: 'WALDO',
    kind: 'One-shot detection',
    paper: 'WALDO',
    figure: { kind: 'waldo', caption: 'One photo from another angle; WALDO finds that exact item among look-alikes, or its presence score reports it absent.' },
    claim:
      'Show it **one photo of an object** and it finds that exact instance in a cluttered scene, or says it isn’t there, with **no per-object training**. A small head reads frozen DINOv3 and V-JEPA 2.1 world-model features.',
    metrics: [
      { v: '47.9%', k: 'first-guess hits on unseen objects (S@1), vs ≤ 0.6% for OWLv2, Qwen2.5-VL-7B and template matching' },
      { v: '3.3M', k: 'trainable parameters; the backbones stay frozen' },
    ],
    links: [{ label: 'Paper', href: 'https://arxiv.org/abs/2608.28216' }],
  },
  {
    id: 'c-calamity',
    name: 'BanglaCalamityMMD',
    kind: 'Benchmark dataset',
    paper: 'BanglaCalamityMMD',
    figure: { kind: 'calamity', caption: 'Posts stream in and are sorted into disaster categories.' },
    claim: 'A **text-and-image dataset** for identifying disasters in Bangla news and social-media posts, a **low-resource language**, as they are reported.',
    metrics: [
      { v: '7,903', k: 'annotated text–image pairs' },
      { v: '8', k: 'categories' },
    ],
    links: [
      { label: 'Paper', href: 'https://doi.org/10.1016/j.ijdrr.2025.105800' },
      { label: 'Dataset', href: 'https://data.mendeley.com/datasets/7dggbjn5sd/1' },
    ],
  },
  {
    id: 'c-pcmde',
    name: 'PCMDE',
    kind: 'Evaluation metric',
    paper: 'Physical Context Based',
    figure: { kind: 'pcmde', caption: 'Detect parts, check physical rules, score. An engine above the fuselage fails.' },
    claim:
      'Scores whether a synthetic image is **physically plausible**, catching the structural errors that **CLIPScore and VQA scores miss**. Detectors and VLMs find the parts; an LLM checks them against physics rules.',
    links: [
      { label: 'Paper', href: 'https://arxiv.org/abs/2511.15204' },
      { label: 'Code', href: 'https://github.com/Mahim-Sama/PCMDE' },
    ],
  },
  {
    id: 'c-vlce',
    name: 'VLCE',
    kind: 'Disaster captioning',
    paper: 'VLCE',
    figure: { kind: 'vlce', caption: 'YOLO detections, a generic VLM caption, knowledge-graph terms, then a damage-aware caption.' },
    claim: 'Feeds **ConceptNet and WordNet** knowledge into captions of satellite and UAV disaster imagery, so they describe damage, not just objects.',
    metrics: [
      { v: '95.33%', k: 'of image pairs where its captions beat QwenVL (InfoMetIC, RescueNet)' },
      { v: '1,566', k: 'disaster terms added from ConceptNet and WordNet' },
    ],
    links: [
      { label: 'Paper', href: 'https://arxiv.org/abs/2509.21609' },
      { label: 'Workshop', href: 'https://alvr-workshop.github.io/' },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Experience                                                          */
/* ------------------------------------------------------------------ */

export const experience = [
  {
    role: 'Machine Learning Engineer',
    org: 'Silicon Orchard Ltd.',
    orgHref: 'https://www.siliconorchard.com/',
    period: 'Mar 2024 — Present',
    highlights: [
      {
        title: 'TriCosmos world model',
        text: 'Proposed a **tri-modal driving world model** and built its codebase, evaluation pipeline and **LoRA post-training** on Cosmos-Predict2.5-2B.',
        /** Optional: link to the matching contribution card instead of repeating its details here. */
        link: { label: 'See the TriCosmos card', href: '#c-tricosmos' },
      },
      {
        title: 'Agentic one-shot retrieval',
        text: 'Designed a **training-free retrieval cascade** (OWLv2 / Grounding DINO → SigLIP2 / CLIP → DINOv2) re-ranked by a **ReAct VLM agent** that reasons over seven deterministic visual tools.',
      },
      {
        title: 'GraphRAG for detection',
        text: 'Combined image features with a **knowledge graph** in a Dockerised FalkorDB, using GraphRAG to give an **object detector semantic context**.',
      },
      {
        title: 'VLM fine-tuning & evaluation',
        text: '**Fine-tuned a vision-language model** on domain-specific subjects and assessed the generated images with checks that go **beyond CLIPScore**.',
      },
      {
        title: 'Clustering research',
        text: '**Physics-guided clustering** for vehicle sub-types, plus **fuzzy c-means** with autoencoder text features for an operations project.',
      },
      {
        title: 'RAG in production',
        text: 'Implemented a **RAG system** for a corporate client and **deployed** its FastAPI service **on the company’s own servers**.',
      },
    ],
    stack: ['PyTorch', 'Cosmos', 'LoRA', 'YOLO', 'Grounding DINO', 'CLIP / SigLIP2', 'DINOv2', 'GraphRAG', 'FalkorDB', 'FastAPI', 'Docker'],
  },
];

export const education = [
  {
    school: 'Ahsanullah University of Science and Technology',
    degree: 'B.Sc. in Computer Science and Engineering',
    period: 'Graduated Dec 2023',
    detail: 'CGPA 2.85 / 4.00',
  },
];

export const tests = [{ name: 'TOEFL iBT', score: '92', detail: 'Reading 20 · Listening 22 · Speaking 27 · Writing 23' }];

export const skills = [
  { group: 'Languages', items: ['Python', 'C++', 'C', 'Java', 'LaTeX'] },
  { group: 'Deep learning', items: ['PyTorch', 'TensorFlow', 'Keras', 'LangChain', 'LangGraph'] },
  { group: 'Techniques', items: ['RAG / GraphRAG', 'Fine-tuning & LoRA', 'Prompt engineering', 'Agents (ReAct, MCP)'] },
  { group: 'Tools & serving', items: ['FastAPI', 'Docker', 'Streamlit', 'Postman', 'MS SQL', 'Kivy'] },
];

/* ------------------------------------------------------------------ */
/* Selected work                                                       */
/* ------------------------------------------------------------------ */

export const featured = {
  kicker: 'Featured model',
  title: 'TriCosmos-2.5-predict',
  subtitle: 'The model I proposed in “Beyond the Camera”: a **driving world model** that forecasts **RGB, thermal and LiDAR depth together**.',
  body:
    'Given five observed frames (0.5 s at 10 Hz), it predicts the next twenty (2 s) for all three sensors at once, **in fog, rain, snow and at night**. The trick is to show the three sensors to the model as **one video: a 2×2 grid of sensor tiles**. It is NVIDIA Cosmos-Predict2.5-2B **post-trained with LoRA** on real DSERT-RoLL driving data.',
  facts: [
    { k: 'Observed', v: '5 frames' },
    { k: 'Forecast', v: '20 frames · 2 s' },
    { k: 'Sensors', v: 'RGB · Thermal · LiDAR' },
    { k: 'Base', v: 'Cosmos-Predict2.5-2B' },
  ],
  links: [
    { label: 'Paper (arXiv)', href: 'https://arxiv.org/abs/2611.22669' },
    { label: 'Hugging Face (lab)', href: 'https://huggingface.co/SORALab/TriCosmos-2.5-predict' },
    { label: 'Hugging Face (mine)', href: 'https://huggingface.co/Miham-Sama/TriCosmos-2.5-predict' },
    { label: 'Kaggle', href: 'https://www.kaggle.com/models/mahfuzurmahimrahman/tricosmos-2.5-predict' },
  ],
  /** Hugging Face model ids whose 30-day downloads are summed at build time. */
  hfModels: ['Miham-Sama/TriCosmos-2.5-predict', 'SORALab/TriCosmos-2.5-predict'],
  /** Shown if the Hugging Face API can't be reached during the build. */
  downloadsFallback: 1400,
};

export type Project = {
  title: string;
  blurb: string;
  tags: string[];
  links: { label: string; href: string }[];
  kind: 'research' | 'tool' | 'learning';
};

export const projects: Project[] = [
  {
    title: 'PCMDE',
    blurb:
      'Scores whether a synthetic image is **physically plausible**, not just on-caption. Detects parts with a detector plus **two VLMs**, checks them against **JSON physics rules**, then asks an **LLM for a verdict**.',
    tags: ['YOLOv12', 'Grounding DINO + SAM', 'DeepSeek-VL2', 'Pixtral'],
    links: [
      { label: 'Code', href: 'https://github.com/Mahim-Sama/PCMDE' },
      { label: 'Paper', href: 'https://arxiv.org/abs/2511.15204' },
    ],
    kind: 'research',
  },
  {
    title: 'ExamHelper',
    blurb:
      'A **RAG study assistant**. Ingests PDFs, notes and handwritten pages (OCR), runs **hybrid dense + BM25 search with reranking**, and answers questions, writes practice problems or builds recap PDFs.',
    tags: ['RAG', 'Pinecone', 'Cohere rerank', 'Claude'],
    links: [{ label: 'Code', href: 'https://github.com/Mahim-Sama/examHelper' }],
    kind: 'tool',
  },
  {
    title: 'KMSWC',
    blurb:
      '**Desktop simulator** for a two-stage, six-layer composting process, tracking temperature, moisture, volatile solids and oxygen hour by hour. Software for a **co-authored paper**.',
    tags: ['Python', 'Simulation', 'Desktop app'],
    links: [
      { label: 'Code', href: 'https://github.com/Mahim-Sama/kmswc' },
      { label: 'Paper', href: 'https://arxiv.org/abs/2606.24556' },
    ],
    kind: 'research',
  },
  {
    title: 'Segmentation → detection',
    blurb:
      'Converts RescueNet **semantic masks into YOLO bounding boxes** with OpenCV, fitting minimum-area boxes so neighbouring objects overlap as little as possible.',
    tags: ['OpenCV', 'YOLO format', 'RescueNet'],
    links: [
      { label: 'Code', href: 'https://github.com/Mahim-Sama/Converting_dataset_Semantic_to_Obj_detection' },
      { label: 'Polygons variant', href: 'https://github.com/Mahim-Sama/Drawing-Bounding-box-and-Polygons-using-Areas-of-Masks' },
    ],
    kind: 'tool',
  },
  {
    title: 'ECG classification study',
    blurb:
      'EDA plus a side-by-side of **five supervised models**, k-means, and **three ensembles** (Random Forest, Gradient Boosting, XGBoost) on an ECG dataset.',
    tags: ['scikit-learn', 'XGBoost', 'EDA'],
    links: [{ label: 'Code', href: 'https://github.com/Mahim-Sama/ML_learning_ECG_dataset' }],
    kind: 'learning',
  },
  {
    title: 'Apparel CNN suite',
    blurb:
      'The same apparel dataset through five models: VGG16, ResNetV2 and Inception **transfer learning**, plus **custom CNNs** in PyTorch and Keras.',
    tags: ['Transfer learning', 'PyTorch', 'Keras'],
    links: [
      { label: 'VGG16', href: 'https://github.com/Mahim-Sama/Apparel_dataset_VGG_net' },
      { label: 'ResNetV2', href: 'https://github.com/Mahim-Sama/Apparel_resNetv2' },
      { label: 'Inception', href: 'https://github.com/Mahim-Sama/Apparel_incetionNet' },
      { label: 'PyTorch', href: 'https://github.com/Mahim-Sama/own_CNN_model_pytorch' },
      { label: 'Keras', href: 'https://github.com/Mahim-Sama/own_CNN_model_keras' },
    ],
    kind: 'learning',
  },
];

/* ------------------------------------------------------------------ */
/* Publications                                                        */
/* ------------------------------------------------------------------ */

export type FigureKind =
  | 'tricosmos'
  | 'waldo'
  | 'meme'
  | 'compost'
  | 'pcmde'
  | 'vlce'
  | 'dartvae'
  | 'frea'
  | 'sok'
  | 'uav'
  | 'uddessho'
  | 'calamity';

export type Publication = {
  title: string;
  authors: string[];
  venue: string;
  year?: number;
  status: 'Journal' | 'Conference' | 'Workshop' | 'Preprint';
  topic: 'Vision' | 'Language' | 'Multimodal' | 'Security' | 'Other';
  /** One or two plain-language sentences, taken from the abstract. */
  summary: string;
  /** Animated figure shown beside the paper (drawn in src/scripts/figures.ts). */
  figure: { kind: FigureKind; caption: string };
  links: { label: string; href: string }[];
  /** Google Scholar "Cited by" count, if you want it shown. */
  citations?: number;
  /** If the paper marks the first N authors as equal contribution, set N here. */
  equal?: number;
  /** Featured papers are shown large at the top of the Research section. */
  featured?: boolean;
  /** Anchor id, so other parts of the page can link to this paper. */
  id?: string;
  /** What you built from this paper (shown on featured cards). */
  built?: { label: string; href: string }[];
};

/** Your name as it appears in author lists — it gets highlighted. */
export const ME = 'Md. Mahfuzur Rahman';

export const publications: Publication[] = [
  {
    id: 'paper-beyond-the-camera',
    featured: true,
    title: 'Beyond the Camera: A Tri-Modal Driving World Model for Future RGB, Thermal, and LiDAR Forecasting in Adverse Weather',
    authors: ['Faysal Mehrab Chowdhury', ME, 'Ahmed Rafi Hasan', 'Kishor Datta Gupta', 'Mohd Ariful Haque', 'Savannah Shannon'],
    venue: 'arXiv preprint',
    year: 2026,
    status: 'Preprint',
    topic: 'Vision',
    summary:
      'To the authors’ knowledge, the first world model to forecast RGB, thermal and LiDAR together, tested on real adverse-weather DSERT-RoLL drives. Seeing all three sensors as one video cuts 2-second LiDAR error by 2.1 m, and only the tri-sensor model’s LiDAR forecasts beat persistence.',
    figure: { kind: 'tricosmos', caption: 'Five observed frames, then a 20-frame forecast for all three sensors, through rain, fog, snow and night.' },
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2611.22669' }],
    built: [
      { label: 'TriCosmos-2.5-predict', href: 'https://huggingface.co/SORALab/TriCosmos-2.5-predict' },
      { label: 'Kaggle', href: 'https://www.kaggle.com/models/mahfuzurmahimrahman/tricosmos-2.5-predict' },
    ],
  },
  {
    id: 'paper-waldo',
    featured: true,
    title: 'WALDO: One-Shot Exemplar-Conditioned Object Detection in Cluttered Scenes with World-Model Features',
    authors: ['Kishor Datta Gupta', 'Ahmed Rafi Hasan', ME, 'Faysal Mehrab Chowdhury', 'Mohd Ariful Haque'],
    equal: 3,
    venue: 'arXiv preprint',
    year: 2026,
    status: 'Preprint',
    topic: 'Vision',
    summary:
      'From one photo of an object, find that exact instance in a cluttered scene, or say it isn’t there, with no per-object training. A small head on frozen features compares DINOv3 with the V-JEPA 2.1 video world model; joining the two gives a modest gain in localisation.',
    figure: { kind: 'waldo', caption: 'Given one photo of an object taken from another angle, WALDO matches it against every patch of a cluttered shelf, boxes that exact item among look-alikes, and a separate presence score says whether it is there at all.' },
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2608.28216' }],
  },
  {
    title: 'BanglaMemeEvidence: A Multimodal Benchmark Dataset for Explanatory Evidence Detection in Bengali Memes',
    authors: ['Fatema Tuj Johora Faria', 'Mukaffi Bin Moin', ME, 'Pronay Debnath', 'Asif Iftekher Fahim', 'Faisal Muhammad Shah'],
    venue: 'ICICV 2026 (accepted)',
    year: 2026,
    status: 'Conference',
    topic: 'Multimodal',
    summary:
      'Given a meme and its context, find the sentences that explain its meaning and humour. 2,917 annotated Bengali memes; the proposed BengaliMemeEvidenceNet reaches an F1 of 0.74.',
    figure: { kind: 'meme', caption: 'Each context sentence is rated not relevant (0), partially relevant (1) or relevant (2); relevant sentences become evidence.' },
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2607.03981' }],
  },
  {
    title: 'Development of a Programming Based Kinetic Model for Two Stage Composting of Solid Waste',
    authors: ['Zarif Tanzim Aziz', ME, 'Quazi Hamidul Bari'],
    venue: 'arXiv preprint',
    year: 2026,
    status: 'Preprint',
    topic: 'Other',
    summary:
      'A user-friendly, programmable two-stage kinetic model of composting (28 days of initial decomposition, then further degradation) that makes composting efficiency easier to analyse.',
    figure: { kind: 'compost', caption: 'Air flows up through six layers. Stage 1 (28 days) runs hot and removes about 10% of volatile solids; after re-wetting, stage 2 stays cool and removes about 2% more.' },
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2606.24556' },
      { label: 'Code', href: 'https://github.com/Mahim-Sama/kmswc' },
    ],
  },
  {
    title: 'Physical Context Based Benchmarking Metrics for Multimodal Synthetic Images',
    authors: ['Kishor Datta Gupta', 'Marufa Kamal', ME, 'Fahad Rahman', 'Mohd Ariful Haque', 'Sunzida Siddique'],
    equal: 2,
    venue: 'arXiv preprint',
    year: 2025,
    status: 'Preprint',
    topic: 'Multimodal',
    summary:
      'PCMDE catches the structural errors that CLIPScore and VQA scores miss: detect components with detectors and VLMs, fuse them by confidence, then have an LLM check physical constraints.',
    figure: { kind: 'pcmde', caption: 'Detect parts, check physical rules, score. An engine above the fuselage fails.' },
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2511.15204' },
      { label: 'Code', href: 'https://github.com/Mahim-Sama/PCMDE' },
    ],
  },
  {
    title: 'BanglaCalamityMMD: A Comprehensive Benchmark Dataset for Multimodal Disaster Identification in the Low-Resource Bangla Language',
    authors: ['Fatema Tuj Johora Faria', 'Mukaffi Bin Moin', 'Busra Kamal Rafa', 'Swarnajit Saha', ME, 'Khan Md. Hasib', 'M. F. Mridha'],
    venue: 'International Journal of Disaster Risk Reduction',
    year: 2025,
    status: 'Journal',
    topic: 'Multimodal',
    summary:
      'A text-and-image benchmark of 7,903 Bangla posts from news portals and social media in eight categories (floods, earthquakes, landslides, non-disaster and more) for identifying disasters as they are reported.',
    figure: { kind: 'calamity', caption: 'Posts stream in and are sorted into disaster categories.' },
    links: [
      { label: 'DOI', href: 'https://doi.org/10.1016/j.ijdrr.2025.105800' },
      { label: 'Dataset', href: 'https://data.mendeley.com/datasets/7dggbjn5sd/1' },
    ],
  },
  {
    title: 'VLCE: An External Knowledge Framework for Contextual Image Captioning in Disaster Assessment',
    authors: [ME, 'Marufa Kamal', 'Fahad Rahman', 'Sunzida Siddique', 'Ahmed Rafi Hasan', 'Mohd Ariful Haque', 'Kishor Datta Gupta', 'Roy George'],
    venue: '4th Workshop on Advances in Language and Vision Research (ALVR)',
    year: 2026,
    status: 'Workshop',
    topic: 'Multimodal',
    summary:
      'Feeds ConceptNet and WordNet knowledge into captions of satellite and UAV disaster imagery. On RescueNet its captions beat QwenVL baselines in 95.33% of pairs on InfoMetIC.',
    figure: { kind: 'vlce', caption: 'YOLO detections, a generic VLM caption, knowledge-graph terms, then a damage-aware caption.' },
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2509.21609' },
      { label: 'Workshop', href: 'https://alvr-workshop.github.io/' },
    ],
  },
  {
    title: 'Beyond Visual Similarity: Rule-Guided Multimodal Clustering with Explicit Domain Rules',
    authors: ['Kishor Datta Gupta', 'Mohd Ariful Haque', 'Marufa Kamal', 'Ahmed Rafi Hasan', ME, 'Roy George'],
    venue: '4th Workshop on Advances in Language and Vision Research (ALVR)',
    year: 2026,
    status: 'Workshop',
    topic: 'Multimodal',
    summary:
      'DARTVAE puts LLM-generated domain rules inside a VAE’s loss, so clusters follow meaning rather than looks: it isolates UAVs, unites stealth aircraft and separates SUVs from sedans.',
    figure: { kind: 'dartvae', caption: 'Similarity alone mixes classes; adding rules regroups them into meaningful clusters.' },
    links: [
      { label: 'arXiv', href: 'https://arxiv.org/abs/2509.20501' },
      { label: 'Workshop', href: 'https://alvr-workshop.github.io/' },
    ],
  },
  {
    title: 'Physical Fuzzy Rule Based Unsupervised News Article Clustering',
    authors: ['Marufa Kamal', 'Kishor Datta Gupta', 'Masrura Tasnim', ME, 'Mohd Ariful Haque', 'Roy George'],
    venue: 'IEEE COMPSAC 2025',
    year: 2025,
    status: 'Conference',
    topic: 'Language',
    summary:
      'FREA adds a trainable fuzzy-rule layer, built from LLM-weighted terms, to an autoencoder, giving interpretable news clusters that respect domain knowledge.',
    figure: { kind: 'frea', caption: 'Articles pass through an autoencoder with a fuzzy-rule layer and land with soft membership in several clusters.' },
    links: [
      { label: 'IEEE Xplore', href: 'https://ieeexplore.ieee.org/document/11126760' },
      { label: 'DOI', href: 'https://doi.org/10.1109/COMPSAC65507.2025.00218' },
    ],
  },
  {
    title: 'SoK: Exploring Hallucinations and Security Risks in AI-Assisted Software Development with Insights for LLM Deployment',
    authors: ['Mohd Ariful Haque', 'Sunzida Siddique', ME, 'Ahmed Rafi Hasan', 'Laxmi Rani Das', 'Marufa Kamal', 'Tasnim Masura', 'Kishor Datta Gupta'],
    venue: 'Sixth International Conference on Intelligent Data Science Technologies and Applications (IDSTA 2025)',
    year: 2025,
    status: 'Conference',
    topic: 'Security',
    summary:
      'Maps the risks of AI coding assistants such as Copilot, ChatGPT, Cursor and Codeium (insecure patterns, hallucinated code, data leaks, IP issues) with guidance for deploying them safely.',
    figure: { kind: 'sok', caption: 'An assistant autocompletes code; a review pass flags a hallucinated package, an unsafe call and a leaked secret.' },
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2502.18468' }],
    citations: 31,
  },
  {
    title: 'UAV (Unmanned Aerial Vehicle): Diverse Applications of UAV Datasets in Segmentation, Classification, Detection, and Tracking',
    authors: [ME, 'Sunzida Siddique', 'Marufa Kamal', 'Rakib Hossain Rifat', 'Kishor Datta Gupta'],
    venue: 'Algorithms (MDPI) 17(12), 594',
    year: 2024,
    status: 'Journal',
    topic: 'Vision',
    summary:
      'A survey of unimodal and multimodal UAV datasets and how they power segmentation, classification, detection and tracking, from disaster damage assessment to aerial surveillance.',
    figure: { kind: 'uav', caption: 'One aerial scene, four tasks: segmentation, detection, tracking, classification.' },
    links: [
      { label: 'DOI', href: 'https://doi.org/10.3390/a17120594' },
      { label: 'arXiv', href: 'https://arxiv.org/abs/2409.03245' },
    ],
    citations: 34,
  },
  {
    title: 'Uddessho: An Extensive Benchmark Dataset for Multimodal Author Intent Classification in Low-Resource Bangla Language',
    authors: ['Fatema Tuj Johora Faria', 'Mukaffi Bin Moin', ME, 'Md. Morshed Alam Shanto', 'Asif Iftekher Fahim', 'Md. Moinul Hoque'],
    venue: 'International Conference on Information Technology and Applications (ICITA 2024), Sydney',
    year: 2024,
    status: 'Conference',
    topic: 'Multimodal',
    summary:
      '3,048 Bangla social-media posts labelled with the author’s intent. Fusing each post’s image with its text lifts accuracy from 64.53% to 76.19%.',
    figure: { kind: 'uddessho', caption: 'Text and image are encoded, fused and classified, beating text alone by 11.66 points.' },
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2409.09504' }],
  },
];

/* ------------------------------------------------------------------ */
/* Learning                                                            */
/* ------------------------------------------------------------------ */

export const certificates = [
  {
    title: 'Neural Networks and Deep Learning',
    issuer: 'DeepLearning.AI · Coursera',
    date: 'Feb 2024',
    image: 'coursera-nn-and-dl',
    pdf: 'docs/coursera-nn-and-dl.pdf',
    verify: 'https://coursera.org/verify/Z63YV38HEAD8',
  },
  {
    title: 'Improving Deep Neural Networks: Hyperparameter Tuning, Regularization and Optimization',
    issuer: 'DeepLearning.AI · Coursera',
    date: 'Feb 2024',
    image: 'coursera-improving-dnn',
    pdf: 'docs/coursera-improving-dnn.pdf',
    verify: 'https://coursera.org/verify/CJFPSZGJLL5N',
  },
] as const;

/** Short courses completed on deeplearning.ai (free tier: completion, no certificate). */
export const shortCourses = [
  { title: 'MCP: Build Rich-Context AI Apps with Anthropic', partner: 'Anthropic', length: '1h 58m', level: 'Intermediate', href: 'https://www.deeplearning.ai/short-courses/mcp-build-rich-context-ai-apps-with-anthropic/' },
  { title: 'AI Agents in LangGraph', partner: 'LangChain · Tavily', length: '1h 47m', level: 'Intermediate', href: 'https://www.deeplearning.ai/short-courses/ai-agents-in-langgraph/' },
  { title: 'Finetuning Large Language Models', partner: 'Lamini', length: '1h 35m', level: 'Intermediate', href: 'https://www.deeplearning.ai/short-courses/finetuning-large-language-models/' },
  { title: 'LangChain for LLM Application Development', partner: 'LangChain', length: '1h 53m', level: 'Beginner', href: 'https://www.deeplearning.ai/short-courses/langchain-for-llm-application-development/' },
  { title: 'LangChain: Chat with Your Data', partner: 'LangChain', length: '1h 18m', level: 'Beginner', href: 'https://www.deeplearning.ai/short-courses/langchain-chat-with-your-data/' },
  { title: 'ChatGPT Prompt Engineering for Developers', partner: 'OpenAI', length: '1h 40m', level: 'Beginner', href: 'https://www.deeplearning.ai/short-courses/chatgpt-prompt-engineering-for-developers/' },
];

export const shortCoursesRecord = 'docs/deeplearning-ai-completed-courses.pdf';

/* ------------------------------------------------------------------ */
/* Activities                                                          */
/* ------------------------------------------------------------------ */

export const activities = [
  {
    role: 'Organizer',
    event: 'AUST CSE Carnival 1.0',
    date: 'Jan 2023',
    notes: ['Ran the intra-university programming contest', 'Organised and refereed the Robo-Soccer tournament', 'Volunteered at the software exhibition'],
  },
  {
    role: 'Participant',
    event: 'CodeFiesta 2022 · Intra-AUST Programming Contest',
    date: '2022',
    notes: ['Sponsored by CEFALO, organised by the AUST Programming & Informatics Club'],
    certificate: { image: 'codefiesta-2022', pdf: 'docs/codefiesta-2022.pdf' },
  },
  {
    role: 'Organizer',
    event: 'AUST CSE Odyssey',
    date: 'Spring 2022',
    notes: ['Managed the ceremony and the code of conduct inside the venue'],
  },
  {
    role: 'Organizer',
    event: 'Naimul Memorial Cricket League',
    date: 'Spring 2022',
    notes: ['Planned the tournament and enforced the rules of play'],
  },
  {
    role: 'Prize winner',
    event: 'Bishwo Shahitto Kendro book-reading programme',
    date: '2017',
    notes: ['Class XI, Dhaka Metropolitan'],
  },
];

/* ------------------------------------------------------------------ */
/* Contact form                                                        */
/* ------------------------------------------------------------------ */

/** Google Apps Script endpoint that appends form submissions to a Google Sheet. */
export const contactEndpoint =
  'https://script.google.com/macros/s/AKfycby7_6g6qtsROuqIBTKIXAX57jHYbTeHnD_FBYP4Ytg1uvkXX2zBuSI4g8Dm8C-lNN0P/exec';

/** 'First author', 'Joint first author', or undefined when you are neither. */
export const leadAuthorship = (p: Publication) => {
  const i = p.authors.indexOf(ME);
  if (i === 0 && !(p.equal && p.equal > 1)) return 'First author';
  if (i >= 0 && p.equal && i < p.equal) return 'Joint first author';
  return undefined;
};

/** The contribution card for a paper, if there is one (matched by the card's `paper` title prefix). */
export const contributionFor = (p: Publication) => contributions.find((c) => c.paper && p.title.startsWith(c.paper));
