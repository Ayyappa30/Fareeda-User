import React, { useCallback, useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';

import { styles } from './styles';

const ROW_HEIGHT = 44;
const MAX_LIST_HEIGHT = 220;
/** Room kept clear for the pinned Cancel/Submit footer and the safe area. */
const FOOTER_ALLOWANCE = 96;

export const dropdownMaxHeight = (optionCount: number) =>
  Math.min(MAX_LIST_HEIGHT, Math.max(1, optionCount) * ROW_HEIGHT + 8);

type FormDropdownProps = React.ComponentProps<typeof Dropdown> & {
  data: any[];
};

/**
 * The library's `dropdownPosition="auto"` measures the gap from the field's
 * TOP to the screen bottom and only flips under 100pt, so a field sitting just
 * above the footer still opens downwards and is clipped. This measures the
 * real space beneath the field and picks the side itself.
 */
const FormDropdown: React.FC<FormDropdownProps> = props => {
  const wrapperRef = useRef<View>(null);
  const [position, setPosition] = useState<'top' | 'bottom'>('bottom');

  const listHeight = dropdownMaxHeight(props.data?.length ?? 0);

  const updatePosition = useCallback(() => {
    wrapperRef.current?.measureInWindow((_x, y, _width, height) => {
      const windowHeight = Dimensions.get('window').height;
      const spaceBelow = windowHeight - (y + height) - FOOTER_ALLOWANCE;
      const spaceAbove = y;

      // Only flip up when there is genuinely more room there, so a cramped
      // field does not jump to an even smaller gap above.
      setPosition(
        spaceBelow < listHeight && spaceAbove > spaceBelow ? 'top' : 'bottom',
      );
    });
  }, [listHeight]);

  return (
    // collapsable={false} keeps the view measurable on Android.
    // onTouchStart re-measures on finger-down, which lands before the library
    // opens the list on release. onLayout alone is not enough: content added
    // above (e.g. image thumbnails) moves this field down the window without
    // changing its layout relative to its parent, so onLayout never fires.
    <View
      ref={wrapperRef}
      collapsable={false}
      onLayout={updatePosition}
      onTouchStart={updatePosition}
    >
      <Dropdown
        {...props}
        // Applied after the spread so it is a default a caller can still
        // override, not a value that silently wins over one they passed.
        itemTextStyle={props.itemTextStyle ?? styles.dropdownItemText}
        maxHeight={listHeight}
        dropdownPosition={position}
        onFocus={() => {
          updatePosition();
          props.onFocus?.();
        }}
      />
    </View>
  );
};

export default FormDropdown;
