import React from 'react';
import { Image, StyleProp, View, ViewStyle } from 'react-native';

import FallbackImageSmallIcon from '../../assets/svg/fallbackImageSmall';
import AppText from '../appText';
import ExpandableText from '../expandableText';
import { styles } from './styles';

type StandardItem = {
  id: string;
  title: string;
  description?: string | null;
  image?: string | null;
};

type FareedaStandardsProps = {
  style?: StyleProp<ViewStyle>;
  data?: StandardItem[];
};

// const DEFAULT_STANDARDS: StandardItem[] = [
//   {
//     id: 'support-1',
//     title: 'Priority Helpline Support',
//     description: 'Dedicated support line for instant assistance and queries.',
//   },
//   {
//     id: 'support-2',
//     title: 'Priority Helpline Support',
//     description: 'Dedicated support line for instant assistance and queries.',
//   },
//   {
//     id: 'support-3',
//     title: 'Priority Helpline Support',
//     description: 'Dedicated support line for instant assistance and queries.',
//   },
//   {
//     id: 'support-4',
//     title: 'Priority Helpline Support',
//     description: 'Dedicated support line for instant assistance and queries.',
//   },
// ];

const SupportIcon = ({ image }: { image?: string | null }) => {
  const [hasImageError, setHasImageError] = React.useState(false);

  React.useEffect(() => {
    setHasImageError(false);
  }, [image]);

  return (
    <View style={styles.iconWrap}>
      {image && !hasImageError ? (
        <Image
          source={{ uri: image }}
          style={styles.iconImage}
          onError={() => setHasImageError(true)}
        />
      ) : (
        <View style={styles.fallbackIconWrap}>
          <FallbackImageSmallIcon width={44} height={44} />
        </View>
      )}
    </View>
  );
};

const FareedaStandards = ({ style, data }: FareedaStandardsProps) => {
  console.log('data', data);
  return (
    <View style={[styles.card, style]}>
      <AppText style={styles.title}>Fareeda Standards</AppText>

      <View style={styles.list}>
        {data?.map(item => (
          <View key={item.id} style={styles.itemCard}>
            <SupportIcon image={item.image} />
            <View style={styles.copy}>
              <AppText style={styles.itemTitle}>
                {item.title}
              </AppText>
              {item.description ? (
                <ExpandableText
                  text={item.description}
                  style={styles.itemDescription}
                />
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default FareedaStandards;
