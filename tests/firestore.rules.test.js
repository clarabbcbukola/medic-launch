
import { before, after, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing';

import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

let testEnv;

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-medic-launch-rules',
    firestore: {
      host: '127.0.0.1',
      port: 8080,
      rules: fs.readFileSync('firestore.rules', 'utf8'),
    },
  });
});

after(async () => {
  await testEnv.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
});

test('Anonymous users cannot read private user profiles', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'users', 'patient-1'), {
      uid: 'patient-1',
      displayName: 'Test Patient',
    });
  });

  const db = testEnv.unauthenticatedContext().firestore();

  await assertFails(getDoc(doc(db, 'users', 'patient-1')));
});

test('A patient can create a normal patient profile', async () => {
  const db = testEnv.authenticatedContext('patient-1', {
    email: 'patient@example.com',
  }).firestore();

  await assertSucceeds(
    setDoc(doc(db, 'users', 'patient-1'), {
      uid: 'patient-1',
      displayName: 'Test Patient',
      email: 'patient@example.com',
      role: 'patient',
      verificationStatus: 'unverified',
      verified: false,
      accountStatus: 'active',
      state: '',
      cityOrLga: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
});

test('A new user cannot register as an administrator', async () => {
  const db = testEnv.authenticatedContext('attacker-1', {
    email: 'attacker@example.com',
  }).firestore();

  await assertFails(
    setDoc(doc(db, 'users', 'attacker-1'), {
      uid: 'attacker-1',
      displayName: 'Attacker',
      email: 'attacker@example.com',
      role: 'administrator',
      verificationStatus: 'verified',
      verified: true,
      accountStatus: 'active',
      state: '',
      cityOrLga: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
});

test('A patient cannot promote their own account', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'users', 'patient-1'), {
      uid: 'patient-1',
      displayName: 'Test Patient',
      email: 'patient@example.com',
      role: 'patient',
      verificationStatus: 'unverified',
      verified: false,
      accountStatus: 'active',
      state: '',
      cityOrLga: '',
    });
  });

  const db = testEnv.authenticatedContext('patient-1', {
    email: 'patient@example.com',
  }).firestore();

  await assertFails(
    updateDoc(doc(db, 'users', 'patient-1'), {
      role: 'administrator',
      verified: true,
      verificationStatus: 'verified',
    })
  );
});

test('A user cannot create their own administrator record', async () => {
  const db = testEnv.authenticatedContext('attacker-1', {
    email: 'attacker@example.com',
  }).firestore();

  await assertFails(
    setDoc(doc(db, 'admins', 'attacker-1'), {
      uid: 'attacker-1',
      role: 'administrator',
    })
  );
});

test('Pending providers cannot be read by ordinary users', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'providers', 'pending-1'), {
      name: 'Pending Facility',
      verificationStatus: 'pending_review',
      verified: false,
    });
  });

  const db = testEnv.authenticatedContext('patient-1', {
    email_verified: true,
  }).firestore();

  await assertFails(getDoc(doc(db, 'providers', 'pending-1')));
});

test('Verified providers can be read by ordinary users', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'providers', 'approved-1'), {
      name: 'Approved Facility',
      verificationStatus: 'verified',
      verified: true,
    });
  });

  const db = testEnv.authenticatedContext('patient-1', {
    email_verified: true,
  }).firestore();

  await assertSucceeds(getDoc(doc(db, 'providers', 'approved-1')));
});

test('Patients cannot directly create medicine requests', async () => {
  const db = testEnv.authenticatedContext('patient-1', {
    email_verified: true,
  }).firestore();

  await assertFails(
    setDoc(doc(db, 'medicineRequests', 'request-1'), {
      requesterId: 'patient-1',
      medicineName: 'Example medicine',
      status: 'open',
    })
  );
});

test('Unverified pharmacies cannot submit medicine responses', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), 'users', 'pharmacy-1'), {
      uid: 'pharmacy-1',
      role: 'registered_pharmacy',
      verified: false,
      verificationStatus: 'pending_review',
      accountStatus: 'active',
    });
  });

  const db = testEnv.authenticatedContext('pharmacy-1', {
    email_verified: true,
  }).firestore();

  await assertFails(
    setDoc(
      doc(db, 'medicineRequests', 'request-1', 'responses', 'response-1'),
      {
        pharmacyUserId: 'pharmacy-1',
        pharmacyName: 'Test Pharmacy',
        state: 'Lagos',
        cityOrLga: 'Ikeja',
        stockStatus: 'available',
        createdAt: serverTimestamp(),
        status: 'active',
      }
    )
  );
});

test('Private medicine contact records cannot be read', async () => {
  await testEnv.withSecurityRulesDisabled(async (context) => {
    await setDoc(
      doc(context.firestore(), 'medicineRequestPrivate', 'request-1'),
      { phone: '0000000000' }
    );
  });

  const db = testEnv.authenticatedContext('patient-1', {
    email_verified: true,
  }).firestore();

  await assertFails(
    getDoc(doc(db, 'medicineRequestPrivate', 'request-1'))
  );
});
