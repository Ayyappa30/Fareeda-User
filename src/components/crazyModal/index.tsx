import React, {useEffect} from 'react';
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {Portal} from 'react-native-paper';
import {styles} from './styles';

const {width} = Dimensions.get('window');

interface CrazyModalProps {
  isVisible: boolean;
  children: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  modalContainerStyle?: StyleProp<ViewStyle>;
  disableScroll?: boolean;
}

const CrazyModal: React.FC<CrazyModalProps> = ({
  isVisible,
  children,
  containerStyle,
  modalContainerStyle,
  disableScroll = false,
}) => {
  const scaleAnim = new Animated.Value(1);
  const showModalAnimation = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 80,
      useNativeDriver: true,
    }).start();
  };

  const hideModalAnimation = () => {
    Animated.timing(scaleAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };
  const shouldAnimateIn = isVisible;
  const shouldAnimateOut = !isVisible;

  useEffect(() => {
    if (shouldAnimateIn) showModalAnimation();
    else if (shouldAnimateOut) hideModalAnimation();
  }, [shouldAnimateIn, shouldAnimateOut]);

  if (!isVisible) return null;

  return (
    <Portal>
      <GestureHandlerRootView style={[styles.overlay, containerStyle]}>
        <View style={styles.background} />
        {disableScroll ? (
          <Animated.View
            style={[
              styles.modalContainer,
              {transform: [{scale: scaleAnim}], width: width * 0.8},
              modalContainerStyle,
            ]}>
            {children}
          </Animated.View>
        ) : (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{flex: 1}}>
            <ScrollView
              style={{flex: 1}}
              contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
              keyboardShouldPersistTaps="handled">
              <Animated.View
                style={[
                  styles.modalContainer,
                  {transform: [{scale: scaleAnim}], width: width * 0.8},
                  modalContainerStyle,
                ]}>
                {children}
              </Animated.View>
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </GestureHandlerRootView>
    </Portal>
  );
};

export default CrazyModal;
