import { DEFAULT_NIGERIAN_EMERGENCY_CONTACTS } from '../data/emergencyContacts';
import { CPR_PROTOCOLS } from '../data/cprEducation';
import { EMERGENCY_TOPICS } from '../data/emergencyTopics';
import {
  CprProtocol,
  EmergencyContactConfig,
  EmergencyServiceInterface,
  EmergencyTopic,
} from '../types/emergency.types';

const CONTACTS_STORAGE_KEY = 'medic_launch_module_emergency_contacts_v1';

/**
 * Offline-first local implementation of EmergencyServiceInterface.
 * Educational content is bundled locally for zero-connectivity reliability.
 */
export class LocalEmergencyService implements EmergencyServiceInterface {
  async getAllTopics(): Promise<EmergencyTopic[]> {
    return EMERGENCY_TOPICS;
  }

  async getTopicById(id: string): Promise<EmergencyTopic | undefined> {
    return EMERGENCY_TOPICS.find((t) => t.id === id);
  }

  async getCprProtocols(): Promise<CprProtocol[]> {
    return CPR_PROTOCOLS;
  }

  async getEmergencyContacts(): Promise<EmergencyContactConfig[]> {
    try {
      const raw = localStorage.getItem(CONTACTS_STORAGE_KEY);
      if (!raw) return DEFAULT_NIGERIAN_EMERGENCY_CONTACTS;
      const parsed = JSON.parse(raw) as EmergencyContactConfig[];
      return Array.isArray(parsed) && parsed.length > 0
        ? parsed
        : DEFAULT_NIGERIAN_EMERGENCY_CONTACTS;
    } catch {
      return DEFAULT_NIGERIAN_EMERGENCY_CONTACTS;
    }
  }

  async saveEmergencyContacts(
    contacts: EmergencyContactConfig[]
  ): Promise<EmergencyContactConfig[]> {
    try {
      localStorage.setItem(CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
    } catch {
      // Ignore storage quota issues cleanly
    }
    return contacts;
  }
}

export const emergencyService = new LocalEmergencyService();
