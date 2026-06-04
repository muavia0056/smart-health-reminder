import Config from 'react-native-config';

const cloudName = Config.CLOUDINARY_CLOUD_NAME;
const uploadPreset = Config.CLOUDINARY_UPLOAD_PRESET;

export const uploadProfilePhoto = async (
  localUri: string,
  uid: string,
): Promise<string> => {
  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary is not configured. Check CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET.');
  }

  return new Promise((resolve, reject) => {
    const data = new FormData();
    data.append('file', {
      uri: localUri,
      type: 'image/jpeg',
      name: 'profile.jpg',
    } as any);
    data.append('upload_preset', uploadPreset);
    data.append('public_id', `profile_${uid}`);
    data.append('folder', 'smart_health_reminder/profiles');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);
    xhr.onload = () => {
      const res = JSON.parse(xhr.responseText || '{}');
      if (xhr.status === 200) {
        resolve(res.secure_url);
        return;
      }
      reject(new Error(res.error?.message || 'Upload failed.'));
    };
    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.send(data);
  });
};
