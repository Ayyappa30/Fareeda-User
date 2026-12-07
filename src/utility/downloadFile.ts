// core
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';

// custom component
import { showToast } from '../components/toastMessage';


export const downloadFile = async (
  fileUrl: string,
  fileName: string,
): Promise<boolean> => {
  try {
    const folderPath =
      Platform.OS === 'android'
        ? RNFS.DownloadDirectoryPath
        : RNFS.DocumentDirectoryPath;

    const downloadDest = `${folderPath}/${fileName}`;

    const { promise } = RNFS.downloadFile({
      fromUrl: fileUrl,
      toFile: downloadDest,
    });

    await promise;

    showToast('success', 'File downloaded successfully', '');
    return true;
  } catch (error) {
    console.error('Download failed:', error);
    showToast('error', 'Failed to download file', '');
    return false;
  }
};
