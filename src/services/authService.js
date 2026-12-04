import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  updatePassword,
  deleteUser
} from 'firebase/auth';
import { ref, set, get, update, remove } from 'firebase/database';
import { auth, database } from '../config/firebase';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Maps Firebase Auth error codes to clear, friendly Arabic error messages.
 */
export function getArabicAuthErrorMessage(error) {
  if (!error) return 'حدث خطأ غير متوقع. يرجى المحاولة لاحقاً.';

  const code = error.code || '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'البريد الإلكتروني مسجل بالفعل بحساب آخر. يمكنك تسجيل الدخول مباشرة.';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة، يرجى التحقق من كتابته.';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة. يرجى اختيار كلمة مرور مكوّنة من 6 أحرف أو أرقام على الأقل.';
    case 'auth/user-not-found':
      return 'لا يوجد حساب مسجل بهذا البريد الإلكتروني.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/user-disabled':
      return 'هذا الحساب تم تعطيله مؤقتاً. يرجى مراجعة الدعم.';
    case 'auth/too-many-requests':
      return 'تم حظر المحاولات مؤقتاً بسبب تكرار المحاولة بشكل خاطئ. يرجى الانتظار دقيقة والمحاولة مجدداً.';
    case 'auth/popup-closed-by-user':
      return 'تم إغلاق نافذة تسجيل الدخول بحساب Google قبل إتمام العملية.';
    case 'auth/cancelled-popup-request':
      return 'تم إلغاء طلب تسجيل الدخول.';
    case 'auth/popup-blocked':
      return 'قام المتصفح بحظر النافذة المنبثقة. يرجى السماح بالنوافذ المنبثقة للمتابعة.';
    case 'auth/network-request-failed':
      return 'تعذر الاتصال بالخادم. يرجى التحقق من اتصالك بالإنترنت.';
    case 'auth/operation-not-allowed':
      return 'طريقة تسجيل الدخول هذه غير مفعلة حالياً في لوحة تحكم Firebase.';
    case 'auth/unauthorized-domain':
      return 'نطاق التطبيق غير مصرح به في Firebase Console. يرجى إضافة النطاق إلى Authorized Domains.';
    default:
      return error.message || 'تعذر إتمام العملية. يرجى المحاولة لاحقاً.';
  }
}

/**
 * Creates and stores or updates the user profile in Realtime Database under users/{uid}/profile.
 */
export async function syncUserProfile(user, additionalData = {}) {
  if (!user || !user.uid) return null;

  try {
    const profileRef = ref(database, `users/${user.uid}/profile`);
    const snapshot = await get(profileRef);
    const existing = snapshot.exists() ? snapshot.val() : null;
    const now = new Date().toISOString();

    const profileData = {
      uid: user.uid,
      email: user.email || additionalData.email || '',
      displayName:
        user.displayName ||
        additionalData.displayName ||
        (user.email ? user.email.split('@')[0] : 'صديق سير'),
      photoURL: user.photoURL || additionalData.photoURL || null,
      createdAt: existing?.createdAt || now,
      lastLoginAt: now,
      ...additionalData
    };

    // Preserve existing nested preferences (theme, language, timezone, etc.)
    if (existing?.preferences) {
      profileData.preferences = {
        timezone: 'Asia/Riyadh',
        ...existing.preferences,
        ...(additionalData.preferences || {}),
      };
    }

    await update(profileRef, profileData);
    return profileData;
  } catch (error) {
    console.warn('Could not sync user profile to database:', error);
    // Return local representation even if database write is pending
    return {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'صديق سير'),
      photoURL: user.photoURL || null,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };
  }
}

/**
 * Fetch user profile from Realtime Database.
 */
export async function fetchUserProfile(uid) {
  if (!uid) return null;
  try {
    const profileRef = ref(database, `users/${uid}/profile`);
    const snapshot = await get(profileRef);
    return snapshot.exists() ? snapshot.val() : null;
  } catch (error) {
    console.warn('Could not fetch user profile:', error);
    return null;
  }
}

/**
 * Sign in using Google Popup.
 */
export async function loginWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  const profile = await syncUserProfile(user);
  return { user, profile };
}

/**
 * Register a new user with Email and Password.
 */
export async function registerWithEmail(email, password, displayName = '') {
  const cleanEmail = email.trim();
  const result = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  const user = result.user;

  const finalName = displayName.trim() || cleanEmail.split('@')[0];
  try {
    await updateProfile(user, { displayName: finalName });
  } catch (e) {
    console.warn('Could not update auth displayName:', e);
  }

  const profile = await syncUserProfile(user, { displayName: finalName });
  return { user, profile };
}

/**
 * Sign in with Email and Password.
 */
export async function loginWithEmail(email, password) {
  const cleanEmail = email.trim();
  const result = await signInWithEmailAndPassword(auth, cleanEmail, password);
  const user = result.user;
  const profile = await syncUserProfile(user);
  return { user, profile };
}

/**
 * Send password reset email.
 */
export async function sendPasswordReset(email) {
  const cleanEmail = email.trim();
  await sendPasswordResetEmail(auth, cleanEmail);
  return true;
}

/**
 * Sign out current user.
 */
export async function logoutUser() {
  await signOut(auth);
  return true;
}

/**
 * Subscribe to Firebase Auth state changes.
 */
export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Update current user profile (displayName and photoURL)
 */
export async function updateUserProfileData(displayName, photoURL = null) {
  if (!auth.currentUser) throw new Error('لا يوجد مستخدم مسجل حالياً.');
  const user = auth.currentUser;
  const updates = {};
  if (displayName !== undefined) updates.displayName = displayName.trim();
  if (photoURL !== undefined) updates.photoURL = photoURL;

  await updateProfile(user, updates);
  const updatedProfile = await syncUserProfile(user, updates);
  return updatedProfile;
}

/**
 * Update user preferences (theme, language, etc.) in Firebase Realtime Database
 */
export async function updateUserPreferences(preferences = {}) {
  if (!auth.currentUser) return null;
  const uid = auth.currentUser.uid;
  try {
    const prefRef = ref(database, `users/${uid}/profile/preferences`);
    const snapshot = await get(prefRef);
    const existing = snapshot.exists() ? snapshot.val() : {};
    const merged = { ...existing, ...preferences, updatedAt: new Date().toISOString() };
    await set(prefRef, merged);
    return merged;
  } catch (error) {
    console.warn('Could not update user preferences in database:', error);
    return preferences;
  }
}

/**
 * Change current user password
 */
export async function changeUserPassword(newPassword) {
  if (!auth.currentUser) throw new Error('لا يوجد مستخدم مسجل حالياً.');
  await updatePassword(auth.currentUser, newPassword);
  return true;
}

/**
 * Delete current user account and clean up database records safely.
 * Guards against partial data wipe if Firebase requires recent re-authentication.
 */
export async function deleteUserAccount() {
  if (!auth.currentUser) throw new Error('لا يوجد مستخدم مسجل حالياً.');
  const user = auth.currentUser;
  const uid = user.uid;

  // Guard: Firebase deleteUser requires a recent sign-in (~5 minutes).
  // Avoid wiping RTDB data if the auth session is too old and deleteUser is likely to fail.
  const lastSignInMs = user.metadata?.lastSignInTime
    ? new Date(user.metadata.lastSignInTime).getTime()
    : 0;
  if (lastSignInMs && Date.now() - lastSignInMs > 5 * 60 * 1000) {
    const err = new Error('لحماية حسابك، يرجى تسجيل الخروج وإعادة تسجيل الدخول قبل حذف الحساب.');
    err.code = 'auth/requires-recent-login';
    throw err;
  }

  // Clean up scheduled reminders from reminders_queue owned by this user
  try {
    const remindersSnap = await get(ref(database, `users/${uid}/reminders`));
    if (remindersSnap.exists()) {
      const remindersObj = remindersSnap.val() || {};
      await Promise.all(
        Object.keys(remindersObj).map((remId) =>
          remove(ref(database, `reminders_queue/${remId}`)).catch(() => null)
        )
      );
    }
  } catch (e) {
    console.warn('Could not clean reminders_queue before account deletion:', e);
  }

  try {
    const userRef = ref(database, `users/${uid}`);
    await remove(userRef);
  } catch (e) {
    console.warn('Could not remove database record before account deletion:', e);
  }

  await deleteUser(user);
  return true;
}
