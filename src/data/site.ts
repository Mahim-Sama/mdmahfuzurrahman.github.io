/**
 * All of the site's content lives in this file.
 * Edit the text here — the components only handle layout.
 *
 * Key terms: wrap a phrase in **double stars** to give it a subtle highlight, so readers skimming the page
 * catch it first. Works in the About paragraphs, experience highlights, the Hugging Face cards and project blurbs.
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
  /** The three orbits around the hero introduction: each category and its items. */
  focus: [
    { k: 'Research', items: ['World models', 'Vision-language', 'Multimodal datasets'] },
    { k: 'Build', items: ['Released models', 'Benchmarks', 'Open-source tools'] },
    { k: 'Interests', items: ['Cybersecurity & cyber defense', 'Vision robotics'] },
  ],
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
        text: 'Proposed TriCosmos, a **tri-modal driving world model** on NVIDIA Cosmos-Predict2.5-2B, and built its core codebase and evaluation pipeline for **joint RGB, thermal and LiDAR forecasting**, with **LoRA post-training** on DSERT-RoLL. Paper: “Beyond the Camera”.',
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

/** Everything on Hugging Face. Each one is a large card with an animation, in the first sideways row under "Built". */
export type HfWork = {
  kicker: string;
  title: string;
  subtitle: string;
  body: string;
  facts: { k: string; v: string }[];
  links: { label: string; href: string }[];
  /** Animation from src/scripts/figures.ts, or 'horizon' for the forecast-frames diagram in Work.astro. */
  figure: 'horizon' | { kind: FigureKind; caption: string };
  /** Show the 30-day download count (summed from hfDownloads below). */
  showDownloads?: boolean;
};

/** Hugging Face model ids whose 30-day downloads are summed at build time, for the hero and the TriCosmos card. */
export const hfDownloads = {
  models: ['Miham-Sama/TriCosmos-2.5-predict', 'SORALab/TriCosmos-2.5-predict'],
  /** Shown if the Hugging Face API can't be reached during the build. */
  fallback: 1400,
};

export const hfWorks: HfWork[] = [
  {
    kicker: 'World model',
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
    figure: 'horizon',
    showDownloads: true,
  },
  {
    kicker: 'World model',
    title: 'Cosmos3-Edge · three sensors',
    subtitle: 'From half a second of driving, forecasts the next two seconds of **RGB, thermal and LiDAR depth**.',
    body:
      'A **full fine-tune** of NVIDIA Cosmos3-Edge on DSERT-RoLL. It beats repeating the last frame on **all six measures**, with mean LiDAR error down from 5.71 m to **4.26 m**. Released with Kishor Datta Gupta.',
    facts: [
      { k: 'Observed', v: '5 frames' },
      { k: 'Forecast', v: '20 frames · 2 s' },
      { k: 'Sensors', v: 'RGB · Thermal · LiDAR' },
      { k: 'Base', v: 'Cosmos3-Edge (4B)' },
    ],
    links: [{ label: 'Hugging Face', href: 'https://huggingface.co/Miham-Sama/Cosmos3-Edge-DSERT-TriSensor-Forecast' }],
    figure: { kind: 'cosmosTri', caption: 'Five observed frames, then a 20-frame forecast for three sensors, scored against repeating the last frame.' },
  },
  {
    kicker: 'World model',
    title: 'Cosmos3-Edge · four sensors',
    subtitle: 'Adds **4D radar** as a fourth tile beside RGB, thermal and LiDAR.',
    body:
      'Camera and thermal forecasts beat repeating the last frame; **radar is still the open problem**. In training, one sensor was blacked out in **20% of clips**, so it can take a missing tile. Released with Kishor Datta Gupta.',
    facts: [
      { k: 'Observed', v: '5 frames' },
      { k: 'Forecast', v: 'Up to 88 frames' },
      { k: 'Sensors', v: 'RGB · Thermal · LiDAR · Radar' },
      { k: 'Base', v: 'Cosmos3-Edge (4B)' },
    ],
    links: [{ label: 'Hugging Face', href: 'https://huggingface.co/Miham-Sama/Cosmos3-Edge-DSERT-FourSensor-Forecast' }],
    figure: { kind: 'cosmosFour', caption: 'Radar joins the grid: distance on top, speed below. In training, one sensor is sometimes blacked out.' },
  },
  {
    kicker: 'Action-conditioned world model',
    title: 'Cosmos3-Edge · four sensors + actions',
    subtitle: 'Takes **the car’s next movements** as input, then forecasts all four sensors.',
    body:
      'Knowing the planned movement **sharpens camera and thermal forecasts** over the video-only version. It follows braking and acceleration only partly, and **turns barely at all**. Released with Kishor Datta Gupta.',
    facts: [
      { k: 'Input', v: '5 frames + 92 actions' },
      { k: 'Forecast', v: 'Up to 88 frames' },
      { k: 'Sensors', v: 'RGB · Thermal · LiDAR · Radar' },
      { k: 'Base', v: 'Cosmos3-Edge (4B)' },
    ],
    links: [{ label: 'Hugging Face', href: 'https://huggingface.co/Miham-Sama/Cosmos3-Edge-DSERT-FourSensor-Action-Forecast' }],
    figure: { kind: 'cosmosAction', caption: 'A planned movement goes in with five real frames. The bars show how much of it appears in the forecast.' },
  },
];

export type Project = {
  title: string;
  blurb: string;
  tags: string[];
  links: { label: string; href: string }[];
  kind: 'research' | 'tool' | 'learning';
};

export const projects: Project[] = [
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
  | 'cosmosTri'
  | 'cosmosFour'
  | 'cosmosAction'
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
    figure: { kind: 'waldo', caption: 'Given one view of an object, WALDO matches it against every patch of the scene and boxes that exact one among look-alikes: a product on a cluttered shelf (InsDet), a car in a dense car park, an aircraft in its bay. A separate presence score says whether it is there at all.' },
    links: [{ label: 'arXiv', href: 'https://arxiv.org/abs/2608.28216' }],
  },
  {
    title: 'Beyond Semantic Alignment: Component-Level Physical Plausibility Assessment of Synthetic Images',
    authors: ['Kishor Datta Gupta', ME, 'Fahad Rahman', 'Marufa Kamal', 'Mohd Ariful Haque'],
    venue: '6th Workshop on Image/Video/Audio Quality Assessment in Computer Vision, VLM and Diffusion Model (WVAQ), WACV 2027, pp. 1341–1349',
    year: 2027,
    status: 'Workshop',
    topic: 'Multimodal',
    summary:
      'PCMDE scores whether a synthetic image is physically possible, not just on-caption: it detects the parts, checks them against physical rules, then has an LLM reason about the type. On 300 aircraft, car and animal images it agrees with the human majority on 95.3%.',
    figure: { kind: 'pcmde', caption: 'Detect parts, check physical rules, score. An engine above the wing fails.' },
    links: [
      { label: 'Workshop', href: 'https://wacv2027-image-quality-workshop.github.io/' },
      { label: 'Preprint (arXiv)', href: 'https://arxiv.org/abs/2511.15204' },
      { label: 'Code', href: 'https://github.com/Mahim-Sama/PCMDE' },
      { label: 'Live demo', href: 'https://huggingface.co/spaces/Miham-Sama/PCMDE' },
    ],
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

/** Notes can include links, written as [text](https://...). */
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
    notes: ['Sponsored by [CEFALO](https://www.cefalo.com/en/), organised by the AUST Programming & Informatics Club'],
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
    certificate: { image: 'bisshoshahittokendro_cert', pdf: 'docs/bishwo-shahitto-kendro-2017.pdf' },
    photo: { image: 'bisshoshahittokendro_photo', alt: 'Receiving the prize on stage at the 2017 award ceremony' },
  },
];

/* ------------------------------------------------------------------ */
/* Contact form                                                        */
/* ------------------------------------------------------------------ */

/** Google Apps Script endpoint that appends form submissions to a Google Sheet. */
export const contactEndpoint =
  'https://script.google.com/macros/s/AKfycby7_6g6qtsROuqIBTKIXAX57jHYbTeHnD_FBYP4Ytg1uvkXX2zBuSI4g8Dm8C-lNN0P/exec';
