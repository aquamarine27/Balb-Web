
export type Block = string | string[] | 'contacts'

export interface TermsSection {
  id: string
  title: string
  body: Block[]
}

export const TERMS_UPDATED = '2026-12-06'

export const TERMS_INTRO =
  'These Terms of Service and Privacy Policy explain the rules for using Balb, what data we collect and how we use it. Please read them carefully. By creating an account or using the site, you agree to them.'

export const TERMS_SECTIONS: TermsSection[] = [
  {
    id: 'acceptance',
    title: 'Agreement to these terms',
    body: [
      'By accessing or using Balb (the “Service”), you confirm that you have read, understood and agree to be bound by these terms. If you do not agree with any part of them, please do not use the Service.',
      'These terms apply to all visitors, registered users and subscribers, whether you use the website or the Balb mobile app.',
    ],
  },
  {
    id: 'service',
    title: 'What Balb is',
    body: [
      'Balb is an entertainment service with quizzes about personality, opinions, relationships, tastes and other topics. You answer questions, get a result and can compare it with your friends.',
      'We are constantly improving the Service, so we may add, change or remove features at any time. We will try to tell you in advance about changes that significantly affect you.',
    ],
  },
  {
    id: 'accounts',
    title: 'Your account',
    body: [
      'You can take many quizzes without an account. To save results, see your history and use paid features, you need to sign up.',
      [
        'You must be at least 14 years old to create an account. If you are under the age of majority in your country, you need permission from a parent or guardian.',
        'Provide accurate information and keep your email address up to date so you can restore access.',
        'Keep your password secret. You are responsible for everything that happens under your account.',
        'Tell us right away if you think someone else has accessed your account.',
      ],
      'You can delete your account at any time. After deletion, your profile and results are removed, except for data we must keep by law.',
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: [
      'We want Balb to stay a friendly place. When using the Service, you agree not to:',
      [
        'break any applicable law or encourage others to do so;',
        'choose a username that is offensive, misleading or impersonates another person;',
        'try to access other people’s accounts, our servers or data you are not allowed to see;',
        'scrape, copy or collect content or user data with bots or other automated tools;',
        'interfere with the Service, for example by overloading it, spreading malware or bypassing security measures;',
        'resell the Service or use it for commercial purposes without our written consent.',
      ],
      'If you break these rules, we may limit or suspend your account without prior notice.',
    ],
  },
  {
    id: 'results',
    title: 'Quizzes and results',
    body: [
      'Quizzes on Balb are made for fun and self-reflection. Results are generated automatically from your answers and are not psychological, medical, legal or any other professional advice.',
      'Do not make important life decisions based only on a quiz result. If you need help, please contact a qualified specialist.',
    ],
  },
  {
    id: 'subscription',
    title: 'Subscription and payments',
    body: [
      'Some features may be available only with a paid subscription. The price, billing period and what is included are always shown before you pay.',
      [
        'Payments are processed by our payment partner. We never see or store your full card details.',
        'The subscription renews automatically at the end of each period until you cancel it.',
        'You can cancel at any time. Access to paid features stays active until the end of the period you have already paid for.',
        'Refunds are handled in accordance with applicable consumer protection law.',
      ],
      'If we change the price, we will notify you in advance. The new price applies from the next billing period.',
    ],
  },
  {
    id: 'content',
    title: 'Intellectual property',
    body: [
      'The Balb name, logo, design, quizzes, texts and code belong to us or our licensors and are protected by law. You may use the Service for personal, non-commercial purposes only.',
      'You may share links to quizzes and your own results on social networks and messengers. Please do not copy quizzes or publish them elsewhere as your own.',
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy: what data we collect',
    body: [
      'We collect only the data needed to run the Service and make it better:',
      [
        'Account data: username, email address and password. The password is stored only as a secure hash, so even we cannot read it.',
        'Quiz data: your answers and results, so you can see your history and compare with friends.',
        'Technical data: IP address, browser type, device and error logs. We use it to keep the Service secure and fix problems.',
        'Payment data: subscription status and payment history. Card details stay with the payment partner.',
      ],
    ],
  },
  {
    id: 'data-use',
    title: 'How we use and protect your data',
    body: [
      [
        'to create and maintain your account and keep you signed in;',
        'to show your quiz results and history;',
        'to process payments and manage your subscription;',
        'to protect the Service from fraud and abuse;',
        'to understand which features are useful and improve them;',
        'to contact you about your account, security or important changes to these terms.',
      ],
      'We do not sell your personal data. We share it only with service providers who help us run Balb, such as hosting and payment partners, and only as much as they need to do their job. We may also disclose data when required by law.',
      'All connections to Balb are encrypted. Access to data is limited to people who need it for work. We keep your data while your account exists and delete it within a reasonable time after you delete the account.',
    ],
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: [
      'You have the right to:',
      [
        'find out what personal data we store about you;',
        'correct inaccurate data;',
        'delete your account and personal data;',
        'withdraw your consent to data processing;',
        'file a complaint with the data protection authority in your country.',
      ],
      'To use any of these rights, write to us using the contacts in the “Contacts” section below. We will answer within 30 days.',
    ],
  },
  {
    id: 'cookies',
    title: 'Cookies and local storage',
    body: [
      'Cookies are small text files that a website saves in your browser. Balb uses only the cookies and storage needed for the site to work. We do not use advertising or tracking cookies.',
      [
        'Sign-in cookie. Keeps you signed in between visits. It cannot be read by scripts on the page, is sent only to our server and is deleted when you log out.',
        'Session flag. Tells the site that you were signed in, so it can restore your session quickly.',
        'Theme. Remembers whether you chose the light or the dark theme.',
        'Cookie notice. Remembers that you have already seen and accepted this notice.',
      ],
      'You can delete or block cookies in your browser settings. If you block the sign-in cookie, you will need to log in again on every visit.',
      'If we start using analytics or other optional cookies, we will update this section and ask for your consent first.',
    ],
  },
  {
    id: 'disclaimer',
    title: 'Disclaimer and limitation of liability',
    body: [
      'We work hard to keep Balb available and error-free, but the Service is provided “as is” and “as available”. We cannot guarantee that it will always work without interruptions, errors or delays.',
      'To the extent permitted by law, we are not liable for indirect damages, lost profits or lost data resulting from the use of the Service or the inability to use it.',
    ],
  },
  {
    id: 'termination',
    title: 'Termination',
    body: [
      'You can stop using Balb and delete your account at any time. We may suspend or close an account that breaks these terms or the law, or puts other users or the Service at risk.',
    ],
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: [
      'We may update these terms from time to time. The date of the latest version is shown at the top of this page. If the changes are significant, we will notify you on the site or by email before they take effect.',
      'If you keep using Balb after the changes take effect, you accept the updated terms.',
    ],
  },
  {
    id: 'contact',
    title: 'Contacts',
    body: [
      'Questions about Balb, your account, payments or your data? Get in touch with us, we read every message.',
      'contacts',
      'To help us answer faster, write from the email linked to your Balb account and briefly describe the problem. Screenshots are welcome.',
      'For requests about your personal data (access, correction or deletion), put “Personal data” in the subject line.',
      'We will never ask for your password. If someone asks for it on behalf of Balb, do not share it and let us know.',
    ],
  },
]
