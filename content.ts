export interface Topic {
  slug: string
  title: string
  summary: string
  points: string[]
}

export const TOPICS: Topic[] = [
  {
    slug: 'phishing',
    title: 'Phishing',
    summary:
      'Fake messages that impersonate trusted brands to steal your login details or money.',
    points: [
      'Check the sender address and the real link destination before clicking.',
      'Banks and services never ask for your PIN, OTP or password by message.',
      'Urgency ("act now or your account closes") is a manipulation tactic.',
      'When unsure, open the app or site directly instead of using the link.',
    ],
  },
  {
    slug: 'malware',
    title: 'Malware',
    summary:
      'Malicious software that infects your device to spy, steal, or take control.',
    points: [
      'Only install apps from official stores and verified developers.',
      'Avoid pirated software and “free” cracked downloads.',
      'Keep your OS and apps updated to patch known holes.',
      'Use reputable antivirus and scan unknown files.',
    ],
  },
  {
    slug: 'ransomware',
    title: 'Ransomware',
    summary:
      'Malware that locks your files and demands payment to unlock them.',
    points: [
      'Keep offline or cloud backups so you can recover without paying.',
      'Never open unexpected attachments, especially .zip, .exe or macros.',
      'Paying does not guarantee recovery and funds more attacks.',
      'Disconnect an infected device from the network immediately.',
    ],
  },
  {
    slug: 'password-safety',
    title: 'Password Safety',
    summary: 'Strong, unique passwords are your first line of defense.',
    points: [
      'Use a long passphrase of 4+ random words.',
      'Never reuse the same password across accounts.',
      'Use a password manager to store unique credentials.',
      'Turn on two-factor authentication everywhere you can.',
    ],
  },
  {
    slug: 'social-engineering',
    title: 'Social Engineering',
    summary:
      'Attackers manipulate people, not machines, to gain access or information.',
    points: [
      'Be skeptical of unsolicited calls claiming to be “support”.',
      'Verify identity through an official channel before sharing anything.',
      'Attackers exploit fear, greed, urgency and authority.',
      'Slow down — pressure to act fast is a red flag.',
    ],
  },
  {
    slug: 'safe-browsing',
    title: 'Safe Browsing',
    summary: 'Habits that keep you protected while using the web.',
    points: [
      'Look for HTTPS and double-check the exact domain spelling.',
      'Avoid entering credentials on pages reached via email links.',
      'Do not download files from untrusted pop-ups or ads.',
      'Use a modern browser with phishing protection enabled.',
    ],
  },
  {
    slug: 'email-security',
    title: 'Email Security',
    summary: 'Email is the most common delivery method for attacks.',
    points: [
      'Inspect the real sender domain, not just the display name.',
      'Hover over links to preview the true destination.',
      'Be wary of invoices, delivery notices and password resets you didn’t expect.',
      'Report and delete suspicious mail instead of engaging.',
    ],
  },
  {
    slug: 'mobile-security',
    title: 'Mobile Security',
    summary: 'Protecting your phone, apps and mobile money.',
    points: [
      'Lock your device with a strong PIN or biometrics.',
      'Review app permissions and remove apps you don’t use.',
      'Never share mobile-money PINs or approve unknown prompts.',
      'Enable remote lock/wipe in case your phone is lost.',
    ],
  },
]

export interface QuizQuestion {
  id: number
  question: string
  options: string[]
  answer: number // index
  explanation: string
}

export const QUIZ: QuizQuestion[] = [
  {
    id: 1,
    question: 'You get an SMS: "Your account is suspended, click here to verify." What should you do?',
    options: [
      'Click the link and log in quickly',
      'Ignore the link and open the official app/site directly',
      'Reply with your account number',
      'Forward it to friends',
    ],
    answer: 1,
    explanation: 'Never use links in unexpected messages. Go to the official app or website yourself.',
  },
  {
    id: 2,
    question: 'Which password is strongest?',
    options: ['Password123', 'qwerty', 'purple-tiger-cloud-97!', 'your birthday'],
    answer: 2,
    explanation: 'A long passphrase of random words with symbols is far harder to crack.',
  },
  {
    id: 3,
    question: 'What does HTTPS guarantee?',
    options: [
      'The website is definitely trustworthy',
      'Your connection to the site is encrypted',
      'The site cannot be a scam',
      'The owner is verified by the government',
    ],
    answer: 1,
    explanation: 'HTTPS only encrypts traffic. Scam sites can use HTTPS too, so check the domain.',
  },
  {
    id: 4,
    question: 'A "recruiter" offers a job but asks for a registration fee upfront. This is likely:',
    options: ['A great opportunity', 'Normal practice', 'A job scam', 'A tax'],
    answer: 2,
    explanation: 'Legitimate employers never ask candidates to pay to get hired.',
  },
  {
    id: 5,
    question: 'Two-factor authentication (2FA) protects you by:',
    options: [
      'Making passwords unnecessary',
      'Requiring a second proof beyond your password',
      'Hiding your IP address',
      'Encrypting your hard drive',
    ],
    answer: 1,
    explanation: '2FA adds a second factor, so a stolen password alone is not enough.',
  },
  {
    id: 6,
    question: 'Which link looks most suspicious?',
    options: [
      'https://paypal.com/account',
      'https://paypal-secure-login.xyz/verify',
      'https://www.google.com',
      'https://github.com',
    ],
    answer: 1,
    explanation: 'It impersonates PayPal on a risky .xyz domain with phishing keywords.',
  },
  {
    id: 7,
    question: 'Your WhatsApp asks for a 6-digit code someone "sent by mistake." You should:',
    options: [
      'Send it to help them',
      'Never share it — it’s your account verification code',
      'Post it publicly',
      'Save it in notes',
    ],
    answer: 1,
    explanation: 'That code takes over your account. Never share verification codes.',
  },
  {
    id: 8,
    question: 'The safest place to install mobile apps is:',
    options: ['Random websites', 'Official app stores', 'Links in SMS', 'File-sharing groups'],
    answer: 1,
    explanation: 'Official stores vet apps and reduce (but do not eliminate) malware risk.',
  },
  {
    id: 9,
    question: 'Best defense against ransomware losing your files:',
    options: ['Pay the ransom', 'Regular offline/cloud backups', 'Turn off the screen', 'Rename files'],
    answer: 1,
    explanation: 'Backups let you restore data without paying attackers.',
  },
  {
    id: 10,
    question: 'An email from "support@paypa1.com" is suspicious because:',
    options: [
      'PayPal has no support',
      'The domain is misspelled (paypa1 with a 1)',
      'Support emails are always fake',
      'It uses HTTPS',
    ],
    answer: 1,
    explanation: 'Look-alike domains swap letters/numbers to imitate real brands.',
  },
]
