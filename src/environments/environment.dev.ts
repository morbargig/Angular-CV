import * as firebaseConfig from './firebaseConfig/firebaseConfig.json';

export const environment = {
  firebase: {
    projectId: 'morbargig-a81d2',
    appId: '1:475426301650:web:eead04a34d707791',
    databaseURL: 'https://morbargig-a81d2.firebaseio.com',
    storageBucket: 'morbargig-a81d2.appspot.com',
    locationId: 'us-central',
    apiKey: 'AIzaSyB1vBJ_5kg4ZsbQZYd5TO1dxhvNw3Good0',
    authDomain: 'morbargig-a81d2.firebaseapp.com',
    messagingSenderId: '475426301650',
  },
  production: false,
  defaultLanguage: 'en-US',
  supportedLanguages: ['en-US', 'he-IL', 'es', 'fr', 'ru'],
  firebaseConfig,
};
