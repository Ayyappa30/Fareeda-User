import DateTimePicker from '@react-native-community/datetimepicker';
import React, {useState} from 'react';
import {Platform, View} from 'react-native';

interface CustomDateTimePickerProps {
  mode?: 'date' | 'time'; // ✅ Supports both Date & Time
  minDate?: Date; // ✅ Minimum date allowed
  maxDate?: Date; // ✅ Maximum date allowed
  onlyFuture?: boolean; // ✅ Restrict to present & future dates
  onlyPast?: boolean; // ✅ Restrict to past dates
  limitToDate?: Date; // ✅ Limits selection to this date and after (no past dates)
  limitFromDate?: Date; // ✅ Limits selection to this date and before (no future dates)
  onConfirm: (date: Date) => void;
  children: React.ReactNode; // ✅ Button will be passed as a child
}

const CustomDateTimePicker: React.FC<CustomDateTimePickerProps> = ({
  mode = 'date',
  minDate,
  maxDate,
  onlyFuture = false,
  onlyPast = false,
  limitToDate,
  limitFromDate,
  onConfirm,
  children,
}) => {
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);

  const handleChange = (event: any, selectedDate?: Date) => {
    setShow(false);
    if (selectedDate) {
      setDate(selectedDate);
      onConfirm(selectedDate);
    }
  };

  // ✅ Automatically set min/max based on props
  const computedMinDate = limitToDate || (onlyFuture ? new Date() : minDate);
  const computedMaxDate = limitFromDate || (onlyPast ? new Date() : maxDate);

  return (
    <View>
      <View onTouchEnd={() => setShow(true)}>{children}</View>

      {show && (
        <DateTimePicker
          value={date}
          mode={mode}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'} // Spinner for iOS
          onChange={handleChange}
          minimumDate={computedMinDate} // ✅ Set min date dynamically
          maximumDate={computedMaxDate} // ✅ Set max date dynamically
        />
      )}
    </View>
  );
};

export default CustomDateTimePicker;
