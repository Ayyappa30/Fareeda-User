// core
import React from 'react';
import {Text, View} from 'react-native';

// Styles and themes
import {styles} from './styles';

// svg icons

export const NoParticipant: React.FC = () => {
  return (
    <View style={styles.emptyListContainer}>
      <Text style={styles.noFarmerText}>There are no participants</Text>
    </View>
  );
};

export const NoEvent: React.FC = () => {
  return (
    <View style={styles.emptyEventContainer}>
      <Text style={styles.noEventText}>No events available at the moment.</Text>
      <Text style={styles.noEventText_1}>
        We'll let you know when updates arrive!
      </Text>
    </View>
  );
};
