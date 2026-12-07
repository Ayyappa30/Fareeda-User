// core
import React, { ReactNode } from 'react';
import {View, ImageBackground, StatusBar} from 'react-native';

// styles and themes
import { IMAGES } from '../../themes';
import { styles } from './styles';

interface BaseContainerProps {
  headerChild?: ReactNode;
  bodyChildren: ReactNode;
  headerChildStyle?: any;
  bodyChildrenStyle?: any;
}

const BaseContainer: React.FC<BaseContainerProps> = ({
  headerChild,
  bodyChildren,
  headerChildStyle,
  bodyChildrenStyle,
}) => {
  const backgroundSource = IMAGES?.AppBackgroundImage;

  return (
    <View style={styles.appBackgroundContainer}>
      {backgroundSource ? (
        <ImageBackground source={backgroundSource} style={styles.appBackgroundContainer}>
          <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
          <View style={[styles.headerContainer, headerChildStyle]}>{headerChild}</View>
          <View style={[styles.bodyContainer, bodyChildrenStyle]}>{bodyChildren}</View>
        </ImageBackground>
      ) : (
        <>
          <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
          <View style={[styles.headerContainer, headerChildStyle]}>{headerChild}</View>
          <View style={[styles.bodyContainer, bodyChildrenStyle]}>{bodyChildren}</View>
        </>
      )}
    </View>
  );
};

export default BaseContainer;
