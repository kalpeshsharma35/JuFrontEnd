/* eslint-disable no-undef */
importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyDC-pE_p4wm9GJYNgwkvK21_Z7qGqJQ9ns",
  authDomain: "justu-9a8a0.firebaseapp.com",
  projectId: "justu-9a8a0",
  storageBucket: "justu-9a8a0.firebasestorage.app",
  messagingSenderId: "887165772337",
  appId: "1:887165772337:web:7a7ac19809b5a686b8ab10",
});
const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload
  );
  self.registration.showNotification(payload.notification.title, {
    body: payload.notification.body,
    icon: "/profile.jpg",
  });
});
