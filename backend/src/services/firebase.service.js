// src/services/firebase.service.js
const admin = require('firebase-admin');

class FirebaseService {
  constructor() {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    }
    this.auth = admin.auth();
  }

  async verifyOTP(idToken) {
    try {
      const decodedToken = await this.auth.verifyIdToken(idToken);
      return {
        success: true,
        phoneNumber: decodedToken.phone_number,
        uid: decodedToken.uid
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async createCustomToken(uid) {
    try {
      const token = await this.auth.createCustomToken(uid);
      return { success: true, token };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new FirebaseService();