import {StyleSheet, View} from 'react-native';
import IntimationText from '../intimationText';

export const EmptyComponent = ({bottomLoader}: {bottomLoader: boolean}) => {
  if (bottomLoader) return;
  return (
    <View style={styles.emptyContainer}>
      <IntimationText fontSize={14} type="default" message="No Data Found" />
    </View>
  );
};

const styles = StyleSheet.create({
  emptyContainer: {
    alignItems: 'center',
    marginTop: '50%',
  },
});
