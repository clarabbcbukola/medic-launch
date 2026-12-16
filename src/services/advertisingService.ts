import { addDoc, collection, doc, getDoc, getDocs, runTransaction, serverTimestamp, setDoc } from 'firebase/firestore';import { auth, db } from '../lib/firebase';export type AdProvider = 'sponsored' | 'admob' | 'monetag';export interface AdminAdCampaign {  id: string;  provider: AdProvider;  title: string;  active: boolean;  archived?: boolean;  advertiser?: string;  imageUrl?: string;  destinationUrl?: string;  startDate?: string;  endDate?: string;  placement?: 'home' | 'medicine-search' | 'both';  priority?: number;  weight?: number;  maxDailyImpressions?: number;  createdAt?: unknown;  updatedAt?: unknown;}export interface AdProviderSettings {  id: string;  enabled: boolean;  [key: string]: unknown;}async function requireAdAdministrator() {  const user = auth.currentUser;  if (!user) throw new Error('Please sign in before managing advertisements.');  await user.reload();  if (!user.emailVerified) {    throw new Error('Please verify your email address first.');  }  const profile = await getDoc(doc(db, 'users', user.uid));  if (!profile.exists() || profile.data().accountStatus !== 'active') {    throw new Error('An active Medic Launch account is required.');  }  const admin = await getDoc(doc(db, 'admins', user.uid));  if (!admin.exists()) {    throw new Error('Administrator privileges are required.');  }  return user;}async function writeAdAudit(  userId: string,  action: string,  targetId: string,  provider: AdProvider) {  await addDoc(collection(db, 'ad_audit'), {    actorUid: userId,    action,    targetId,    provider,    createdAt: serverTimestamp(),  });}export async function listAdminAdCampaigns(): Promise<AdminAdCampaign[]> {  await requireAdAdministrator();  const snapshot = await getDocs(collection(db, 'ad_campaigns'));  return snapshot.docs.map((item) => ({    ...item.data(),    id: item.id,  } as AdminAdCampaign));}export async function listAdminAdProviderSettings(): Promise<AdProviderSettings[]> {  await requireAdAdministrator();  const snapshot = await getDocs(collection(db, 'ad_provider_settings'));  return snapshot.docs.map((item) => ({    ...item.data(),    id: item.id,  } as AdProviderSettings));}export async function saveAdminAdCampaign(  draft: Omit<AdminAdCampaign, 'id' | 'createdAt' | 'updatedAt'>,  campaignId?: string): Promise<string> {  const user = await requireAdAdministrator();  if (!draft.title.trim()) throw new Error('Enter a campaign name.');  if (!['sponsored', 'admob', 'monetag'].includes(draft.provider)) {    throw new Error('Invalid advertising provider.');  }
  if (draft.provider === 'monetag' && draft.active === true) throw new Error('Monetag campaigns must remain inactive until safe placement verification is complete.');
  if (draft.provider === 'sponsored' && (!Number.isInteger(draft.maxDailyImpressions ?? 5) || (draft.maxDailyImpressions ?? 5) <= 0)) throw new Error('The daily impression limit must be a positive whole number.');
  if (draft.provider === 'sponsored') {    if (!draft.advertiser?.trim()) throw new Error('Enter the advertiser name.');    if (!draft.imageUrl?.trim()) throw new Error('Enter the banner image URL.');    if (!draft.destinationUrl?.trim()) throw new Error('Enter the destination URL.');    const image = new URL(draft.imageUrl);    const destination = new URL(draft.destinationUrl);    if (image.protocol !== 'https:' || destination.protocol !== 'https:') {      throw new Error('Sponsored image and destination URLs must use HTTPS.');    }    if (!draft.startDate || !draft.endDate || draft.endDate < draft.startDate) {      throw new Error('Enter valid campaign dates.');    }    if (!['home', 'medicine-search', 'both'].includes(draft.placement ?? '')) {      throw new Error('Select a valid sponsored placement.');    }    if (!Number.isFinite(draft.priority) || !Number.isFinite(draft.weight) || (draft.weight ?? 0) <= 0) {      throw new Error('Priority and a positive rotation weight are required.');    }  }  const target = campaignId    ? doc(db, 'ad_campaigns', campaignId)    : doc(collection(db, 'ad_campaigns'));  const existing = campaignId ? await getDoc(target) : null;  if (campaignId && !existing?.exists()) throw new Error("Campaign not found.");
  if (campaignId && existing?.data().archived === true) throw new Error("Archived campaigns must be restored before editing.");  if (campaignId && existing?.data().provider !== draft.provider) throw new Error("Campaign provider cannot be changed.");  if (campaignId && draft.provider === "sponsored") {    const catalogue = await getDoc(doc(db, "public_ad_campaigns", "catalogue"));    const entries = catalogue.exists() ? catalogue.data().campaigns : [];    if (!Array.isArray(entries)) throw new Error("The public catalogue has an invalid format.");    if (entries.some((item: { id?: string }) => item?.id === campaignId)) throw new Error("Unpublish this campaign before editing it.");  }  await setDoc(target, {    ...draft,    createdBy: existing?.exists() ? existing.data().createdBy : user.uid,    updatedBy: user.uid,    createdAt: existing?.exists() ? existing.data().createdAt : serverTimestamp(),    updatedAt: serverTimestamp(),  }, { merge: true });  await writeAdAudit(user.uid, campaignId ? 'campaign_updated' : 'campaign_created', target.id, draft.provider);  return target.id;}export async function saveAdProviderSettings(  provider: 'admob' | 'monetag',  settings: Record<string, string | number | boolean | null>): Promise<void> {  const user = await requireAdAdministrator();  if (provider === 'monetag' && settings.enabled === true) {    throw new Error('Monetag activation is locked until its placement and integration have been verified.');  }  await setDoc(doc(db, 'ad_provider_settings', provider), {    ...settings,    provider,    updatedBy: user.uid,    updatedAt: serverTimestamp(),  }, { merge: true });  await writeAdAudit(user.uid, 'provider_settings_updated', provider, provider);}export async function setAdCampaignActive(
  campaignId: string,
  provider: AdProvider,
  active: boolean
): Promise<void> {
  const user = await requireAdAdministrator();
  const campaignRef = doc(db, `ad_campaigns`, campaignId);
  const catalogueRef = doc(db, `public_ad_campaigns`, `catalogue`);
  const auditRef = doc(collection(db, `ad_audit`));
  await runTransaction(db, async (transaction) => {
    const campaignSnapshot = await transaction.get(campaignRef);
    if (!campaignSnapshot.exists()) throw new Error(`Campaign not found.`);
    if (campaignSnapshot.data().provider !== provider) throw new Error(`Campaign provider does not match.`);
    if (active && campaignSnapshot.data().archived === true) throw new Error('Restore this archived campaign before activating it.');
    if (active && provider === 'monetag') throw new Error('Monetag activation is locked pending safe placement verification.');
    let catalogueSnapshot = null;
    if (!active) catalogueSnapshot = await transaction.get(catalogueRef);
    transaction.set(campaignRef, { active, updatedBy: user.uid, updatedAt: serverTimestamp() }, { merge: true });
    if (!active && catalogueSnapshot) {
      const existing = catalogueSnapshot.exists() ? catalogueSnapshot.data().campaigns : [];
      if (!Array.isArray(existing)) throw new Error(`The public catalogue has an invalid format.`);
      transaction.set(catalogueRef, { version: 1, campaigns: existing.filter((item: { id?: string }) => item?.id !== campaignId), updatedAt: serverTimestamp(), updatedBy: user.uid });
    }
    transaction.set(auditRef, { actorUid: user.uid, action: active ? `campaign_activated` : `campaign_paused`, targetId: campaignId, provider, createdAt: serverTimestamp() });
  });
}
export async function listPublishedAdCampaignIds(): Promise<string[]> {
  await requireAdAdministrator();
  const snapshot = await getDoc(doc(db, "public_ad_campaigns", "catalogue"));
  if (!snapshot.exists()) return [];
  const campaigns = snapshot.data().campaigns;
  if (!Array.isArray(campaigns)) throw new Error("The public catalogue has an invalid format.");
  return campaigns.map((item: { id?: unknown }) => item?.id).filter((id: unknown): id is string => typeof id === "string");
}

export async function publishAdCampaign(campaignId: string): Promise<void> {
  const user = await requireAdAdministrator();
  const campaignRef = doc(db, 'ad_campaigns', campaignId);
  const catalogueRef = doc(db, 'public_ad_campaigns', 'catalogue');
  const auditRef = doc(collection(db, 'ad_audit'));
  await runTransaction(db, async (transaction) => {
    const campaignSnapshot = await transaction.get(campaignRef);
    const catalogueSnapshot = await transaction.get(catalogueRef);
    if (!campaignSnapshot.exists()) throw new Error('Campaign not found.');
    const campaign = campaignSnapshot.data() as AdminAdCampaign;
    if (campaign.provider !== 'sponsored') throw new Error('Only sponsored campaigns can be published to the public catalogue.');
    if (campaign.archived === true) throw new Error('Restore this archived campaign before publishing it.');
    if (campaign.active !== true) throw new Error('Activate the campaign before publishing it.');
    if (!campaign.advertiser?.trim() || !campaign.imageUrl?.trim() || !campaign.destinationUrl?.trim()) throw new Error('The campaign is missing its advertiser, banner image or destination URL.');
    const image = new URL(campaign.imageUrl);
    const destination = new URL(campaign.destinationUrl);
    if (image.protocol !== 'https:' || destination.protocol !== 'https:') throw new Error('Campaign image and destination must use HTTPS.');
    if (!campaign.startDate || !campaign.endDate || campaign.endDate < campaign.startDate) throw new Error('The campaign dates are invalid.');
    if (!['home', 'medicine-search', 'both'].includes(campaign.placement ?? '')) throw new Error('The campaign placement is invalid.');
    const existing = catalogueSnapshot.exists() ? catalogueSnapshot.data().campaigns : [];
    if (!Array.isArray(existing)) throw new Error('The public catalogue has an invalid format.');
    const published = { id: campaignId, advertiser: campaign.advertiser.trim(), image: campaign.imageUrl, destinationUrl: campaign.destinationUrl, active: true, startDate: campaign.startDate, endDate: campaign.endDate, priority: Number(campaign.priority ?? 0), weight: Number(campaign.weight ?? 1), placement: campaign.placement, maxDailyImpressions: Number(campaign.maxDailyImpressions ?? 5) };
    if (!Number.isFinite(published.priority) || !Number.isFinite(published.weight) || published.weight <= 0 || !Number.isInteger(published.maxDailyImpressions) || published.maxDailyImpressions <= 0) throw new Error('Campaign rotation and daily limit settings are invalid.');
    const nextCampaigns = [...existing.filter((item: { id?: string }) => item?.id !== campaignId), published];
    if (JSON.stringify(nextCampaigns).length > 700000) throw new Error('The public catalogue is too large to publish safely.');
    transaction.set(catalogueRef, { version: 1, campaigns: nextCampaigns, updatedAt: serverTimestamp(), updatedBy: user.uid });
    transaction.set(auditRef, { actorUid: user.uid, action: 'campaign_published', targetId: campaignId, provider: 'sponsored', createdAt: serverTimestamp() });
  });
}

export async function unpublishAdCampaign(campaignId: string): Promise<void> {
  const user = await requireAdAdministrator();
  const campaignRef = doc(db, 'ad_campaigns', campaignId);
  const catalogueRef = doc(db, 'public_ad_campaigns', 'catalogue');
  const auditRef = doc(collection(db, 'ad_audit'));
  await runTransaction(db, async (transaction) => {
    const campaignSnapshot = await transaction.get(campaignRef);
    const catalogueSnapshot = await transaction.get(catalogueRef);
    if (!campaignSnapshot.exists()) throw new Error('Campaign not found.');
    const provider = campaignSnapshot.data().provider as AdProvider;
    if (!['sponsored', 'admob', 'monetag'].includes(provider)) throw new Error('Campaign provider is invalid.');
    const existing = catalogueSnapshot.exists() ? catalogueSnapshot.data().campaigns : [];
    if (!Array.isArray(existing)) throw new Error('The public catalogue has an invalid format.');
    const nextCampaigns = existing.filter((item: { id?: string }) => item?.id !== campaignId);
    transaction.set(catalogueRef, { version: 1, campaigns: nextCampaigns, updatedAt: serverTimestamp(), updatedBy: user.uid });
    transaction.set(auditRef, { actorUid: user.uid, action: 'campaign_unpublished', targetId: campaignId, provider, createdAt: serverTimestamp() });
  });
}
export async function archiveAdCampaign(campaignId: string): Promise<void> {  const user = await requireAdAdministrator();  const campaignRef = doc(db, 'ad_campaigns', campaignId);  const catalogueRef = doc(db, 'public_ad_campaigns', 'catalogue');  const auditRef = doc(collection(db, 'ad_audit'));  await runTransaction(db, async (transaction) => {    const campaignSnapshot = await transaction.get(campaignRef);    const catalogueSnapshot = await transaction.get(catalogueRef);    if (!campaignSnapshot.exists()) throw new Error('Campaign not found.');    const provider = campaignSnapshot.data().provider as AdProvider;    if (!['sponsored', 'admob', 'monetag'].includes(provider)) throw new Error('Campaign provider is invalid.');    const existing = catalogueSnapshot.exists() ? catalogueSnapshot.data().campaigns : [];    if (!Array.isArray(existing)) throw new Error('The public catalogue has an invalid format.');    transaction.set(campaignRef, { active: false, archived: true, updatedBy: user.uid, updatedAt: serverTimestamp() }, { merge: true });    transaction.set(catalogueRef, { version: 1, campaigns: existing.filter((item: { id?: string }) => item?.id !== campaignId), updatedAt: serverTimestamp(), updatedBy: user.uid });    transaction.set(auditRef, { actorUid: user.uid, action: 'campaign_archived', targetId: campaignId, provider, createdAt: serverTimestamp() });  });}

export async function restoreAdCampaign(campaignId: string): Promise<void> {
  const user = await requireAdAdministrator();
  const campaignRef = doc(db, "ad_campaigns", campaignId);
  const catalogueRef = doc(db, "public_ad_campaigns", "catalogue");
  const auditRef = doc(collection(db, "ad_audit"));
  await runTransaction(db, async (transaction) => {
    const campaignSnapshot = await transaction.get(campaignRef);
    const catalogueSnapshot = await transaction.get(catalogueRef);
    if (!campaignSnapshot.exists()) throw new Error("Campaign not found.");
    const provider = campaignSnapshot.data().provider as AdProvider;
    if (!["sponsored", "admob", "monetag"].includes(provider)) throw new Error("Campaign provider is invalid.");
    const existing = catalogueSnapshot.exists() ? catalogueSnapshot.data().campaigns : [];
    if (!Array.isArray(existing)) throw new Error("The public catalogue has an invalid format.");
    transaction.set(campaignRef, { active: false, archived: false, updatedBy: user.uid, updatedAt: serverTimestamp() }, { merge: true });
    transaction.set(catalogueRef, { version: 1, campaigns: existing.filter((item: { id?: string }) => item?.id !== campaignId), updatedAt: serverTimestamp(), updatedBy: user.uid });
    transaction.set(auditRef, { actorUid: user.uid, action: "campaign_restored", targetId: campaignId, provider, createdAt: serverTimestamp() });
  });
}