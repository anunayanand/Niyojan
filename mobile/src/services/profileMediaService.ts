import * as FileSystem from 'expo-file-system/legacy';
import * as SecureStore from 'expo-secure-store';

const AVATAR_URI_KEY = 'niyojan_admin_avatar_uri';
const AVATAR_FILE_PREFIX = 'niyojan_admin_avatar_';

export const ProfileMediaService = {
  async getAvatarUri(): Promise<string | null> {
    try {
      const uri = await SecureStore.getItemAsync(AVATAR_URI_KEY);
      if (!uri) return null;
      const info = await FileSystem.getInfoAsync(uri);
      if (info.exists) return uri;
      await SecureStore.deleteItemAsync(AVATAR_URI_KEY);
      return null;
    } catch {
      return null;
    }
  },

  async saveAvatarFromUri(sourceUri: string): Promise<string> {
    const dir = FileSystem.documentDirectory;
    if (!dir) throw new Error('Local document directory unavailable');

    // Delete previous avatar file if any
    const previousUri = await SecureStore.getItemAsync(AVATAR_URI_KEY).catch(() => null);
    if (previousUri) {
      await FileSystem.deleteAsync(previousUri, { idempotent: true }).catch(() => {});
    }

    const extMatch = sourceUri.split('?')[0].match(/\.([a-zA-Z0-9]+)$/);
    const ext = extMatch ? extMatch[1] : 'jpg';
    const destUri = `${dir}${AVATAR_FILE_PREFIX}${Date.now()}.${ext}`;

    await FileSystem.copyAsync({
      from: sourceUri,
      to: destUri,
    });

    await SecureStore.setItemAsync(AVATAR_URI_KEY, destUri);
    return destUri;
  },

  async removeAvatar(): Promise<void> {
    try {
      const previousUri = await SecureStore.getItemAsync(AVATAR_URI_KEY);
      if (previousUri) {
        await FileSystem.deleteAsync(previousUri, { idempotent: true }).catch(() => {});
      }
      await SecureStore.deleteItemAsync(AVATAR_URI_KEY);
    } catch (err) {
      console.error('[ProfileMediaService] Failed to remove avatar:', err);
    }
  },
};
