// core
import {Text, TouchableOpacity, View} from 'react-native';
import {scale, verticalScale} from 'react-native-size-matters';

// styles and themes
import {COLORS, FONTS} from '../../themes';
import {styles} from './styles';

// svg icons
import {useAppSelector} from '../../redux/hooks';
import {getInitials} from '../../utility/common';

interface NavigationHeaderProps {
  navigation: any;
  title?: string;
  rightIcon?: React.ReactElement;
  onRightIconPress?: () => void;
  titleStyle?: any;
  onPressBackProps?: () => void;
}

interface MultiIconHeaderProps {
  navigation: any;
  title: string;
  rightIcon_1: React.ReactElement;
  onRightIconPress_1: () => void;
  rightIcon_2: React.ReactElement;
  onRightIconPress_2: () => void;
}

export const MainHeader = ({navigation}: any) => {
  const {userDetails} = useAppSelector(state => state?.auth);

  return (
    <View style={[styles.container]}>
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          activeOpacity={0.5}
          hitSlop={15}
          onPress={() => navigation.openDrawer()}>
        </TouchableOpacity>

        <View style={styles.letterProfile}>
          <Text style={[FONTS.txtStyleFuturaMedium(12, COLORS.primary)]}>
            {getInitials(userDetails?.name || '')}
          </Text>
        </View>

        <Text style={FONTS.txtStyleFuturaRegular(14, COLORS.white)}>
          Hello,{' '}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            FONTS.txtStyleFuturaMedium(14, COLORS.white),
            {maxWidth: scale(100)},
          ]}>
          {userDetails?.name}
        </Text>
      </View>
    </View>
  );
};

export const NavigationHeader: React.FC<NavigationHeaderProps> = ({
  navigation,
  title = '',
  rightIcon,
  onRightIconPress,
  titleStyle,
  onPressBackProps,
}) => {
  const onPressBack = () => {
    if (onPressBackProps) {
      onPressBackProps();
    } else {
      navigation?.goBack();
    }
  };
  return (
    <View style={[styles.container]}>
      <View>
        <TouchableOpacity
          hitSlop={15}
          activeOpacity={0.5}
          onPress={onPressBack}
          style={styles.backIcon}>
        </TouchableOpacity>
      </View>
      <View style={styles.centerContainer}>
        <Text
          numberOfLines={1}
          style={[
            {maxWidth: '60%'},
            FONTS.txtStyleFuturaMedium(22, COLORS.white),
            titleStyle,
          ]}>
          {title}
        </Text>
      </View>
      <View>
        {rightIcon ? (
          <TouchableOpacity
            hitSlop={15}
            activeOpacity={0.5}
            style={styles.rightIcon}
            onPress={() => onRightIconPress && onRightIconPress()}>
            {rightIcon}
          </TouchableOpacity>
        ) : (
          <View>
            <Text></Text>
          </View>
        )}
      </View>
    </View>
  );
};

export const MultiIconHeader: React.FC<MultiIconHeaderProps> = ({
  navigation,
  title = '',
  rightIcon_1,
  onRightIconPress_1,
  rightIcon_2,
  onRightIconPress_2,
}) => {
  return (
    <View style={[styles.container]}>
      <TouchableOpacity
        hitSlop={15}
        activeOpacity={0.5}
        onPress={() => navigation?.goBack()}
        style={styles.backIcon}>
      </TouchableOpacity>
      <Text numberOfLines={1} style={styles.title}>
        {title}
      </Text>
      <View style={styles.iconContainer}>
        {rightIcon_1 && (
          <TouchableOpacity
            hitSlop={15}
            activeOpacity={0.5}
            onPress={() => onRightIconPress_1 && onRightIconPress_1()}>
            {rightIcon_1}
          </TouchableOpacity>
        )}
        {rightIcon_2 && (
          <TouchableOpacity
            hitSlop={15}
            activeOpacity={0.5}
            onPress={() => onRightIconPress_2 && onRightIconPress_2()}>
            {rightIcon_2}
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
