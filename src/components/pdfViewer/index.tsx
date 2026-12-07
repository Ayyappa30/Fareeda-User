import React from 'react';
import {ActivityIndicator, View} from 'react-native';
import WebView from 'react-native-webview';

// theme
import {COLORS} from '../../themes';

const PdfViewer = ({pdf}: {pdf: string}) => {
  console.log("pdfViewererererer<><><><",pdf)
  return (
    <View style={{flex: 1}}>
      {pdf ? (
        <WebView
          source={{
            uri: `https://docs.google.com/gview?embedded=true&url=${pdf}`,
          }}
          style={{flex: 1}}
          originWhitelist={['*']}
        />
      ) : (
        <ActivityIndicator size="small" color={COLORS.primary} />
      )}
    </View>
  );
};

export default PdfViewer;
