
const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
const { getAuth } = require("firebase-admin/auth");

const { setGlobalOptions } = require("firebase-functions/v2");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();
const messaging = getMessaging();

setGlobalOptions({
  maxInstances: 5,
  region: "africa-south1",
});

function normalize(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validText(value, maxLength) {
  return typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength;
}

async function sendNotifications(tokens, notificationData) {
  const uniqueTokens = [...new Set(tokens.filter(
    (token) => typeof token === "string" && token.length >= 20
  ))];

  let sent = 0;
  let failed = 0;

  for (let i = 0; i < uniqueTokens.length; i += 500) {
    const batch = uniqueTokens.slice(i, i + 500);

    try {
      const result = await messaging.sendEachForMulticast({
        tokens: batch,
        data: notificationData,
        android: {
          priority: "high",
        },
      });

      sent += result.successCount;
      failed += result.failureCount;

      const deletions = [];

      result.responses.forEach((response, index) => {
        if (!response.success) {
          const code = response.error?.code;

          if (
            code === "messaging/registration-token-not-registered" ||
            code === "messaging/invalid-registration-token"
          ) {
            deletions.push(
              db.collectionGroup("fcmTokens")
                .where("token", "==", batch[index])
                .get()
                .then((snapshot) =>
                  Promise.all(
                    snapshot.docs.map((doc) => doc.ref.delete())
                  )
                )
            );
          }
        }
      });

      await Promise.all(deletions);
    } catch (error) {
      logger.error("FCM batch failed", error);
      failed += batch.length;
    }
  }

  return { sent, failed };
}

async function getUserTokens(userId) {
  const snapshot = await db
    .collection("users")
    .doc(userId)
    .collection("fcmTokens")
    .get();

  return snapshot.docs
    .map((doc) => doc.data().token)
    .filter((token) => typeof token === "string");
}

/**
 * 1. Notify verified pharmacy accounts in the requester's state.
 */
exports.notifyPharmaciesOfNewMedicineRequest = onDocumentCreated(
  "medicineRequests/{requestId}",
  async (event) => {
    const request = event.data?.data();

    if (
      !request ||
      request.isSampleRecord === true ||
      request.status !== "open" ||
      !request.requesterId ||
      !normalize(request.state)
    ) {
      return;
    }

    const providersSnapshot = await db
      .collection("providers")
      .where("verificationStatus", "==", "verified")
      .where("verified", "==", true)
      .get();

    const matchingProviders = providersSnapshot.docs.filter((providerDoc) => {
      const provider = providerDoc.data();

      return (
        provider.category === "Pharmacies" &&
        normalize(provider.state) === normalize(request.state)
      );
    });

    const tokenResults = await Promise.all(
      matchingProviders.map(async (providerDoc) => {
        const usersSnapshot = await db
          .collection("users")
          .where("pharmacyProviderId", "==", providerDoc.id)
          .get();

        const eligibleUsers = usersSnapshot.docs.filter((userDoc) => {
          const user = userDoc.data();

          return (
            user.accountStatus === "active" &&
            user.verificationStatus === "verified" &&
            user.verified === true &&
            ["registered_pharmacy", "verified_pharmacist"].includes(user.role) &&
            user.uid !== request.requesterId
          );
        });

        const results = await Promise.all(
          eligibleUsers.map((userDoc) => getUserTokens(userDoc.id))
        );

        return results.flat();
      })
    );

    const tokens = tokenResults.flat();

    if (tokens.length === 0) {
      logger.info("No eligible pharmacy devices for request", {
        requestId: event.params.requestId,
      });
      return;
    }

    const result = await sendNotifications(tokens, {
      type: "new_medicine_request",
      title: "New Medicine Request",
      body: `A medicine request for ${String(request.medicineName || "a medicine").slice(0, 100)} is available in your state.`,
      requestId: event.params.requestId,
      responseId: "",
    });

    logger.info("Pharmacy request notifications completed", {
      requestId: event.params.requestId,
      ...result,
    });
  }
);

/**
 * 2. Notify the original requester when a pharmacy responds.
 */
exports.notifyRequesterOfPharmacyResponse = onDocumentCreated(
  "pharmacyResponses/{responseId}",
  async (event) => {
    const response = event.data?.data();

    if (
      !response ||
      response.status !== "visible" ||
      response.verificationVerified !== true ||
      !response.requestId ||
      !response.responderUserId
    ) {
      return;
    }

    const requestSnapshot = await db
      .collection("medicineRequests")
      .doc(response.requestId)
      .get();

    if (!requestSnapshot.exists) {
      return;
    }

    const request = requestSnapshot.data();
    const requesterId = request.requesterId;

    if (!requesterId || requesterId === response.responderUserId) {
      return;
    }

    const requesterSnapshot = await db
      .collection("users")
      .doc(requesterId)
      .get();

    if (
      !requesterSnapshot.exists ||
      requesterSnapshot.data().accountStatus !== "active"
    ) {
      return;
    }

    const tokens = await getUserTokens(requesterId);

    if (tokens.length === 0) {
      return;
    }

    const pharmacyName = String(
      response.pharmacyName || "A verified pharmacy"
    ).slice(0, 100);

    const result = await sendNotifications(tokens, {
      type: "pharmacy_response",
      title: "Pharmacy Response Received",
      body: `${pharmacyName} has responded to your medicine request.`,
      requestId: response.requestId,
      responseId: event.params.responseId,
    });

    logger.info("Requester response notifications completed", {
      requestId: response.requestId,
      responseId: event.params.responseId,
      ...result,
    });
  }
);

/**
 * 3. Secure administrator-only broadcast.
 */
exports.sendAdminBroadcast = onCall(
  {
    maxInstances: 2,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError(
        "unauthenticated",
        "Please sign in to continue."
      );
    }

    if (request.auth.token.email_verified !== true) {
      throw new HttpsError(
        "permission-denied",
        "A verified administrator account is required."
      );
    }

    const adminId = request.auth.uid;

    const [profileSnapshot, adminSnapshot] = await Promise.all([
      db.collection("users").doc(adminId).get(),
      db.collection("admins").doc(adminId).get(),
    ]);

    if (
      !profileSnapshot.exists ||
      profileSnapshot.data().accountStatus !== "active" ||
      !adminSnapshot.exists
    ) {
      throw new HttpsError(
        "permission-denied",
        "Administrator permission is required."
      );
    }

    const title = request.data?.title;
    const body = request.data?.body;

    if (!validText(title, 80) || !validText(body, 500)) {
      throw new HttpsError(
        "invalid-argument",
        "Enter a title of up to 80 characters and a message of up to 500 characters."
      );
    }

    const tokenSnapshot = await db
      .collectionGroup("fcmTokens")
      .get();

    const eligibleTokens = [];

    const tokenRecords = tokenSnapshot.docs
      .map((tokenDoc) => {
        const userDoc = tokenDoc.ref.parent.parent;

        return {
          token: tokenDoc.data().token,
          userId: userDoc?.id,
        };
      })
      .filter((item) =>
        item.userId &&
        typeof item.token === "string" &&
        item.token.length >= 20
      );

    const uniqueUserIds = [
      ...new Set(tokenRecords.map((item) => item.userId)),
    ];

    const profileRefs = uniqueUserIds.map((uid) =>
      db.collection("users").doc(uid)
    );

    const profiles = new Map();

    for (let i = 0; i < profileRefs.length; i += 500) {
      const batch = profileRefs.slice(i, i + 500);
      const snapshots = await db.getAll(...batch);

      snapshots.forEach((snapshot) => {
        if (
          snapshot.exists &&
          snapshot.data().accountStatus === "active"
        ) {
          profiles.set(snapshot.id, true);
        }
      });
    }

    tokenRecords.forEach((item) => {
      if (profiles.has(item.userId)) {
        eligibleTokens.push(item.token);
      }
    });

    const result = await sendNotifications(eligibleTokens, {
      type: "admin_broadcast",
      title: title.trim(),
      body: body.trim(),
      requestId: "",
      responseId: "",
    });

    logger.info("Administrator broadcast completed", {
      administratorId: adminId,
      ...result,
    });

    return {
      success: true,
      sent: result.sent,
      failed: result.failed,
    };
  }
);
