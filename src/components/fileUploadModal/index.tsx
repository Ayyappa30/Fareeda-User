// core
import React from 'react';
import {Text, TouchableOpacity, View} from 'react-native';

// Styles and themes
import {styles} from './styles';
import {COLORS} from '../../themes';

// svg icons
import Close from '../../assets/svg/modal/close.svg';
import Upload from '../../assets/svg/modal/uploadIcon.svg';
import Delete from '../../assets/svg/modal/delete.svg';

// custom components
import CrazyModal from '../crazyModal';
import ActionField from '../actionField';
import Button from '../button';

interface FileUploadModalProps {
  isVisible: boolean;
  pickFile: () => void;
  handleClose: () => void;
  handleFileUpload: () => void;
  uploadedFile: any;
  isFileUploading: boolean;
  supportingFormat: string;
  handleRemoveFile: () => void;
  children?: React.ReactNode;
  header?: string;
}

const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isVisible,
  pickFile,
  handleClose,
  handleFileUpload = () => {},
  uploadedFile,
  isFileUploading,
  supportingFormat,
  handleRemoveFile,
  children,
  header = 'Upload Attachment',
}) => {
  return (
    <CrazyModal isVisible={isVisible}>
      <View style={[styles.closeIconContainer, {marginBottom: 0}]}>
        <TouchableOpacity
          activeOpacity={0.5}
          hitSlop={15}
          onPress={() => handleClose()}>
          <Close />
        </TouchableOpacity>
      </View>
      <View>
        <Text style={styles.header}>{header}</Text>
      </View>

      <TouchableOpacity
        activeOpacity={0.5}
        style={styles.uploadContainer}
        onPress={() => pickFile()}>
        <Upload />
        <Text style={styles.chooseFile}>Choose File</Text>
        <Text style={styles.supportFormat}>{supportingFormat}</Text>
      </TouchableOpacity>
      {children}

      {uploadedFile && (
        <View>
          <ActionField
            label="Uploaded"
            value={uploadedFile?.name ?? ''}
            rightIcon={<Delete width={23} height={23} />}
            containerStyle={{borderColor: COLORS.primary}}
            rightIconOnpress={() => handleRemoveFile()}
          />
        </View>
      )}

      <Button
        disabled={!uploadedFile}
        loader={isFileUploading}
        buttonStyle={styles.uploadButton}
        label="Upload Files"
        onPress={() => handleFileUpload()}
      />
    </CrazyModal>
  );
};

export default FileUploadModal;
