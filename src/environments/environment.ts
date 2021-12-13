import { firebaseConfig } from './firebaseConfig/firebaseConfig.js'

export const environment = {
    production: false,
    defaultLanguage: 'en-US',
    supportedLanguages: ['en-US', 'he-IL'],
    firebaseConfig: {
        apiKey: firebaseConfig.apiKey,
        authDomain: firebaseConfig.authDomain,
        databaseURL: firebaseConfig.databaseURL,
        projectId: firebaseConfig.projectId,
        storageBucket: firebaseConfig.storageBucket,
        messagingSenderId: firebaseConfig.storageBucket,
        appId: firebaseConfig.storageBucket,
      }
};