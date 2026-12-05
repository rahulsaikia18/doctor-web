
const admin = require('firebase-admin');

class FirebaseService {
  constructor() {
    this.auth = null;
    if (
      !admin.apps.length &&
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
    ) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
      this.auth = admin.auth();
    } else if (admin.apps.length) {
      this.auth = admin.auth();
    }
  }

  async verifyOTP(idToken) {
    if (!this.auth) {
      return {
        success: false,
        error: 'Firebase authentication is not configured'
      };
    }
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
    if (!this.auth) {
      return { success: false, error: 'Firebase authentication is not configured' };
    }
    try {
      const token = await this.auth.createCustomToken(uid);
      return { success: true, token };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new FirebaseService();