import { StoryItem } from '../types';

/**
 * Fictional demonstration stories only.
 * Replace with REST API calls (e.g. GET /api/v1/stories) in production.
 */
export const DEMO_STORIES: StoryItem[] = [
  {
    id: 'demo-story-1',
    title: 'Learning that asking a question is my right',
    purpose: 'Advice for other girls',
    regionLabel: 'Rural Oromia (Demo Story)',
    languageLabel: 'Afaan Oromoo · English',
    publishedDate: '2026-01-22',
    excerpt:
      'For a long time I felt afraid to speak to anyone outside my family. Reading plain information helped me understand I was not to blame.',
    body: 'This is a fictional demonstration story. In my village, people rarely talked openly about pressure placed on young girls to leave school early. When I heard an audio guide on a friend’s phone, I realized I could ask a question without giving my name. Just knowing what options existed gave me confidence to speak with a trusted aunt and stay in school.',
    isDemoData: true,
  },
  {
    id: 'demo-story-2',
    title: 'Taking one small step at my own pace',
    purpose: 'Inspiration',
    regionLabel: 'Amhara Region (Demo Story)',
    languageLabel: 'Amharic · English',
    publishedDate: '2026-02-02',
    excerpt:
      'Nobody forced me to share my name or call right away. Having choices made all the difference.',
    body: 'This is a fictional demonstration story. When someone is overwhelmed, being told what to do can feel scary. What helped me most was reading about how counseling works before deciding if I wanted to talk. When I finally sent a short request using only a code, the counselor waited patiently and respected every boundary I set.',
    isDemoData: true,
  },
  {
    id: 'demo-story-3',
    title: 'How I supported my younger sister quietly',
    purpose: 'Awareness and education',
    regionLabel: 'Southern Ethiopia (Demo Story)',
    languageLabel: 'English',
    publishedDate: '2026-02-11',
    excerpt:
      'Sometimes the most helpful thing you can do for a friend or sister is listen without judgment and find reliable local information together.',
    body: 'This is a fictional demonstration story. My sister worried that if she asked for help, everyone in our neighborhood would find out. We looked up general guidance together on a shared phone, wrote down a private code on paper, and explored what local health centers offered before she made her own decision.',
    isDemoData: true,
  },
  {
    id: 'demo-story-4',
    title: 'Finding calm words after staying silent',
    purpose: 'Sharing experience',
    regionLabel: 'Central Ethiopia (Demo Story)',
    languageLabel: 'Amharic · Afaan Oromoo',
    publishedDate: '2026-02-15',
    excerpt:
      'Sharing my experience anonymously reminded me that silence does not have to be permanent.',
    body: 'This is a fictional demonstration story. I chose to submit this reflection after receiving counseling support. My hope is that any girl reading this knows her feelings matter and that respectful, confidential people exist who will listen when she is ready.',
    isDemoData: true,
  },
];
