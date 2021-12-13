// import { env } from './.env';
import { apiKey, authDomain, databaseURL, projectId, storageBucket, messagingSenderId, appId } from './firebaseConfig/firebaseConfig.json'

export const environment = {
    production: false,
    defaultLanguage: 'en-US',
    supportedLanguages: ['en-US', 'he-IL'],
    firebaseConfig: {
        apiKey,
        authDomain,
        databaseURL,
        projectId,
        storageBucket,
        messagingSenderId,
        appId,
    }
};