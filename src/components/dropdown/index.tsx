// core
import React from 'react';
import {
  ImageStyle,
  Keyboard,
  StyleProp,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import {Dropdown, MultiSelect} from 'react-native-element-dropdown';
import {verticalScale} from 'react-native-size-matters';

// Styles and themes
import CheckBox from '../../assets/svg/approvals/checkbox.svg';
import UnCheckBox from '../../assets/svg/approvals/uncheckbox.svg';
import {COLORS, FONTS} from '../../themes';
import {styles} from './styles';

interface DropdownItem {
  label: string;
  value: string;
}

interface DropdownProps {
  data: any[];
  value?: string | null;
  onChange?: (item: any) => void;
  placeholder?: string;
  containerStyle?: StyleProp<ViewStyle>;
  label?: string;
  selectedTextStyle?: StyleProp<TextStyle>;
  iconStyle?: StyleProp<ImageStyle>;
  leftIcon?: any;
  rightIcon?: any;
  disable?: boolean;
  isRequired?: boolean;
  isMultiSelect?: boolean;
  onMuliSelectChange?: (item: string[]) => void;
  multiSelectValue?: string[];
  labelField?: string;
  valueField?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  customContainer?: object;
  labelStyle?: any;
  search?: boolean;
  searchPlaceholder?: string;
}

const CustomDropdown: React.FC<DropdownProps> = ({
  data,
  value,
  onChange = () => {},
  placeholder = 'Select item',
  containerStyle,
  label = '',
  selectedTextStyle,
  iconStyle,
  leftIcon,
  disable = false,
  isRequired = false,
  isMultiSelect = false,
  onMuliSelectChange = () => {},
  multiSelectValue = [],
  labelField = 'label',
  valueField = 'value',
  onFocus = () => {},
  onBlur = () => {},
  rightIcon,
  customContainer,
  labelStyle,
  search = false,
  searchPlaceholder = 'Search...',
}) => {
  return (
    <View style={[styles.container, customContainer]}>
      {!!label && (
        <Text style={[styles.labelStyle, labelStyle]}>
          {label}
          {isRequired && <Text style={styles.required}>*</Text>}
        </Text>
      )}
      {isMultiSelect ? (
        <MultiSelect
          style={[styles.dropdown, containerStyle]}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={[styles.selectedTextStyle, selectedTextStyle]}
          iconStyle={[styles.iconStyle, iconStyle]}
          itemTextStyle={{color: COLORS.black_1}}
          activeColor={COLORS.green_2}
          data={data}
          maxHeight={verticalScale(100)}
          onFocus={() => {
            onFocus();
            Keyboard.dismiss(); // Hide the keyboard when dropdown gains focus
          }}
          onBlur={onBlur}
          labelField={labelField}
          valueField={valueField}
          placeholder={placeholder}
          value={multiSelectValue}
          onChange={onMuliSelectChange}
          disable={disable}
          alwaysRenderSelectedItem={false}
          visibleSelectedItem={false}
          renderItem={(item, selected) => (
            <View style={styles.itemContainerRow}>
              {selected ? <CheckBox /> : <UnCheckBox />}
              <Text
                style={FONTS.txtStyleFuturaRegular(
                  12,
                  selected ? COLORS.green_1 : COLORS.black_1,
                )}>
                {item[labelField]}
              </Text>
            </View>
          )}
          renderLeftIcon={() =>
            leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>
          }
          renderRightIcon={() =>
            rightIcon && <View style={styles.leftIcon}>{rightIcon}</View>
          }
        />
      ) : (
        <Dropdown
          style={[styles.dropdown, containerStyle, disable && styles.disable]}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={[styles.selectedTextStyle, selectedTextStyle]}
          iconStyle={[styles.iconStyle, iconStyle]}
          itemTextStyle={{color: COLORS.black_1}}
          activeColor={COLORS.red_21}
          data={data}
          maxHeight={search ? verticalScale(160) : verticalScale(100)}
          labelField={labelField}
          valueField={valueField}
          placeholder={value ? value : placeholder}
          value={value}
          onChange={onChange}
          autoScroll={false}
          onFocus={() => {
            onFocus();
            Keyboard.dismiss(); // Hide the keyboard when dropdown gains focus
          }}
          search={search}
          searchPlaceholder={searchPlaceholder}
          // inputSearchStyle={{height: verticalScale(30)}}
          onBlur={onBlur}
          disable={disable}
          renderItem={(item, selected) => (
            <View style={[styles.itemContainer]}>
              <Text
                style={FONTS.txtStyleFuturaRegular(
                  12,
                  selected ? COLORS?.red_20 : '#131313',
                )}>
                {item[labelField]}
              </Text>
            </View>
          )}
          renderLeftIcon={() =>
            leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>
          }
          {...(rightIcon && {
            renderRightIcon: () => (
              <View style={styles.rightIcon}>{rightIcon}</View>
            ),
          })}
        />
      )}
    </View>
  );
};

export default CustomDropdown;
