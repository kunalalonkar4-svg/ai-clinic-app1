import {
  Brain, HeartPulse, Pill, Users, Stethoscope, Activity, Leaf, Smile,
  ShieldCheck, Award, Sparkles,
} from 'lucide-react'

export const DOCTORS = [
  {
    name: 'Dr. Tushar Subhash Talhan',
    qualifications: 'MBBS, MD (Neuro Psychiatrist)',
    role: 'Consultant Psychiatrist & Neuropsychiatric Specialist',
    bio:
      'Dr. Tushar is a compassionate neuropsychiatrist dedicated to evidence-based mental healthcare. He specialises in mood disorders, anxiety, psychosis, addiction recovery and neurological-behavioural concerns, offering confidential, stigma-free treatment tailored to every individual.',
    longBio:
      'With an MBBS followed by an MD in Neuro Psychiatry, Dr. Tushar has dedicated his practice to helping individuals and families navigate mental-health challenges with dignity and science-backed care. He believes healing begins with being heard — and every treatment plan at Manas Sparsh Clinic is built around the patient’s unique story, goals and lifestyle.',
    expertise: [
      'Depression & Anxiety Disorders',
      'Bipolar & Mood Disorders',
      'Schizophrenia & Psychosis',
      'Addiction & De-addiction',
      'Neurological-Behavioural Issues',
      'Sleep & Stress Disorders',
      'OCD & Phobias',
      'Adolescent Psychiatry',
    ],
    certifications: ['MBBS', 'MD — Neuro Psychiatry', 'Registered Medical Practitioner'],
    initials: 'TT',
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    name: 'Dr. Gayatri Tushar Talhan',
    qualifications: 'BAMS (Ayurveda)',
    role: 'Ayurveda Physician & Wellness Consultant',
    bio:
      'Dr. Gayatri blends traditional Ayurvedic wisdom with modern wellness care. She focuses on holistic healing — balancing body and mind through lifestyle counseling, Panchakarma-based therapies, and personalised Ayurvedic treatment plans that complement psychiatric care.',
    longBio:
      'A BAMS graduate with a deep passion for holistic wellness, Dr. Gayatri brings the timeless principles of Ayurveda into modern clinical practice. Her approach pairs beautifully with psychiatric care — addressing sleep, digestion, stress and lifestyle so the mind has the foundation it needs to truly heal.',
    expertise: [
      'Holistic Mind-Body Care',
      'Stress & Lifestyle Disorders',
      'Panchakarma Therapies',
      'Women’s Wellness',
      'Sleep & Digestive Health',
      'Preventive Ayurveda',
      'Diet & Nutrition Counseling',
      'Skin & Hair Wellness',
    ],
    certifications: ['BAMS — Bachelor of Ayurvedic Medicine & Surgery', 'Registered Ayurvedic Practitioner'],
    initials: 'GT',
    accent: 'from-sky-500 to-blue-500',
  },
]

export const SERVICES = [
  {
    slug: 'mental-health',
    icon: Brain,
    title: 'Mental Health Care',
    desc: 'Comprehensive assessment and treatment for a wide range of mental health concerns in a safe, non-judgmental setting.',
    detailed:
      'From everyday stress to complex psychiatric conditions, our mental-health care covers the full spectrum. Each journey begins with a detailed conversation — we take time to understand you, your history, your environment and your goals — before co-designing a plan you can actually follow.',
    points: ['Personalised treatment plans', 'Confidential & stigma-free', 'Family involvement', 'Regular follow-up'],
  },
  {
    slug: 'psychiatry',
    icon: Stethoscope,
    title: 'Psychiatry',
    desc: 'Expert psychiatric consultation, diagnosis and medication management by an experienced MD Neuro Psychiatrist.',
    detailed:
      'Led by Dr. Tushar Talhan (MD), our psychiatric services include thorough diagnostic evaluation, evidence-based pharmacological treatment, and ongoing monitoring. We explain every medication, side-effect and expected outcome — so you stay informed and in control.',
    points: ['Evidence-based treatment', 'Medication review & titration', 'Psychiatric evaluation', 'Follow-up & monitoring'],
  },
  {
    slug: 'depression-anxiety',
    icon: HeartPulse,
    title: 'Depression & Anxiety',
    desc: 'Compassionate, modern treatment for depression, anxiety, panic attacks and persistent stress — helping you feel like yourself again.',
    detailed:
      'Depression and anxiety are treatable — fully. We combine modern psychiatric medicine, CBT-informed counseling and Ayurvedic lifestyle support to lift the weight and rebuild calm, focus and energy in daily life.',
    points: ['CBT-informed counseling', 'Panic-attack management', 'Lifestyle guidance', 'Relapse prevention'],
  },
  {
    slug: 'de-addiction',
    icon: Pill,
    title: 'Addiction & De-addiction',
    desc: 'Structured de-addiction program for alcohol, tobacco and substance use — with medical support and relapse-prevention counseling.',
    detailed:
      'Breaking free from alcohol, tobacco or substance dependence is hard — but entirely possible with the right support. Our de-addiction program combines medical detoxification, craving-management medication, motivational counseling and family involvement for lasting recovery.',
    points: ['Medical detox support', 'Counseling & motivation', 'Family counseling', 'Relapse prevention'],
  },
  {
    slug: 'neurological',
    icon: Activity,
    title: 'Neurological Issues',
    desc: 'Care for neuro-behavioural conditions including migraine, epilepsy-related mood issues, dementia & post-stroke mental health.',
    detailed:
      'As a neuro psychiatrist, Dr. Tushar bridges the gap between neurology and psychiatry — treating conditions like migraine-related mood disorders, epilepsy-linked anxiety, dementia care, and post-stroke depression with focused, coordinated care.',
    points: ['Neuropsychiatric evaluation', 'Coordinated care', 'Cognitive support', 'Caregiver guidance'],
  },
  {
    slug: 'counseling',
    icon: Users,
    title: 'Counseling',
    desc: 'One-on-one, couple and family counseling for relationships, grief, career stress, adolescent issues and emotional wellness.',
    detailed:
      'Not every concern needs medication — sometimes you simply need to be heard by someone qualified. Our counseling services help individuals, couples and families navigate life’s hardest moments with clarity and tools that actually work.',
    points: ['Individual therapy', 'Couple & family therapy', 'Teen & student support', 'Grief & trauma care'],
  },
  {
    slug: 'ayurveda',
    icon: Leaf,
    title: 'Ayurveda & Holistic Care',
    desc: 'Ayurvedic consultation and therapies that complement modern psychiatry — for deeper, sustained mind-body balance.',
    detailed:
      'Under Dr. Gayatri Talhan (BAMS), our Ayurveda services focus on correcting root-cause imbalances through personalised diet, daily routines, herbal formulations and Panchakarma guidance — a perfect complement to psychiatric care.',
    points: ['Personalised Ayurveda plans', 'Panchakarma guidance', 'Diet & lifestyle', 'Herbal formulations'],
  },
  {
    slug: 'child-adolescent',
    icon: Smile,
    title: 'Child & Adolescent',
    desc: 'Sensitive, age-appropriate support for children and teens dealing with behavioural, attention, exam stress or mood concerns.',
    detailed:
      'Young minds need gentle, specialised care. We help children and teenagers with attention difficulties, exam stress, behavioural concerns, learning challenges and adolescent mood issues — always with parents as partners.',
    points: ['ADHD & learning support', 'Exam stress management', 'Behavioural therapy', 'Parent counseling'],
  },
]

export const TESTIMONIALS = [
  { name: 'Rahul S.', role: 'Chhindwara', text: 'I came in feeling hopeless. Dr. Tushar listened without judgment and gave me a clear plan. Six months later, I feel like myself again.', rating: 5 },
  { name: 'Priya M.', role: 'Parasia', text: 'The calm environment and the way the doctors explained everything to my family changed our whole approach. Truly grateful.', rating: 5 },
  { name: 'Amit K.', role: 'Chhindwara', text: 'De-addiction was the hardest decision of my life. The team here made it human, safe and actually effective. Highly recommend.', rating: 5 },
  { name: 'Sneha R.', role: 'Pandhurna', text: 'Dr. Gayatri’s Ayurvedic guidance alongside psychiatric care helped me sleep and eat normally again. Holistic care truly works.', rating: 5 },
]

export const WHY_US = [
  { icon: ShieldCheck, title: '100% Confidential', desc: 'Your privacy and dignity are non-negotiable.' },
  { icon: Award, title: 'Qualified Specialists', desc: 'MD Psychiatrist + BAMS Ayurveda under one roof.' },
  { icon: HeartPulse, title: 'Compassion-First', desc: 'We listen deeply before we prescribe.' },
  { icon: Sparkles, title: 'Holistic Approach', desc: 'Modern psychiatry blended with Ayurveda.' },
]
